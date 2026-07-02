import * as THREE from 'three';

/**
 * Cyberpunk lighting setup — ambient, neon point lights, volumetric fog, pulsing effects.
 */
export class Lighting {
  constructor(scene) {
    this.scene = scene;
    this.dynamicLights = [];
    this._setup();
  }

  _setup() {
    // Ambient — deep purple base
    const ambient = new THREE.AmbientLight(0x120828, 0.6);
    this.scene.add(ambient);

    // Hemisphere — sky/ground color bleed
    const hemi = new THREE.HemisphereLight(0x1a0a3e, 0x050510, 0.4);
    this.scene.add(hemi);

    // Main directional (moonlight)
    const moon = new THREE.DirectionalLight(0x4466aa, 0.3);
    moon.position.set(30, 50, -20);
    moon.castShadow = true;
    moon.shadow.mapSize.set(2048, 2048);
    moon.shadow.camera.near = 1;
    moon.shadow.camera.far = 120;
    moon.shadow.camera.left = -60;
    moon.shadow.camera.right = 60;
    moon.shadow.camera.top = 60;
    moon.shadow.camera.bottom = -60;
    this.scene.add(moon);

    // Neon street lights
    const neonColors = [0x00f0ff, 0xff00de, 0xa855f7, 0x00ff88, 0xff6a00];
    const streetPositions = [
      [-12, 3, -8], [12, 3, -8], [-12, 3, 8], [12, 3, 8],
      [0, 3, -16], [0, 3, 16], [-20, 3, 0], [20, 3, 0],
      [-8, 5, -20], [8, 5, 20], [-16, 4, 12], [16, 4, -12],
    ];

    streetPositions.forEach((pos, i) => {
      const color = neonColors[i % neonColors.length];
      const light = new THREE.PointLight(color, 2.0, 18, 2);
      light.position.set(...pos);
      this.scene.add(light);
      this.dynamicLights.push({
        light,
        baseIntensity: 2.0,
        speed: 1.5 + Math.random() * 2.5,
        offset: Math.random() * Math.PI * 2,
        flicker: Math.random() > 0.6, // 40% chance of flickering
      });
    });

    // Spotlights on main structures
    const spotConfigs = [
      { pos: [0, 25, 0], target: [0, 0, 0], color: 0x00f0ff },
      { pos: [-15, 20, -15], target: [-15, 0, -15], color: 0xff00de },
      { pos: [15, 20, 15], target: [15, 0, 15], color: 0xa855f7 },
    ];

    spotConfigs.forEach(({ pos, target, color }) => {
      const spot = new THREE.SpotLight(color, 1.5, 40, Math.PI / 6, 0.5, 2);
      spot.position.set(...pos);
      spot.target.position.set(...target);
      this.scene.add(spot);
      this.scene.add(spot.target);
    });
  }

  /**
   * Called each frame to animate dynamic lights.
   */
  update(elapsed) {
    for (const dl of this.dynamicLights) {
      if (dl.flicker) {
        // Random flicker effect
        const flick = Math.sin(elapsed * dl.speed * 10 + dl.offset) > 0.3 ? 1 : 0.2;
        dl.light.intensity = dl.baseIntensity * flick;
      } else {
        // Smooth pulsing
        const pulse = 0.6 + 0.4 * Math.sin(elapsed * dl.speed + dl.offset);
        dl.light.intensity = dl.baseIntensity * pulse;
      }
    }
  }
}
