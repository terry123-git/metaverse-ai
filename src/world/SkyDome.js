import * as THREE from 'three';

/**
 * SkyDome — dark cyberpunk sky with stars, nebulae, distant city silhouette, and aurora effects.
 */
export class SkyDome {
  constructor(scene) {
    this.scene = scene;
    this.auroras = [];
    this._createSky();
    this._createStars();
    this._createNebulae();
    this._createDistantCity();
    this._createAurora();
  }

  /* ── Sky sphere ────────────────────────── */
  _createSky() {
    const geo = new THREE.SphereGeometry(180, 32, 32);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldPos;
        void main() {
          vWorldPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorldPos;

        void main() {
          float y = normalize(vWorldPos).y;
          // Gradient: dark at top, slightly lighter near horizon
          vec3 top = vec3(0.02, 0.01, 0.06);
          vec3 mid = vec3(0.04, 0.02, 0.10);
          vec3 bottom = vec3(0.06, 0.03, 0.12);

          float t = clamp(y * 0.5 + 0.5, 0.0, 1.0);
          vec3 color = mix(bottom, mix(mid, top, t), t);

          // Subtle pulsing
          color += vec3(0.01, 0.005, 0.02) * sin(uTime * 0.2) * 0.5;

          gl_FragColor = vec4(color, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(geo, mat);
    this.scene.add(this.skyMesh);
  }

  /* ── Stars ─────────────────────────────── */
  _createStars() {
    const count = 2000;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribute on upper hemisphere
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.5; // upper half
      const r = 170 + Math.random() * 5;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      sizes[i] = 0.3 + Math.random() * 1.2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      color: 0xccddff,
      size: 0.5,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.stars = new THREE.Points(geo, mat);
    this.scene.add(this.stars);
  }

  /* ── Nebulae (colored patches) ─────────── */
  _createNebulae() {
    const nebulaeConfigs = [
      { pos: [60, 120, -80], color: 0x6600cc, size: 40 },
      { pos: [-80, 100, -60], color: 0x0044aa, size: 30 },
      { pos: [40, 130, 90], color: 0xcc0066, size: 35 },
    ];

    nebulaeConfigs.forEach(({ pos, color, size }) => {
      const geo = new THREE.PlaneGeometry(size, size);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.04,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const plane = new THREE.Mesh(geo, mat);
      plane.position.set(...pos);
      plane.lookAt(0, 0, 0);
      this.scene.add(plane);
    });
  }

  /* ── Distant city silhouette ───────────── */
  _createDistantCity() {
    const silhouetteColor = 0x0a0a20;
    const glowColor = 0x1a1040;

    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2;
      const radius = 90 + Math.random() * 15;
      const width = 1 + Math.random() * 3;
      const height = 2 + Math.random() * 10;

      const geo = new THREE.BoxGeometry(width, height, 0.5);
      const mat = new THREE.MeshBasicMaterial({
        color: silhouetteColor,
        transparent: true,
        opacity: 0.8,
      });
      const building = new THREE.Mesh(geo, mat);
      building.position.set(
        Math.cos(angle) * radius,
        height / 2 - 1,
        Math.sin(angle) * radius
      );
      building.lookAt(0, building.position.y, 0);
      this.scene.add(building);

      // Tiny window lights
      if (Math.random() > 0.5) {
        const lightGeo = new THREE.PlaneGeometry(0.2, 0.1);
        const lightMat = new THREE.MeshBasicMaterial({
          color: 0x00f0ff,
          transparent: true,
          opacity: 0.3 + Math.random() * 0.4,
        });
        for (let w = 0; w < 3; w++) {
          const light = new THREE.Mesh(lightGeo, lightMat.clone());
          light.position.copy(building.position);
          light.position.y = 1 + Math.random() * (height - 2);
          light.lookAt(0, light.position.y, 0);
          this.scene.add(light);
        }
      }
    }
  }

  /* ── Aurora / energy wave ──────────────── */
  _createAurora() {
    const auroraColors = [0x00f0ff, 0xff00de, 0xa855f7];

    auroraColors.forEach((color, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-80, 60 + idx * 8, -40 - idx * 10),
        new THREE.Vector3(-20, 65 + idx * 8, -50 - idx * 10),
        new THREE.Vector3(30, 55 + idx * 8, -45 - idx * 10),
        new THREE.Vector3(80, 62 + idx * 8, -35 - idx * 10),
      ]);

      const geo = new THREE.TubeGeometry(curve, 64, 1.5, 8, false);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.04,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const aurora = new THREE.Mesh(geo, mat);
      this.scene.add(aurora);
      this.auroras.push({ mesh: aurora, baseOpacity: 0.04, speed: 0.3 + idx * 0.2 });
    });
  }

  /**
   * Animate sky elements.
   */
  update(elapsed) {
    // Rotate stars slowly
    if (this.stars) {
      this.stars.rotation.y = elapsed * 0.005;
    }

    // Update sky shader
    if (this.skyMesh) {
      this.skyMesh.material.uniforms.uTime.value = elapsed;
    }

    // Pulse auroras
    for (const a of this.auroras) {
      a.mesh.material.opacity =
        a.baseOpacity + Math.sin(elapsed * a.speed) * 0.015;
    }
  }
}
