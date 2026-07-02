import * as THREE from 'three';

/**
 * OutbreakZone — A quarantined horror district with ruined buildings,
 * biohazard elements, barricades, and environmental storytelling.
 * Offset at Z: -80 to -160, X: -40 to +40 (far side of the cyberpunk city).
 */
export class OutbreakZone {
  constructor(scene) {
    this.scene = scene;
    this.buildings = []; // { mesh, data }
    this.animatables = [];

    this._zoneCenter = new THREE.Vector3(0, 0, -120);
    this._zoneRadius = 50;

    this._buildGround();
    this._buildBarricadeWall();
    this._buildRuinedCity();
    this._buildLandmarks();
    this._buildEnvironmentalDetails();
  }

  /* ═══════════════════════════════════════
     GROUND — cracked, toxic, overgrown
     ═══════════════════════════════════════ */
  _buildGround() {
    // Quarantine zone ground — darker, cracked
    const groundGeo = new THREE.PlaneGeometry(100, 100, 32, 32);
    // Vertex displacement for uneven terrain
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      posAttr.setZ(i, (Math.sin(x * 0.3) * Math.cos(y * 0.3) * 0.3) + Math.random() * 0.1);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0a0808,
      metalness: 0.2,
      roughness: 0.9,
      emissive: new THREE.Color(0x110500),
      emissiveIntensity: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(this._zoneCenter.x, -0.1, this._zoneCenter.z);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Toxic puddles
    const puddlePositions = [
      [-12, -110], [8, -130], [-20, -140], [15, -105],
      [0, -125], [-8, -150], [22, -115], [-15, -135],
    ];
    const puddleColors = [0x22ff00, 0x00ff44, 0x44ff22, 0x88ff00];

    puddlePositions.forEach(([x, z], i) => {
      const radius = 1 + Math.random() * 2.5;
      const puddleGeo = new THREE.CircleGeometry(radius, 24);
      const puddleMat = new THREE.MeshBasicMaterial({
        color: puddleColors[i % puddleColors.length],
        transparent: true,
        opacity: 0.15 + Math.random() * 0.1,
        side: THREE.DoubleSide,
      });
      const puddle = new THREE.Mesh(puddleGeo, puddleMat);
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(x, 0.05, z);
      this.scene.add(puddle);

      // Toxic glow light
      const pLight = new THREE.PointLight(0x22ff00, 0.4, 5);
      pLight.position.set(x, 0.5, z);
      this.scene.add(pLight);

      this.animatables.push({
        type: 'puddle',
        mesh: puddle,
        light: pLight,
        baseOpacity: puddleMat.opacity,
        speed: 0.8 + Math.random() * 0.5,
      });
    });

    // Grid overlay — broken, sparse
    const gridMat = new THREE.LineBasicMaterial({ color: 0x1a0a0a, transparent: true, opacity: 0.3 });
    for (let i = -50; i <= 50; i += 5) {
      if (Math.random() < 0.3) continue; // broken grid
      const points = [
        new THREE.Vector3(-50 + this._zoneCenter.x, 0.02, i + this._zoneCenter.z),
        new THREE.Vector3(50 + this._zoneCenter.x, 0.02, i + this._zoneCenter.z),
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      this.scene.add(new THREE.Line(lineGeo, gridMat));
    }
  }

  /* ═══════════════════════════════════════
     BARRICADE WALL — quarantine perimeter
     ═══════════════════════════════════════ */
  _buildBarricadeWall() {
    const wallZ = -80; // Transition line between cyberpunk and outbreak
    const wallColor = 0x333340;
    const warningColor = 0xff4400;

    // Main wall segments
    for (let x = -40; x <= 40; x += 6) {
      if (Math.abs(x) <= 4) continue; // gap for the portal

      const height = 4 + Math.random() * 2;
      const width = 5.5 + Math.random();
      const wallGeo = new THREE.BoxGeometry(width, height, 0.6);
      const wallMat = new THREE.MeshStandardMaterial({
        color: wallColor,
        metalness: 0.6,
        roughness: 0.5,
      });
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.position.set(x, height / 2, wallZ);
      wall.castShadow = true;
      this.scene.add(wall);

      // Warning stripes
      const stripeGeo = new THREE.PlaneGeometry(width * 0.9, 0.3);
      const stripeMat = new THREE.MeshBasicMaterial({
        color: warningColor,
        transparent: true,
        opacity: 0.6,
      });
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.position.set(x, height * 0.7, wallZ + 0.31);
      this.scene.add(stripe);

      // Barbed wire on top
      const wireGeo = new THREE.TorusGeometry(0.3, 0.03, 6, 12);
      const wireMat = new THREE.MeshStandardMaterial({
        color: 0x666666,
        metalness: 0.9,
        roughness: 0.3,
      });
      for (let w = 0; w < 3; w++) {
        const wire = new THREE.Mesh(wireGeo, wireMat);
        wire.position.set(x + (w - 1) * 1.5, height + 0.3, wallZ);
        wire.rotation.y = Math.random() * Math.PI;
        this.scene.add(wire);
      }
    }

    // Warning signs
    this._createWarningSign(-10, 3, wallZ + 0.32, '⚠ QUARANTINE ZONE', warningColor);
    this._createWarningSign(10, 3, wallZ + 0.32, '☣ BIOHAZARD AREA', warningColor);
    this._createWarningSign(0, 5.5, wallZ + 0.32, 'PROJECT OUTBREAK', 0xff0033);

    // Flashing warning lights on wall
    const flashPositions = [[-30, 6, wallZ], [-15, 6, wallZ], [15, 6, wallZ], [30, 6, wallZ]];
    flashPositions.forEach(pos => {
      const light = new THREE.PointLight(0xff2200, 1.5, 15);
      light.position.set(...pos);
      this.scene.add(light);

      const bulbGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xff2200 });
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(...pos);
      this.scene.add(bulb);

      this.animatables.push({
        type: 'warningLight',
        light,
        bulb,
        speed: 2 + Math.random(),
      });
    });
  }

  _createWarningSign(x, y, z, text, color) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, 512, 128);

    const colorStr = '#' + new THREE.Color(color).getHexString();
    ctx.strokeStyle = colorStr;
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, 500, 116);

    ctx.font = 'bold 40px Orbitron, monospace';
    ctx.fillStyle = colorStr;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = colorStr;
    ctx.shadowBlur = 15;
    ctx.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const geo = new THREE.PlaneGeometry(4, 1);
    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const sign = new THREE.Mesh(geo, mat);
    sign.position.set(x, y, z);
    this.scene.add(sign);
  }

  /* ═══════════════════════════════════════
     RUINED CITY — destroyed buildings
     ═══════════════════════════════════════ */
  _buildRuinedCity() {
    const buildingNames = [
      'MERCY GENERAL HOSPITAL', 'CITY HALL RUINS', 'CENTRAL POLICE STATION',
      'WESTFIELD SHOPPING MALL', 'METRO SUBWAY ENTRANCE', 'GENESIS LABS',
      'RESIDENTIAL BLOCK 7', 'ST. MARK\'S SCHOOL', 'SHIPPING WAREHOUSE 9',
      'MILITARY CHECKPOINT ALPHA', 'WATER TREATMENT PLANT', 'BROADCAST TOWER',
      'UNDERGROUND BUNKER', 'CHURCH OF SALVATION', 'POWER SUBSTATION',
      'DOWNTOWN PARKING GARAGE', 'HARBINGER BIOTECH', 'SEWER ACCESS POINT',
      'REFUGEE CAMP DELTA', 'RADIO FREE SURVIVOR',
    ];

    const descriptions = [
      'Once the city\'s premier medical facility, now overrun with infected patients. Medical supplies may still remain in the locked pharmacy.',
      'The seat of city government lies in shambles. Important documents about the outbreak\'s origin may be buried in the rubble.',
      'Barricaded by surviving officers before they were overwhelmed. Weapons and ammunition may still be in the armory.',
      'Looted within the first days, but upper floors remain unexplored. Survivors have reported strange sounds from the food court.',
      'The underground rail system connects multiple districts. Burrowers have been spotted in the tunnels.',
      'The pharmaceutical company at the center of the outbreak conspiracy. Sealed biohazard labs contain vital research data.',
      'Apartment complexes where families once lived. Now a nesting ground for camouflaged stalkers.',
      'Used as an emergency shelter before it was overrun. Children\'s drawings on the walls tell a haunting story.',
      'Industrial storage near the docks. Raiders have claimed this territory and guard it aggressively.',
      'The military\'s first response position. Abandoned when Command issued the full quarantine order.',
      'Critical infrastructure now contaminated with mutagenic compounds. The water here glows green.',
      'The last signal transmitted was a distress call. The antenna still occasionally emits static bursts.',
      'A hidden shelter built by survivalists before the outbreak. May contain a cache of supplies.',
      'A group of cultists have gathered here, worshipping the mutation as "evolution." They are not friendly.',
      'Electrical systems still partially functional. Could be repaired to restore power to a district.',
      'Multiple levels of vehicles provide cover, but also hiding spots for ambush predators.',
      'The biotech firm\'s secondary facility. Experimental creatures have escaped containment.',
      'Access to the underground sewer network. Home to burrowers and flooded with toxic runoff.',
      'A makeshift camp of civilian survivors. They need supplies and offer trade opportunities.',
      'A pirate radio station run by a lone survivor broadcasting warnings to anyone still listening.',
    ];

    const hazardColors = [0xff2200, 0xff4400, 0x22ff00, 0xffaa00, 0xcc00ff];
    let nameIdx = 0;

    // Layout: scattered ruined buildings
    const positions = [];
    for (let gx = -4; gx <= 4; gx++) {
      for (let gz = -4; gz <= 4; gz++) {
        if (Math.random() < 0.2) continue;
        const x = gx * 9 + (Math.random() - 0.5) * 3 + this._zoneCenter.x;
        const z = gz * 9 + (Math.random() - 0.5) * 3 + this._zoneCenter.z;
        // Only place within zone
        if (z > -85 || z < -160) continue;
        positions.push([x, z]);
      }
    }

    positions.forEach(([x, z]) => {
      const type = Math.random();
      const hazardColor = hazardColors[Math.floor(Math.random() * hazardColors.length)];
      let mesh, height;

      if (type < 0.45) {
        const r = this._createRuinedSkyscraper(x, z, hazardColor);
        mesh = r.mesh; height = r.height;
      } else if (type < 0.7) {
        const r = this._createDestroyedBuilding(x, z, hazardColor);
        mesh = r.mesh; height = r.height;
      } else if (type < 0.85) {
        const r = this._createIndustrialRuin(x, z, hazardColor);
        mesh = r.mesh; height = r.height;
      } else {
        const r = this._createBiolab(x, z, hazardColor);
        mesh = r.mesh; height = r.height;
      }

      const name = buildingNames[nameIdx % buildingNames.length];
      const desc = descriptions[nameIdx % descriptions.length];
      nameIdx++;

      const threatLevels = ['LOW', 'MODERATE', 'HIGH', 'CRITICAL', 'EXTREME'];
      const factionTags = ['RAIDERS', 'MILITARY', 'CIVILIAN', 'CULTISTS', 'NONE', 'UNKNOWN'];

      mesh.userData = {
        type: 'outbreak_building',
        name,
        description: desc,
        height: height.toFixed(0) + 'm',
        threat: threatLevels[Math.floor(Math.random() * threatLevels.length)],
        faction: factionTags[Math.floor(Math.random() * factionTags.length)],
        status: Math.random() > 0.3 ? 'COMPROMISED' : 'SECURED',
        hazardColor,
      };

      this.scene.add(mesh);
      this.buildings.push({ mesh, data: mesh.userData });
    });
  }

  /* ── Building types ────────────────────── */

  _createRuinedSkyscraper(x, z, hazardColor) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const width = 2 + Math.random() * 3;
    const depth = 2 + Math.random() * 3;
    const height = 6 + Math.random() * 16;
    const damage = 0.3 + Math.random() * 0.5; // How much is destroyed

    // Main body — irregular (damaged top)
    const bodyGeo = new THREE.BoxGeometry(width, height * (1 - damage * 0.3), depth);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x151518,
      metalness: 0.3,
      roughness: 0.8,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = (height * (1 - damage * 0.3)) / 2;
    body.castShadow = true;
    group.add(body);

    // Damaged edges — red/orange wireframe
    const edgeGeo = new THREE.EdgesGeometry(bodyGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: hazardColor,
      transparent: true,
      opacity: 0.3,
    });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    edges.position.y = body.position.y;
    group.add(edges);

    // Exposed rebar / structure on top (broken pieces)
    for (let i = 0; i < 3; i++) {
      const rebarGeo = new THREE.CylinderGeometry(0.04, 0.04, 1 + Math.random() * 2, 4);
      const rebarMat = new THREE.MeshStandardMaterial({ color: 0x553322, metalness: 0.8, roughness: 0.4 });
      const rebar = new THREE.Mesh(rebarGeo, rebarMat);
      rebar.position.set(
        (Math.random() - 0.5) * width * 0.7,
        height * (1 - damage * 0.3) + Math.random(),
        (Math.random() - 0.5) * depth * 0.7
      );
      rebar.rotation.z = (Math.random() - 0.5) * 0.4;
      rebar.rotation.x = (Math.random() - 0.5) * 0.3;
      group.add(rebar);
    }

    // Broken windows (dark patches with occasional dim lights)
    for (let y = 1; y < height * 0.7; y += 2) {
      if (Math.random() < 0.5) continue;
      const windowGeo = new THREE.PlaneGeometry(width * 0.7, 0.3);
      const lit = Math.random() > 0.85;
      const windowMat = new THREE.MeshBasicMaterial({
        color: lit ? 0xffaa44 : 0x050505,
        transparent: true,
        opacity: lit ? 0.4 : 0.8,
      });
      const win = new THREE.Mesh(windowGeo, windowMat);
      win.position.set(0, y, depth / 2 + 0.01);
      group.add(win);
    }

    // Fire glow on some buildings
    if (Math.random() > 0.7) {
      const fireLight = new THREE.PointLight(0xff4400, 1.2, 8);
      fireLight.position.set(0, height * 0.4, 0);
      group.add(fireLight);
      this.animatables.push({ type: 'fire', light: fireLight, speed: 8 + Math.random() * 4 });
    }

    return { mesh: group, height };
  }

  _createDestroyedBuilding(x, z, hazardColor) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const width = 3 + Math.random() * 4;
    const depth = 3 + Math.random() * 4;
    const height = 3 + Math.random() * 5;

    // Low, wide, partially collapsed
    const bodyGeo = new THREE.BoxGeometry(width, height, depth);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x121215,
      metalness: 0.2,
      roughness: 0.9,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = height / 2;
    body.rotation.y = Math.random() * 0.1;
    body.rotation.z = (Math.random() - 0.5) * 0.05; // Slight lean
    body.castShadow = true;
    group.add(body);

    // Rubble pile
    for (let i = 0; i < 5; i++) {
      const rubbleSize = 0.3 + Math.random() * 0.8;
      const rubbleGeo = new THREE.BoxGeometry(rubbleSize, rubbleSize * 0.5, rubbleSize);
      const rubbleMat = new THREE.MeshStandardMaterial({
        color: 0x1a1a1e,
        roughness: 0.95,
      });
      const rubble = new THREE.Mesh(rubbleGeo, rubbleMat);
      rubble.position.set(
        (Math.random() - 0.5) * width * 1.5,
        rubbleSize * 0.25,
        (Math.random() - 0.5) * depth * 1.5
      );
      rubble.rotation.y = Math.random() * Math.PI;
      group.add(rubble);
    }

    // Biohazard marking
    const markGeo = new THREE.PlaneGeometry(1.5, 1.5);
    const markMat = new THREE.MeshBasicMaterial({
      color: hazardColor,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const mark = new THREE.Mesh(markGeo, markMat);
    mark.position.set(0, height * 0.5, depth / 2 + 0.01);
    group.add(mark);

    return { mesh: group, height };
  }

  _createIndustrialRuin(x, z, hazardColor) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const height = 5 + Math.random() * 8;

    // Cylindrical tank / silo
    const tankGeo = new THREE.CylinderGeometry(1.5, 1.8, height, 12);
    const tankMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a22,
      metalness: 0.7,
      roughness: 0.4,
    });
    const tank = new THREE.Mesh(tankGeo, tankMat);
    tank.position.y = height / 2;
    tank.castShadow = true;
    group.add(tank);

    // Leak glow at base
    const leakGeo = new THREE.CircleGeometry(1, 16);
    const leakMat = new THREE.MeshBasicMaterial({
      color: 0x22ff00,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
    });
    const leak = new THREE.Mesh(leakGeo, leakMat);
    leak.rotation.x = -Math.PI / 2;
    leak.position.y = 0.03;
    group.add(leak);

    // Pipe connections
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      const pipeGeo = new THREE.CylinderGeometry(0.1, 0.1, 3, 6);
      const pipeMat = new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.8 });
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.position.set(Math.cos(angle) * 2, 2 + i, Math.sin(angle) * 2);
      pipe.rotation.z = Math.PI / 2;
      pipe.rotation.y = angle;
      group.add(pipe);
    }

    // Hazard ring
    const ringGeo = new THREE.TorusGeometry(2, 0.05, 8, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: hazardColor, transparent: true, opacity: 0.4 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = height * 0.8;
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    return { mesh: group, height };
  }

  _createBiolab(x, z, hazardColor) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const width = 4 + Math.random() * 3;
    const depth = 4 + Math.random() * 3;
    const height = 3 + Math.random() * 4;

    // Bunker-style low building
    const bodyGeo = new THREE.BoxGeometry(width, height, depth);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x0e0e14,
      metalness: 0.5,
      roughness: 0.6,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = height / 2;
    body.castShadow = true;
    group.add(body);

    // Containment dome on top
    const domeGeo = new THREE.SphereGeometry(width * 0.35, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a2a1a,
      metalness: 0.3,
      roughness: 0.2,
      transmission: 0.2,
      emissive: new THREE.Color(0x22ff00),
      emissiveIntensity: 0.1,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = height;
    group.add(dome);

    // Interior glow (something alive inside)
    const innerLight = new THREE.PointLight(0x22ff00, 1.0, 8);
    innerLight.position.set(0, height * 0.5, 0);
    group.add(innerLight);
    this.animatables.push({
      type: 'bioGlow',
      light: innerLight,
      dome,
      speed: 1.5 + Math.random(),
    });

    // Edges
    const edgeGeo = new THREE.EdgesGeometry(bodyGeo);
    const edgeMat = new THREE.LineBasicMaterial({ color: hazardColor, transparent: true, opacity: 0.25 });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    edges.position.y = height / 2;
    group.add(edges);

    return { mesh: group, height };
  }

  /* ═══════════════════════════════════════
     LANDMARKS — key story locations
     ═══════════════════════════════════════ */
  _buildLandmarks() {
    // Giant crashed helicopter
    this._createCrashedHeli(-15, -100);

    // Military checkpoint
    this._createCheckpoint(15, -90);

    // Overturned vehicles
    this._createWreckage(5, -110);
    this._createWreckage(-10, -145);

    // Massive creature nest (boss area hint)
    this._createNest(0, -150);
  }

  _createCrashedHeli(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Body
    const bodyGeo = new THREE.CapsuleGeometry(1.2, 3, 8, 12);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2a3a2a, metalness: 0.6, roughness: 0.5 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1;
    body.rotation.z = 0.3;
    body.rotation.x = -0.15;
    group.add(body);

    // Rotor (bent)
    const rotorGeo = new THREE.BoxGeometry(6, 0.05, 0.3);
    const rotorMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8 });
    const rotor = new THREE.Mesh(rotorGeo, rotorMat);
    rotor.position.y = 2.2;
    rotor.rotation.y = 0.8;
    rotor.rotation.x = 0.1;
    group.add(rotor);

    // Smoke / fire glow
    const fireLight = new THREE.PointLight(0xff4400, 1.5, 10);
    fireLight.position.set(0, 1, -1);
    group.add(fireLight);
    this.animatables.push({ type: 'fire', light: fireLight, speed: 10 });

    this.scene.add(group);
  }

  _createCheckpoint(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Sandbag walls
    for (let i = -3; i <= 3; i += 1.5) {
      const bagGeo = new THREE.BoxGeometry(1.5, 0.5, 0.8);
      const bagMat = new THREE.MeshStandardMaterial({ color: 0x3a3520, roughness: 0.95 });
      const bag = new THREE.Mesh(bagGeo, bagMat);
      bag.position.set(i, 0.25, 0);
      group.add(bag);
      // Second row
      if (Math.abs(i) < 4) {
        const bag2 = bag.clone();
        bag2.position.y = 0.75;
        bag2.position.x += 0.3;
        group.add(bag2);
      }
    }

    // Watchtower
    const towerGeo = new THREE.BoxGeometry(2, 5, 2);
    const towerMat = new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.5 });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.set(4, 2.5, 0);
    tower.castShadow = true;
    group.add(tower);

    // Searchlight (sweeping)
    const searchLight = new THREE.SpotLight(0xffffaa, 2, 30, Math.PI / 8, 0.3, 2);
    searchLight.position.set(4, 5, 0);
    searchLight.target.position.set(4, 0, -10);
    group.add(searchLight);
    group.add(searchLight.target);
    this.animatables.push({
      type: 'searchlight',
      light: searchLight,
      baseX: x + 4,
      baseZ: z,
    });

    this.scene.add(group);
  }

  _createWreckage(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Overturned car body
    const carGeo = new THREE.BoxGeometry(2, 1, 4);
    const carMat = new THREE.MeshStandardMaterial({ color: 0x2a2225, metalness: 0.4, roughness: 0.7 });
    const car = new THREE.Mesh(carGeo, carMat);
    car.position.y = 0.8;
    car.rotation.z = Math.PI * 0.6 + Math.random() * 0.3;
    car.rotation.y = Math.random() * Math.PI;
    group.add(car);

    // Wheels
    const wheelGeo = new THREE.TorusGeometry(0.3, 0.1, 8, 12);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    [[-0.8, 0.3, 1.5], [0.8, 0.3, 1.5], [-0.8, 0.3, -1.5], [0.8, 0.3, -1.5]].forEach(pos => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(...pos);
      car.add(wheel);
    });

    this.scene.add(group);
  }

  _createNest(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Organic mass — pulsating bio-structure
    const nestGeo = new THREE.SphereGeometry(4, 16, 12);
    // Deform vertices
    const posAttr = nestGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const v = new THREE.Vector3(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      const noise = Math.sin(v.x * 3) * Math.cos(v.z * 2) * 0.5;
      v.multiplyScalar(1 + noise * 0.3);
      if (v.y < 0) v.y *= 0.3; // flatten bottom
      posAttr.setXYZ(i, v.x, v.y, v.z);
    }
    nestGeo.computeVertexNormals();

    const nestMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a0a0a,
      metalness: 0.2,
      roughness: 0.8,
      emissive: new THREE.Color(0x440000),
      emissiveIntensity: 0.3,
    });
    const nest = new THREE.Mesh(nestGeo, nestMat);
    nest.position.y = 2;
    nest.scale.y = 0.6;
    group.add(nest);

    // Tendrils
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const length = 3 + Math.random() * 4;
      const tendrilGeo = new THREE.CylinderGeometry(0.08, 0.2, length, 6);
      const tendrilMat = new THREE.MeshStandardMaterial({
        color: 0x2a0808,
        emissive: new THREE.Color(0x330000),
        emissiveIntensity: 0.2,
      });
      const tendril = new THREE.Mesh(tendrilGeo, tendrilMat);
      tendril.position.set(Math.cos(angle) * 3, 0.3, Math.sin(angle) * 3);
      tendril.rotation.z = Math.PI / 2 - 0.3;
      tendril.rotation.y = -angle;
      group.add(tendril);
    }

    // Eerie red glow
    const nestLight = new THREE.PointLight(0xff0000, 2, 15);
    nestLight.position.set(0, 3, 0);
    group.add(nestLight);
    this.animatables.push({
      type: 'nestPulse',
      light: nestLight,
      mesh: nest,
      speed: 1.2,
    });

    // Eggs around the nest
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.random() * 0.5;
      const eggGeo = new THREE.SphereGeometry(0.3 + Math.random() * 0.2, 8, 8);
      eggGeo.scale(1, 1.3, 1);
      const eggMat = new THREE.MeshPhysicalMaterial({
        color: 0x1a0505,
        transmission: 0.3,
        thickness: 0.5,
        emissive: new THREE.Color(0x440000),
        emissiveIntensity: 0.2,
      });
      const egg = new THREE.Mesh(eggGeo, eggMat);
      egg.position.set(Math.cos(angle) * (5 + Math.random() * 2), 0.3, Math.sin(angle) * (5 + Math.random() * 2));
      group.add(egg);
    }

    this.scene.add(group);

    group.userData = {
      type: 'outbreak_building',
      name: 'THE NEST — BOSS ZONE',
      description: 'A massive organic structure pulsating with alien life. The source of the most dangerous creatures in the quarantine zone. Only the most prepared survivors should approach.',
      height: '8m',
      threat: 'EXTREME',
      faction: 'HOSTILE ORGANISMS',
      status: 'ACTIVE THREAT',
      hazardColor: 0xff0000,
    };
    this.buildings.push({ mesh: group, data: group.userData });
  }

  /* ═══════════════════════════════════════
     ENVIRONMENTAL DETAILS
     ═══════════════════════════════════════ */
  _buildEnvironmentalDetails() {
    // Scattered debris
    for (let i = 0; i < 40; i++) {
      const size = 0.2 + Math.random() * 0.5;
      const geos = [
        new THREE.BoxGeometry(size, size * 0.3, size),
        new THREE.CylinderGeometry(0, size * 0.5, size, 4),
        new THREE.TetrahedronGeometry(size * 0.4),
      ];
      const geo = geos[Math.floor(Math.random() * geos.length)];
      const mat = new THREE.MeshStandardMaterial({
        color: 0x1a1a1e,
        roughness: 0.95,
      });
      const debris = new THREE.Mesh(geo, mat);
      debris.position.set(
        (Math.random() - 0.5) * 80 + this._zoneCenter.x,
        size * 0.15,
        (Math.random() - 0.5) * 60 + this._zoneCenter.z
      );
      debris.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      this.scene.add(debris);
    }

    // Dead trees
    for (let i = 0; i < 12; i++) {
      const treeHeight = 3 + Math.random() * 5;
      const trunkGeo = new THREE.CylinderGeometry(0.08, 0.15, treeHeight, 5);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x1a1510, roughness: 0.95 });
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.set(
        (Math.random() - 0.5) * 80 + this._zoneCenter.x,
        treeHeight / 2,
        (Math.random() - 0.5) * 60 + this._zoneCenter.z
      );
      trunk.rotation.z = (Math.random() - 0.5) * 0.2;
      this.scene.add(trunk);

      // Bare branches
      for (let b = 0; b < 3; b++) {
        const branchGeo = new THREE.CylinderGeometry(0.02, 0.05, 1 + Math.random(), 4);
        const branch = new THREE.Mesh(branchGeo, trunkMat);
        branch.position.copy(trunk.position);
        branch.position.y = treeHeight * (0.5 + b * 0.15);
        branch.rotation.z = (Math.random() - 0.5) * 1.2;
        branch.rotation.y = Math.random() * Math.PI;
        this.scene.add(branch);
      }
    }
  }

  /* ═══════════════════════════════════════
     ANIMATION UPDATE
     ═══════════════════════════════════════ */
  update(elapsed) {
    for (const a of this.animatables) {
      if (a.type === 'puddle') {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * a.speed);
        a.mesh.material.opacity = a.baseOpacity * (0.7 + pulse * 0.3);
        a.light.intensity = 0.2 + pulse * 0.3;
      }

      if (a.type === 'warningLight') {
        const on = Math.sin(elapsed * a.speed) > 0;
        a.light.intensity = on ? 2.0 : 0.1;
        a.bulb.material.opacity = on ? 1.0 : 0.2;
      }

      if (a.type === 'fire') {
        a.light.intensity = 0.8 + Math.random() * 0.8;
      }

      if (a.type === 'bioGlow') {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * a.speed);
        a.light.intensity = 0.5 + pulse * 1.0;
        if (a.dome && a.dome.material.emissiveIntensity !== undefined) {
          a.dome.material.emissiveIntensity = 0.05 + pulse * 0.15;
        }
      }

      if (a.type === 'searchlight') {
        const sweep = Math.sin(elapsed * 0.5) * 20;
        a.light.target.position.set(a.baseX + sweep, 0, a.baseZ - 15);
      }

      if (a.type === 'nestPulse') {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * a.speed);
        a.light.intensity = 1.0 + pulse * 1.5;
        a.mesh.scale.setScalar(0.95 + pulse * 0.1);
        a.mesh.scale.y = 0.6 * (0.95 + pulse * 0.1);
      }
    }
  }
}
