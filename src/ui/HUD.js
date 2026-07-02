/**
 * HUD controller — FPS counter, coordinates, minimap, sector display.
 */
export class HUD {
  constructor() {
    this.fpsEl = document.getElementById('hud-fps');
    this.coordsEl = document.getElementById('hud-coords');
    this.sectorEl = document.getElementById('hud-sector');
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

    this._frameCount = 0;
    this._lastFpsTime = performance.now();
    this._fps = 60;

    this.buildings = [];
    this.portals = [];
  }

  /**
   * Register building and portal positions for minimap.
   */
  setWorldData(buildings, portals) {
    this.buildings = buildings;
    this.portals = portals;
  }

  /**
   * Update HUD every frame.
   */
  update(camera) {
    // FPS calculation
    this._frameCount++;
    const now = performance.now();
    if (now - this._lastFpsTime >= 500) {
      this._fps = Math.round((this._frameCount * 1000) / (now - this._lastFpsTime));
      this._frameCount = 0;
      this._lastFpsTime = now;
      if (this.fpsEl) this.fpsEl.textContent = `${this._fps} FPS`;
    }

    // Coordinates
    if (this.coordsEl) {
      const p = camera.position;
      this.coordsEl.textContent = `X:${p.x.toFixed(0)} Y:${p.y.toFixed(0)} Z:${p.z.toFixed(0)}`;
    }

    // Sector name based on camera position
    if (this.sectorEl) {
      const inOutbreakZone = camera.position.z < -70;
      if (inOutbreakZone) {
        const depth = Math.abs(camera.position.z) - 70;
        const outbreakSectors = [
          { name: '☣ QUARANTINE PERIMETER', range: 20 },
          { name: '☣ OUTBREAK ZONE // RESIDENTIAL', range: 40 },
          { name: '☣ OUTBREAK ZONE // INDUSTRIAL', range: 60 },
          { name: '☣ OUTBREAK ZONE // THE NEST', range: Infinity },
        ];
        for (const s of outbreakSectors) {
          if (depth < s.range) {
            this.sectorEl.textContent = s.name;
            this.sectorEl.style.color = '#ff4400';
            break;
          }
        }
      } else {
        this.sectorEl.style.color = '';
        const sectors = [
          { name: 'NEO-TOKYO // DISTRICT 7', range: 15 },
          { name: 'SECTOR ALPHA // NEXUS CORE', range: 30 },
          { name: 'OUTER RIM // VOID ZONE', range: 50 },
          { name: 'DEEP SPACE // FRONTIER', range: Infinity },
        ];
        const dist = Math.sqrt(camera.position.x ** 2 + camera.position.z ** 2);
        for (const s of sectors) {
          if (dist < s.range) {
            this.sectorEl.textContent = s.name;
            break;
          }
        }
      }
    }

    // Minimap
    this._drawMinimap(camera);
  }

  _drawMinimap(camera) {
    if (!this.minimapCtx) return;
    const ctx = this.minimapCtx;
    const w = 150;
    const h = 150;
    const scale = 1.2; // World units to pixels

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = 'rgba(10, 10, 30, 0.8)';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.06)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < w; i += 15) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    const cx = w / 2;
    const cy = h / 2;
    const camX = camera.position.x;
    const camZ = camera.position.z;

    // Draw buildings as dots
    ctx.fillStyle = 'rgba(100, 100, 160, 0.5)';
    for (const b of this.buildings) {
      const bx = cx + (b.mesh.position.x - camX) * scale;
      const by = cy + (b.mesh.position.z - camZ) * scale;
      if (bx >= 0 && bx <= w && by >= 0 && by <= h) {
        ctx.fillRect(bx - 1, by - 1, 2, 2);
      }
    }

    // Draw portals
    ctx.fillStyle = '#00f0ff';
    for (const p of this.portals) {
      const px = cx + (p.group.position.x - camX) * scale;
      const py = cy + (p.group.position.z - camZ) * scale;
      if (px >= 0 && px <= w && py >= 0 && py <= h) {
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Camera indicator (center triangle)
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 4);
    ctx.lineTo(cx - 3, cy + 3);
    ctx.lineTo(cx + 3, cy + 3);
    ctx.closePath();
    ctx.fill();

    // Border
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, w, h);
  }
}
