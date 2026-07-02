import * as THREE from 'three';

/**
 * Procedural cyberpunk city grid with skyscrapers, domes, antennae, and neon edges.
 */
export class CityGrid {
  constructor(scene) {
    this.scene = scene;
    this.buildings = []; // { mesh, data } for raycasting
    this._buildGround();
    this._buildCity();
  }

  /* ── Reflective ground plane ───────────── */
  _buildGround() {
    // Main ground
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x080818,
      metalness: 0.9,
      roughness: 0.15,
      envMapIntensity: 0.5,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Grid lines on ground
    const gridHelper = new THREE.GridHelper(200, 80, 0x111133, 0x0a0a22);
    gridHelper.position.y = 0.02;
    this.scene.add(gridHelper);

    // Neon street lines
    this._addStreetLines();
  }

  _addStreetLines() {
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.3,
    });

    // Horizontal streets
    for (let z = -40; z <= 40; z += 16) {
      const geo = new THREE.PlaneGeometry(200, 0.15);
      const line = new THREE.Mesh(geo, lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.03, z);
      this.scene.add(line);
    }
    // Vertical streets
    for (let x = -40; x <= 40; x += 16) {
      const geo = new THREE.PlaneGeometry(0.15, 200);
      const line = new THREE.Mesh(geo, lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x, 0.03, 0);
      this.scene.add(line);
    }
  }

  /* ── City generation ───────────────────── */
  _buildCity() {
    const gridSize = 5; // -5 to +5 blocks in each direction
    const spacing = 8;
    const buildingNames = [
      'NEXUS CORP', 'AETHER LABS', 'SYNTH TOWER', 'VOLT INDUSTRIES',
      'QUANTUM HQ', 'NEON SPIRE', 'PRISM BLOCK', 'ZERO POINT',
      'HELIX CENTER', 'PHANTOM NODE', 'CIPHER HALL', 'PULSE ARENA',
      'DARK MATTER', 'ECHO MATRIX', 'ION FORGE', 'NOVA PILLAR',
      'APEX DATA', 'RADIX TOWER', 'FLUX DOME', 'OMEGA GRID',
    ];
    const descriptions = [
      'A towering corporate headquarters housing advanced neural-link research.',
      'Cutting-edge biotech laboratory specializing in synthetic organism design.',
      'Communications tower broadcasting encrypted data across the metaverse.',
      'Power generation facility using quantum-cascade fusion reactors.',
      'Secret research complex rumored to experiment with time dilation.',
      'Luxury residential spire for the cybernetic elite.',
      'Multi-level entertainment complex featuring holographic arenas.',
      'Abandoned data center now used as a hacker collective base.',
      'Genetic engineering facility producing designer lifeforms.',
      'Network relay station connecting distant metaverse sectors.',
      'Encrypted communications hub for shadow operatives.',
      'Zero-gravity sports arena with neon-lit spectator domes.',
    ];

    let nameIdx = 0;
    const neonColors = [0x00f0ff, 0xff00de, 0xa855f7, 0x00ff88, 0xffd700, 0xff6a00, 0x3b82f6];

    for (let gx = -gridSize; gx <= gridSize; gx++) {
      for (let gz = -gridSize; gz <= gridSize; gz++) {
        // Skip center area for portal plaza
        if (Math.abs(gx) <= 1 && Math.abs(gz) <= 1) continue;
        // Random chance to skip for open spaces
        if (Math.random() < 0.25) continue;

        const x = gx * spacing + (Math.random() - 0.5) * 2;
        const z = gz * spacing + (Math.random() - 0.5) * 2;
        const type = Math.random();
        const neonColor = neonColors[Math.floor(Math.random() * neonColors.length)];

        let mesh;
        let height;
        if (type < 0.6) {
          // Standard skyscraper
          const result = this._createSkyscraper(x, z, neonColor);
          mesh = result.mesh;
          height = result.height;
        } else if (type < 0.8) {
          // Dome structure
          const result = this._createDome(x, z, neonColor);
          mesh = result.mesh;
          height = result.height;
        } else {
          // Antenna / thin tower
          const result = this._createAntenna(x, z, neonColor);
          mesh = result.mesh;
          height = result.height;
        }

        const name = buildingNames[nameIdx % buildingNames.length];
        const desc = descriptions[nameIdx % descriptions.length];
        nameIdx++;

        mesh.userData = {
          type: 'building',
          name,
          description: desc,
          height: height.toFixed(0) + 'm',
          power: (Math.random() * 9000 + 1000).toFixed(0) + ' MW',
          status: Math.random() > 0.15 ? 'ONLINE' : 'OFFLINE',
          neonColor,
        };

        this.scene.add(mesh);
        this.buildings.push({ mesh, data: mesh.userData });
      }
    }
  }

  /* ── Building types ────────────────────── */

  _createSkyscraper(x, z, neonColor) {
    const width = 1.5 + Math.random() * 2.5;
    const depth = 1.5 + Math.random() * 2.5;
    const height = 4 + Math.random() * 20;

    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Main body
    const bodyGeo = new THREE.BoxGeometry(width, height, depth);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0c0c20,
      metalness: 0.7,
      roughness: 0.3,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Glowing edges (wireframe)
    const edgeGeo = new THREE.EdgesGeometry(bodyGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: neonColor,
      transparent: true,
      opacity: 0.6,
    });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    edges.position.y = height / 2;
    group.add(edges);

    // Window emissive stripes
    const stripeCount = Math.floor(height / 2);
    for (let i = 0; i < stripeCount; i++) {
      if (Math.random() < 0.35) continue;
      const stripeGeo = new THREE.PlaneGeometry(width * 0.8, 0.2);
      const stripeMat = new THREE.MeshBasicMaterial({
        color: neonColor,
        transparent: true,
        opacity: 0.2 + Math.random() * 0.3,
      });
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.position.set(0, 1 + i * 2, depth / 2 + 0.01);
      group.add(stripe);

      // Back side too
      const stripe2 = stripe.clone();
      stripe2.position.z = -(depth / 2 + 0.01);
      stripe2.rotation.y = Math.PI;
      group.add(stripe2);
    }

    // Rooftop accent light
    const roofLight = new THREE.PointLight(neonColor, 0.8, 8);
    roofLight.position.set(0, height + 0.5, 0);
    group.add(roofLight);

    return { mesh: group, height };
  }

  _createDome(x, z, neonColor) {
    const radius = 1.5 + Math.random() * 2;
    const height = radius * 2;

    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Base cylinder
    const baseGeo = new THREE.CylinderGeometry(radius, radius * 1.1, 2, 16);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0c0c20,
      metalness: 0.7,
      roughness: 0.3,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 1;
    base.castShadow = true;
    group.add(base);

    // Dome
    const domeGeo = new THREE.SphereGeometry(radius, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1a3a,
      metalness: 0.4,
      roughness: 0.1,
      transmission: 0.3,
      thickness: 0.5,
      emissive: new THREE.Color(neonColor),
      emissiveIntensity: 0.15,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = 2;
    group.add(dome);

    // Ring accent
    const ringGeo = new THREE.TorusGeometry(radius * 1.05, 0.05, 8, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: neonColor });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 2;
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    return { mesh: group, height };
  }

  _createAntenna(x, z, neonColor) {
    const height = 8 + Math.random() * 18;

    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Thin tower
    const towerGeo = new THREE.CylinderGeometry(0.15, 0.3, height, 6);
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a30,
      metalness: 0.8,
      roughness: 0.2,
    });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.y = height / 2;
    tower.castShadow = true;
    group.add(tower);

    // Rings along the tower
    for (let y = 2; y < height; y += 3) {
      const ringGeo = new THREE.TorusGeometry(0.5 + Math.random() * 0.3, 0.03, 8, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: neonColor,
        transparent: true,
        opacity: 0.5 + Math.random() * 0.5,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = y;
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
    }

    // Top blinking light
    const topGeo = new THREE.SphereGeometry(0.2, 8, 8);
    const topMat = new THREE.MeshBasicMaterial({ color: neonColor });
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.y = height;
    group.add(top);

    const topLight = new THREE.PointLight(neonColor, 1, 10);
    topLight.position.y = height;
    group.add(topLight);

    return { mesh: group, height };
  }
}
