import './style.css';
import { Engine } from './core/Engine.js';
import { Lighting } from './core/Lighting.js';
import { CityGrid } from './world/CityGrid.js';
import { NeonSigns } from './world/NeonSigns.js';
import { Portals } from './world/Portals.js';
import { SkyDome } from './world/SkyDome.js';
import { OutbreakZone } from './world/OutbreakZone.js';
import { Creatures } from './world/Creatures.js';
import { Raycaster } from './interaction/Raycaster.js';
import { InfoPanel } from './interaction/InfoPanel.js';
import { ParticleSystem } from './effects/ParticleSystem.js';
import { OutbreakEffects } from './effects/OutbreakEffects.js';
import { HUD } from './ui/HUD.js';
import { SurvivalHUD } from './ui/SurvivalHUD.js';

/* ═══════════════════════════════════════════════════════════
   CYBERPUNK METAVERSE + PROJECT OUTBREAK — Main Entry Point
   ═══════════════════════════════════════════════════════════ */

// Loading screen references
const loaderBar = document.getElementById('loader-bar');
const loaderPercent = document.getElementById('loader-percent');
const loadingScreen = document.getElementById('loading-screen');
const hudEl = document.getElementById('hud');

function updateLoader(percent) {
  loaderBar.style.width = `${percent}%`;
  loaderPercent.textContent = `${Math.floor(percent)}%`;
}

async function init() {
  // ── Step 1: Engine ─────────────────────────────────────
  updateLoader(5);
  const canvas = document.getElementById('webgl-canvas');
  const engine = new Engine(canvas);
  await delay(200);

  // ── Step 2: Lighting ───────────────────────────────────
  updateLoader(10);
  const lighting = new Lighting(engine.scene);
  await delay(100);

  // ── Step 3: Sky ────────────────────────────────────────
  updateLoader(18);
  const skyDome = new SkyDome(engine.scene);
  await delay(100);

  // ── Step 4: Cyberpunk City ─────────────────────────────
  updateLoader(28);
  const cityGrid = new CityGrid(engine.scene);
  await delay(150);

  // ── Step 5: Neon Signs ─────────────────────────────────
  updateLoader(36);
  const neonSigns = new NeonSigns(engine.scene);
  await delay(100);

  // ── Step 6: Portals ────────────────────────────────────
  updateLoader(44);
  const portals = new Portals(engine.scene, engine.camera, engine.controls);
  await delay(100);

  // ── Step 7: Cyberpunk Particles ────────────────────────
  updateLoader(50);
  const particles = new ParticleSystem(engine.scene);
  await delay(100);

  // ══════════════════════════════════════════════════════
  //   PROJECT OUTBREAK — Quarantine Zone
  // ══════════════════════════════════════════════════════

  // ── Step 8: Outbreak Zone ──────────────────────────────
  updateLoader(58);
  const outbreakZone = new OutbreakZone(engine.scene);
  await delay(150);

  // ── Step 9: Creatures ──────────────────────────────────
  updateLoader(66);
  const creatures = new Creatures(engine.scene);
  await delay(100);

  // ── Step 10: Outbreak Effects ──────────────────────────
  updateLoader(74);
  const outbreakEffects = new OutbreakEffects(engine.scene);
  await delay(100);

  // ══════════════════════════════════════════════════════
  //   INTERACTION & UI
  // ══════════════════════════════════════════════════════

  // ── Step 11: Interaction ───────────────────────────────
  updateLoader(82);
  const raycaster = new Raycaster(engine.camera, canvas);
  const infoPanel = new InfoPanel();

  // Collect ALL interactable objects from both zones
  const buildingMeshes = cityGrid.buildings.map((b) => b.mesh);
  const portalMeshes = portals.getInteractables();
  const outbreakBuildingMeshes = outbreakZone.buildings.map((b) => b.mesh);
  const creatureMeshes = creatures.getInteractables();

  raycaster.setInteractables([
    ...buildingMeshes,
    ...portalMeshes,
    ...outbreakBuildingMeshes,
    ...creatureMeshes,
  ]);

  // Click handler — supports all object types
  raycaster.onClick((obj) => {
    const data = obj.userData;
    if (data.type === 'building' || data.type === 'outbreak_building') {
      infoPanel.show(data);
    } else if (data.type === 'portal') {
      infoPanel.show(data);
      // Short delay before teleporting so user sees the info
      setTimeout(() => {
        portals.teleportTo(data);
        infoPanel.hide();
      }, 800);
    } else if (data.type === 'creature') {
      infoPanel.show(data);
    }
  });

  // ── Step 12: HUD ───────────────────────────────────────
  updateLoader(90);
  const hud = new HUD();
  hud.setWorldData(
    [...cityGrid.buildings, ...outbreakZone.buildings],
    portals.portals
  );

  // ── Step 13: Survival HUD ──────────────────────────────
  updateLoader(95);
  const survivalHUD = new SurvivalHUD();
  await delay(100);

  // ── Step 14: Start ─────────────────────────────────────
  updateLoader(100);

  // Register ALL update callbacks
  engine.onUpdate((dt, elapsed) => {
    // Core cyberpunk systems
    lighting.update(elapsed);
    skyDome.update(elapsed);
    neonSigns.update(elapsed);
    portals.update(elapsed);
    particles.update(dt, elapsed);

    // Project Outbreak systems
    outbreakZone.update(elapsed);
    creatures.update(dt, elapsed);
    outbreakEffects.update(dt, elapsed);

    // Interaction & UI
    raycaster.update();
    hud.update(engine.camera);
    survivalHUD.update(engine.camera, elapsed);
  });

  // Start render loop
  engine.start();

  // Fade out loading screen
  await delay(600);
  loadingScreen.classList.add('fade-out');
  hudEl.classList.remove('hidden');

  // Remove loading screen from DOM after animation
  setTimeout(() => {
    loadingScreen.style.display = 'none';
  }, 1500);

  console.log(
    '%c⬡ CYBERPUNK METAVERSE + PROJECT OUTBREAK INITIALIZED ⬡',
    'color: #ff4400; font-size: 16px; font-weight: bold; text-shadow: 0 0 10px #ff4400;'
  );
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Launch
init().catch(console.error);
