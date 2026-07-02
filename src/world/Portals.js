import * as THREE from 'three';

/**
 * Interactive portals with swirling shader vortex, particle halos, and camera teleportation.
 */
export class Portals {
  constructor(scene, camera, controls) {
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.portals = [];
    this._clock = new THREE.Clock();
    this._createPortals();
  }

  _createPortals() {
    const portalConfigs = [
      { pos: [0, 4, 0], color: 0x00f0ff, name: 'NEXUS GATE', destination: [30, 12, -30] },
      { pos: [20, 4, 20], color: 0xff00de, name: 'VOID RIFT', destination: [-25, 12, 25] },
      { pos: [-20, 4, -20], color: 0xa855f7, name: 'QUANTUM PORTAL', destination: [0, 15, 0] },
      { pos: [25, 4, -25], color: 0x00ff88, name: 'CIRCUIT BREACH', destination: [-20, 12, 20] },
      { pos: [-25, 4, 25], color: 0xffd700, name: 'WARP NODE', destination: [20, 12, -20] },
      { pos: [0, 4, -40], color: 0xff0033, name: 'OUTBREAK GATE', destination: [0, 15, -95] },
    ];

    portalConfigs.forEach((config) => {
      const portal = this._createPortal(config);
      this.portals.push(portal);
    });
  }

  _createPortal(config) {
    const group = new THREE.Group();
    group.position.set(...config.pos);
    group.userData = {
      type: 'portal',
      name: config.name,
      destination: config.destination,
      neonColor: config.color,
    };

    // Portal ring (torus)
    const ringGeo = new THREE.TorusGeometry(2.5, 0.12, 16, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: config.color,
      transparent: true,
      opacity: 0.8,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    group.add(ring);

    // Inner ring
    const innerRingGeo = new THREE.TorusGeometry(2.2, 0.06, 12, 48);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: config.color,
      transparent: true,
      opacity: 0.4,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    group.add(innerRing);

    // Vortex disc with custom shader
    const discGeo = new THREE.CircleGeometry(2.2, 48);
    const discMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(config.color) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;

        void main() {
          vec2 center = vUv - 0.5;
          float dist = length(center);
          float angle = atan(center.y, center.x);

          // Spiral distortion
          float spiral = sin(angle * 5.0 - uTime * 3.0 + dist * 12.0) * 0.5 + 0.5;
          float ring = sin(dist * 20.0 - uTime * 4.0) * 0.5 + 0.5;

          // Combine effects
          float intensity = spiral * ring * (1.0 - dist * 1.8);
          intensity = max(intensity, 0.0);
          intensity *= smoothstep(0.5, 0.1, dist); // Fade at edges

          // Color with glow
          vec3 col = uColor * intensity * 2.0;
          col += uColor * 0.1; // base glow

          float alpha = intensity * 0.8 + 0.05;
          alpha *= smoothstep(0.5, 0.2, dist);

          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    group.add(disc);

    // Glow sprite behind the portal
    const glowGeo = new THREE.PlaneGeometry(6, 6);
    const glowMat = new THREE.MeshBasicMaterial({
      color: config.color,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.z = -0.2;
    group.add(glow);

    // Particle halo
    const particleCount = 80;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 2.2 + Math.random() * 1.2;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = Math.sin(angle) * r;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
      velocities.push({
        angle,
        radius: r,
        speed: 0.5 + Math.random() * 1.5,
        ySpeed: (Math.random() - 0.5) * 0.3,
      });
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: config.color,
      size: 0.08,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    group.add(particles);

    // Point light at center
    const light = new THREE.PointLight(config.color, 2, 12);
    group.add(light);

    this.scene.add(group);

    return {
      group,
      disc,
      ring,
      innerRing,
      particles,
      velocities,
      light,
      config,
    };
  }

  /**
   * Teleport camera to a portal's destination.
   */
  teleportTo(portalData) {
    const dest = portalData.destination;
    const flash = document.getElementById('teleport-flash');

    // Flash effect
    flash.classList.add('active');
    setTimeout(() => flash.classList.remove('active'), 300);

    // Animate camera
    const startPos = this.camera.position.clone();
    const endPos = new THREE.Vector3(dest[0], dest[1], dest[2]);
    const startTarget = this.controls.target.clone();
    const endTarget = new THREE.Vector3(dest[0], dest[1] - 8, dest[2]);

    let progress = 0;
    const duration = 1.2;

    const animateTeleport = () => {
      progress += 0.016 / duration;
      if (progress >= 1) {
        this.camera.position.copy(endPos);
        this.controls.target.copy(endTarget);
        return;
      }

      // Ease-in-out
      const t = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      this.camera.position.lerpVectors(startPos, endPos, t);
      this.controls.target.lerpVectors(startTarget, endTarget, t);

      requestAnimationFrame(animateTeleport);
    };
    animateTeleport();
  }

  /**
   * Update portal animations each frame.
   */
  update(elapsed) {
    for (const portal of this.portals) {
      // Rotate rings
      portal.ring.rotation.z = elapsed * 0.5;
      portal.innerRing.rotation.z = -elapsed * 0.8;

      // Update vortex shader time
      portal.disc.material.uniforms.uTime.value = elapsed;

      // Animate particles orbiting the portal
      const positions = portal.particles.geometry.attributes.position.array;
      for (let i = 0; i < portal.velocities.length; i++) {
        const v = portal.velocities[i];
        v.angle += v.speed * 0.016;
        positions[i * 3] = Math.cos(v.angle) * v.radius;
        positions[i * 3 + 1] = Math.sin(v.angle) * v.radius;
        positions[i * 3 + 2] += v.ySpeed * 0.016;
        if (Math.abs(positions[i * 3 + 2]) > 0.8) v.ySpeed *= -1;
      }
      portal.particles.geometry.attributes.position.needsUpdate = true;

      // Pulse light
      portal.light.intensity = 1.5 + Math.sin(elapsed * 2) * 0.5;
    }
  }

  /**
   * Get all portal meshes for raycasting.
   */
  getInteractables() {
    return this.portals.map((p) => p.group);
  }
}
