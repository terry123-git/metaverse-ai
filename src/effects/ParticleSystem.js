import * as THREE from 'three';

/**
 * Particle systems — digital rain, ambient data streams, energy fields.
 */
export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.systems = [];
    this._createDigitalRain();
    this._createAmbientParticles();
    this._createEnergyField();
  }

  /* ── Digital Rain (Matrix-style) ───────── */
  _createDigitalRain() {
    const count = 1500;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count);
    const opacities = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 1] = Math.random() * 50;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
      velocities[i] = 2 + Math.random() * 6;
      opacities[i] = 0.1 + Math.random() * 0.4;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x00ff88,
      size: 0.12,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.systems.push({
      type: 'rain',
      mesh: points,
      velocities,
      opacities,
    });
  }

  /* ── Ambient floating particles ────────── */
  _createAmbientParticles() {
    const count = 500;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const seeds = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = 1 + Math.random() * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80;
      seeds.push({
        x: positions[i * 3],
        y: positions[i * 3 + 1],
        z: positions[i * 3 + 2],
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.1,
        speedZ: (Math.random() - 0.5) * 0.3,
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 0.06,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.systems.push({
      type: 'ambient',
      mesh: points,
      seeds,
    });
  }

  /* ── Energy field near center ──────────── */
  _createEnergyField() {
    const count = 300;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const angles = new Float32Array(count);
    const radii = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      angles[i] = Math.random() * Math.PI * 2;
      radii[i] = 3 + Math.random() * 6;
      speeds[i] = 0.3 + Math.random() * 0.8;
      const y = 1 + Math.random() * 8;
      positions[i * 3] = Math.cos(angles[i]) * radii[i];
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angles[i]) * radii[i];
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xa855f7,
      size: 0.1,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.systems.push({
      type: 'energy',
      mesh: points,
      angles,
      radii,
      speeds,
    });
  }

  /**
   * Update all particle systems.
   */
  update(dt, elapsed) {
    for (const sys of this.systems) {
      const positions = sys.mesh.geometry.attributes.position.array;

      if (sys.type === 'rain') {
        for (let i = 0; i < sys.velocities.length; i++) {
          positions[i * 3 + 1] -= sys.velocities[i] * dt;
          // Reset to top when below ground
          if (positions[i * 3 + 1] < 0) {
            positions[i * 3 + 1] = 40 + Math.random() * 10;
            positions[i * 3] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
          }
        }
      }

      if (sys.type === 'ambient') {
        for (let i = 0; i < sys.seeds.length; i++) {
          const s = sys.seeds[i];
          positions[i * 3] = s.x + Math.sin(elapsed * s.speedX + i) * 2;
          positions[i * 3 + 1] = s.y + Math.sin(elapsed * 0.5 + i * 0.1) * 0.5;
          positions[i * 3 + 2] = s.z + Math.cos(elapsed * s.speedZ + i) * 2;
        }
      }

      if (sys.type === 'energy') {
        for (let i = 0; i < sys.angles.length; i++) {
          sys.angles[i] += sys.speeds[i] * dt;
          positions[i * 3] = Math.cos(sys.angles[i]) * sys.radii[i];
          positions[i * 3 + 2] = Math.sin(sys.angles[i]) * sys.radii[i];
          positions[i * 3 + 1] += Math.sin(elapsed * 2 + i) * 0.005;
        }
      }

      sys.mesh.geometry.attributes.position.needsUpdate = true;
    }
  }
}
