import * as THREE from 'three';

/**
 * OutbreakEffects — horror atmosphere with toxic fog, biohazard particles,
 * ash/ember particles, spore clouds, and zone-specific environmental FX.
 */
export class OutbreakEffects {
  constructor(scene) {
    this.scene = scene;
    this.systems = [];
    this._zoneCenter = new THREE.Vector3(0, 0, -120);

    this._createToxicFog();
    this._createAshParticles();
    this._createSporeParticles();
    this._createEmbers();
    this._createBiohazardAura();
  }

  /* ── Toxic ground fog ──────────────────── */
  _createToxicFog() {
    // Layered transparent planes for volumetric-looking fog
    const fogLayers = 8;
    const fogMat = new THREE.MeshBasicMaterial({
      color: 0x112200,
      transparent: true,
      opacity: 0.04,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    for (let i = 0; i < fogLayers; i++) {
      const fogGeo = new THREE.PlaneGeometry(80, 60);
      const fog = new THREE.Mesh(fogGeo, fogMat.clone());
      fog.rotation.x = -Math.PI / 2;
      fog.position.set(
        this._zoneCenter.x + (Math.random() - 0.5) * 10,
        0.5 + i * 0.3,
        this._zoneCenter.z + (Math.random() - 0.5) * 10
      );
      this.scene.add(fog);
      this.systems.push({
        type: 'fog',
        mesh: fog,
        baseY: fog.position.y,
        speed: 0.1 + Math.random() * 0.15,
        offset: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.2,
      });
    }
  }

  /* ── Falling ash / embers ──────────────── */
  _createAshParticles() {
    const count = 800;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80 + this._zoneCenter.x;
      positions[i * 3 + 1] = Math.random() * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80 + this._zoneCenter.z;
      velocities[i] = 0.5 + Math.random() * 1.5;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x888877,
      size: 0.08,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.systems.push({
      type: 'ash',
      mesh: points,
      velocities,
    });
  }

  /* ── Spore cloud particles ─────────────── */
  _createSporeParticles() {
    const count = 300;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const seeds = [];

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 60 + this._zoneCenter.x;
      const y = 0.5 + Math.random() * 4;
      const z = (Math.random() - 0.5) * 60 + this._zoneCenter.z;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      seeds.push({
        baseX: x, baseY: y, baseZ: z,
        driftSpeed: 0.1 + Math.random() * 0.3,
        driftRadius: 0.5 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x44ff22,
      size: 0.1,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.systems.push({
      type: 'spores',
      mesh: points,
      seeds,
    });
  }

  /* ── Rising embers (from fires) ────────── */
  _createEmbers() {
    const count = 200;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];

    const fireSources = [
      [-15, -100], [5, -110], [-10, -145], [10, -130], [-5, -155],
    ];

    for (let i = 0; i < count; i++) {
      const source = fireSources[i % fireSources.length];
      positions[i * 3] = source[0] + (Math.random() - 0.5) * 5;
      positions[i * 3 + 1] = Math.random() * 8;
      positions[i * 3 + 2] = source[1] + (Math.random() - 0.5) * 5;
      velocities.push({
        upSpeed: 1 + Math.random() * 3,
        driftX: (Math.random() - 0.5) * 0.5,
        driftZ: (Math.random() - 0.5) * 0.5,
        sourceX: source[0],
        sourceZ: source[1],
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xff6622,
      size: 0.06,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.systems.push({
      type: 'embers',
      mesh: points,
      velocities,
    });
  }

  /* ── Biohazard perimeter aura ──────────── */
  _createBiohazardAura() {
    // Glowing warning line along the quarantine wall
    const lineGeo = new THREE.PlaneGeometry(80, 0.5);
    const lineMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float pulse = sin(vUv.x * 20.0 - uTime * 3.0) * 0.5 + 0.5;
          float scanline = step(0.98, fract(vUv.x * 40.0 + uTime * 2.0));
          float alpha = (pulse * 0.3 + scanline * 0.5) * smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
          vec3 color = mix(vec3(1.0, 0.2, 0.0), vec3(1.0, 0.8, 0.0), pulse);
          gl_FragColor = vec4(color, alpha * 0.5);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const line = new THREE.Mesh(lineGeo, lineMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(this._zoneCenter.x, 0.04, -80);
    this.scene.add(line);
    this.systems.push({
      type: 'aura',
      mesh: line,
    });
  }

  /* ═══════════════════════════════════════
     UPDATE
     ═══════════════════════════════════════ */
  update(dt, elapsed) {
    for (const sys of this.systems) {
      if (sys.type === 'fog') {
        sys.mesh.position.y = sys.baseY + Math.sin(elapsed * sys.speed + sys.offset) * 0.2;
        sys.mesh.position.x += sys.driftX * dt;
        // Wrap fog position
        if (Math.abs(sys.mesh.position.x - this._zoneCenter.x) > 45) {
          sys.driftX *= -1;
        }
        sys.mesh.material.opacity = 0.03 + Math.sin(elapsed * sys.speed * 0.5) * 0.015;
      }

      if (sys.type === 'ash') {
        const positions = sys.mesh.geometry.attributes.position.array;
        for (let i = 0; i < sys.velocities.length; i++) {
          positions[i * 3 + 1] -= sys.velocities[i] * dt;
          positions[i * 3] += Math.sin(elapsed + i * 0.1) * 0.01;
          if (positions[i * 3 + 1] < 0) {
            positions[i * 3 + 1] = 25 + Math.random() * 5;
            positions[i * 3] = (Math.random() - 0.5) * 80 + this._zoneCenter.x;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 80 + this._zoneCenter.z;
          }
        }
        sys.mesh.geometry.attributes.position.needsUpdate = true;
      }

      if (sys.type === 'spores') {
        const positions = sys.mesh.geometry.attributes.position.array;
        for (let i = 0; i < sys.seeds.length; i++) {
          const s = sys.seeds[i];
          positions[i * 3] = s.baseX + Math.sin(elapsed * s.driftSpeed + s.phase) * s.driftRadius;
          positions[i * 3 + 1] = s.baseY + Math.sin(elapsed * 0.3 + s.phase) * 0.5;
          positions[i * 3 + 2] = s.baseZ + Math.cos(elapsed * s.driftSpeed + s.phase) * s.driftRadius;
        }
        sys.mesh.geometry.attributes.position.needsUpdate = true;
      }

      if (sys.type === 'embers') {
        const positions = sys.mesh.geometry.attributes.position.array;
        for (let i = 0; i < sys.velocities.length; i++) {
          const v = sys.velocities[i];
          positions[i * 3] += v.driftX * dt;
          positions[i * 3 + 1] += v.upSpeed * dt;
          positions[i * 3 + 2] += v.driftZ * dt;
          if (positions[i * 3 + 1] > 15) {
            positions[i * 3] = v.sourceX + (Math.random() - 0.5) * 5;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = v.sourceZ + (Math.random() - 0.5) * 5;
          }
        }
        sys.mesh.geometry.attributes.position.needsUpdate = true;
      }

      if (sys.type === 'aura') {
        sys.mesh.material.uniforms.uTime.value = elapsed;
      }
    }
  }
}
