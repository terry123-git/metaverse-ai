import * as THREE from 'three';

/**
 * Creature system — animated hostile entities that roam the outbreak zone.
 * Includes slow infected, hunters, stalkers, acid mutants, armored bio-organisms,
 * flying predators, and underground burrowers.
 */
export class Creatures {
  constructor(scene) {
    this.scene = scene;
    this.creatures = [];
    this._zoneCenter = new THREE.Vector3(0, 0, -120);

    this._spawnCreatures();
  }

  _spawnCreatures() {
    const creatureTypes = [
      { type: 'infected', count: 8, color: 0x888866, emissive: 0x332200, speed: 0.3, label: 'INFECTED' },
      { type: 'hunter', count: 4, color: 0x553333, emissive: 0x660000, speed: 1.5, label: 'HUNTER' },
      { type: 'stalker', count: 3, color: 0x224422, emissive: 0x003300, speed: 0.6, label: 'STALKER' },
      { type: 'acid', count: 3, color: 0x446622, emissive: 0x22ff00, speed: 0.4, label: 'ACID SPITTER' },
      { type: 'armored', count: 2, color: 0x333344, emissive: 0x220044, speed: 0.2, label: 'BIO-TANK' },
      { type: 'flyer', count: 3, color: 0x442222, emissive: 0x880000, speed: 1.0, label: 'SKY PREDATOR' },
      { type: 'burrower', count: 2, color: 0x332211, emissive: 0x443300, speed: 0.8, label: 'BURROWER' },
    ];

    creatureTypes.forEach(config => {
      for (let i = 0; i < config.count; i++) {
        const creature = this._createCreature(config);
        this.creatures.push(creature);
      }
    });
  }

  _createCreature(config) {
    const group = new THREE.Group();

    // Position within the outbreak zone
    const x = (Math.random() - 0.5) * 70 + this._zoneCenter.x;
    const z = -85 - Math.random() * 65;
    const baseY = config.type === 'flyer' ? 6 + Math.random() * 8 : 0;

    group.position.set(x, baseY, z);

    let mesh;

    switch (config.type) {
      case 'infected':
        mesh = this._buildInfected(config);
        break;
      case 'hunter':
        mesh = this._buildHunter(config);
        break;
      case 'stalker':
        mesh = this._buildStalker(config);
        break;
      case 'acid':
        mesh = this._buildAcid(config);
        break;
      case 'armored':
        mesh = this._buildArmored(config);
        break;
      case 'flyer':
        mesh = this._buildFlyer(config);
        break;
      case 'burrower':
        mesh = this._buildBurrower(config);
        break;
      default:
        mesh = this._buildInfected(config);
    }

    group.add(mesh);

    // Eyes — glowing
    const eyeGeo = new THREE.SphereGeometry(0.06, 6, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: config.emissive });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);

    const eyeHeight = config.type === 'armored' ? 2.2 : config.type === 'flyer' ? 0.3 : 1.5;
    eyeL.position.set(-0.12, eyeHeight, 0.3);
    eyeR.position.set(0.12, eyeHeight, 0.3);
    group.add(eyeL, eyeR);

    // Creature light
    const creatureLight = new THREE.PointLight(config.emissive, 0.5, 5);
    creatureLight.position.set(0, 1, 0);
    group.add(creatureLight);

    group.userData = {
      type: 'creature',
      name: config.label,
      creatureType: config.type,
    };

    this.scene.add(group);

    // Movement path
    const pathRadius = 3 + Math.random() * 10;
    const pathCenterX = x;
    const pathCenterZ = z;
    const pathAngle = Math.random() * Math.PI * 2;
    const direction = Math.random() > 0.5 ? 1 : -1;

    return {
      group,
      light: creatureLight,
      config,
      baseY,
      pathRadius,
      pathCenterX,
      pathCenterZ,
      pathAngle,
      direction,
      pauseTimer: 0,
      isPaused: false,
    };
  }

  /* ── Creature body builders ────────────── */

  _buildInfected(config) {
    // Humanoid — shambling, asymmetric
    const group = new THREE.Group();

    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.5, 0.7, 0.3);
    const mat = new THREE.MeshStandardMaterial({
      color: config.color,
      roughness: 0.9,
      emissive: new THREE.Color(config.emissive),
      emissiveIntensity: 0.15,
    });
    const torso = new THREE.Mesh(torsoGeo, mat);
    torso.position.y = 1.1;
    torso.rotation.z = 0.1;
    group.add(torso);

    // Head
    const headGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const head = new THREE.Mesh(headGeo, mat);
    head.position.y = 1.6;
    head.position.x = 0.05;
    group.add(head);

    // Arms (one hanging lower)
    const armGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.6, 5);
    const armL = new THREE.Mesh(armGeo, mat);
    armL.position.set(-0.35, 0.9, 0);
    armL.rotation.z = 0.3;
    group.add(armL);

    const armR = new THREE.Mesh(armGeo, mat);
    armR.position.set(0.35, 0.7, 0.1);
    armR.rotation.z = -0.5;
    armR.rotation.x = -0.3;
    group.add(armR);

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.07, 0.06, 0.7, 5);
    const legL = new THREE.Mesh(legGeo, mat);
    legL.position.set(-0.12, 0.35, 0);
    group.add(legL);
    const legR = new THREE.Mesh(legGeo, mat);
    legR.position.set(0.12, 0.35, 0);
    legR.rotation.z = 0.05;
    group.add(legR);

    return group;
  }

  _buildHunter(config) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: config.color, roughness: 0.7,
      emissive: new THREE.Color(config.emissive), emissiveIntensity: 0.2,
    });

    // Low, crouched predator body
    const bodyGeo = new THREE.CapsuleGeometry(0.3, 0.8, 8, 12);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.position.y = 0.6;
    body.rotation.z = Math.PI / 2;
    body.rotation.y = 0.1;
    group.add(body);

    // Head
    const headGeo = new THREE.ConeGeometry(0.2, 0.4, 6);
    const head = new THREE.Mesh(headGeo, mat);
    head.position.set(0, 0.7, 0.5);
    head.rotation.x = Math.PI / 2;
    group.add(head);

    // Claws
    for (let side = -1; side <= 1; side += 2) {
      for (let c = 0; c < 3; c++) {
        const clawGeo = new THREE.ConeGeometry(0.02, 0.2, 4);
        const clawMat = new THREE.MeshStandardMaterial({ color: 0xddddcc, metalness: 0.6 });
        const claw = new THREE.Mesh(clawGeo, clawMat);
        claw.position.set(side * 0.35, 0.2, 0.3 + c * 0.08);
        claw.rotation.x = -Math.PI / 4;
        group.add(claw);
      }
    }

    return group;
  }

  _buildStalker(config) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: config.color, roughness: 0.6,
      emissive: new THREE.Color(config.emissive), emissiveIntensity: 0.1,
      transparent: true, opacity: 0.5, // camouflaged
    });

    // Slim, tall, alien silhouette
    const bodyGeo = new THREE.CylinderGeometry(0.15, 0.2, 1.8, 6);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.position.y = 0.9;
    group.add(body);

    const headGeo = new THREE.OctahedronGeometry(0.2, 0);
    const head = new THREE.Mesh(headGeo, mat);
    head.position.y = 1.9;
    group.add(head);

    // Long arms
    const armGeo = new THREE.CylinderGeometry(0.03, 0.02, 1.2, 4);
    for (let side = -1; side <= 1; side += 2) {
      const arm = new THREE.Mesh(armGeo, mat);
      arm.position.set(side * 0.25, 0.8, 0);
      arm.rotation.z = side * 0.3;
      group.add(arm);
    }

    return group;
  }

  _buildAcid(config) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: config.color, roughness: 0.5,
      emissive: new THREE.Color(config.emissive), emissiveIntensity: 0.3,
    });

    // Bulbous body with acid sacs
    const bodyGeo = new THREE.SphereGeometry(0.5, 10, 8);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.position.y = 0.8;
    body.scale.set(1, 0.8, 1.2);
    group.add(body);

    // Acid sacs (glowing bumps)
    const sacMat = new THREE.MeshBasicMaterial({ color: 0x44ff00, transparent: true, opacity: 0.5 });
    for (let i = 0; i < 5; i++) {
      const sacGeo = new THREE.SphereGeometry(0.1 + Math.random() * 0.1, 6, 6);
      const sac = new THREE.Mesh(sacGeo, sacMat);
      const angle = (i / 5) * Math.PI * 2;
      sac.position.set(Math.cos(angle) * 0.4, 0.8 + (Math.random() - 0.5) * 0.3, Math.sin(angle) * 0.5);
      group.add(sac);
    }

    // Short legs
    const legGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.5, 5);
    const legMat = new THREE.MeshStandardMaterial({ color: config.color, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(Math.cos(angle) * 0.35, 0.25, Math.sin(angle) * 0.4);
      group.add(leg);
    }

    return group;
  }

  _buildArmored(config) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: config.color, roughness: 0.3, metalness: 0.7,
      emissive: new THREE.Color(config.emissive), emissiveIntensity: 0.15,
    });

    // Massive, heavy body
    const bodyGeo = new THREE.BoxGeometry(1.2, 1.5, 0.8);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.position.y = 1.2;
    group.add(body);

    // Armored plates
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x444455, metalness: 0.9, roughness: 0.2,
    });
    for (let i = 0; i < 4; i++) {
      const plateGeo = new THREE.BoxGeometry(1.3, 0.3, 0.9);
      const plate = new THREE.Mesh(plateGeo, plateMat);
      plate.position.y = 0.6 + i * 0.4;
      plate.position.z = 0.05 * (i % 2 === 0 ? 1 : -1);
      group.add(plate);
    }

    // Small head
    const headGeo = new THREE.SphereGeometry(0.25, 8, 8);
    const head = new THREE.Mesh(headGeo, mat);
    head.position.y = 2.1;
    group.add(head);

    // Thick legs
    const legGeo = new THREE.CylinderGeometry(0.15, 0.2, 0.8, 6);
    for (let side = -1; side <= 1; side += 2) {
      const leg = new THREE.Mesh(legGeo, mat);
      leg.position.set(side * 0.4, 0.4, 0);
      group.add(leg);
    }

    return group;
  }

  _buildFlyer(config) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: config.color, roughness: 0.6,
      emissive: new THREE.Color(config.emissive), emissiveIntensity: 0.2,
    });

    // Sleek body
    const bodyGeo = new THREE.ConeGeometry(0.2, 1.2, 6);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.rotation.x = Math.PI / 2;
    group.add(body);

    // Wings
    const wingMat = new THREE.MeshStandardMaterial({
      color: config.color, roughness: 0.5,
      emissive: new THREE.Color(config.emissive), emissiveIntensity: 0.1,
      side: THREE.DoubleSide,
    });
    for (let side = -1; side <= 1; side += 2) {
      const wingGeo = new THREE.PlaneGeometry(1.5, 0.4);
      const wing = new THREE.Mesh(wingGeo, wingMat);
      wing.position.set(side * 0.8, 0.1, -0.1);
      wing.rotation.z = side * 0.2;
      group.add(wing);
    }

    return group;
  }

  _buildBurrower(config) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: config.color, roughness: 0.8,
      emissive: new THREE.Color(config.emissive), emissiveIntensity: 0.15,
    });

    // Worm-like segmented body (partially above ground)
    for (let i = 0; i < 5; i++) {
      const segGeo = new THREE.SphereGeometry(0.2 - i * 0.02, 8, 8);
      const seg = new THREE.Mesh(segGeo, mat);
      seg.position.set(0, Math.sin(i * 0.8) * 0.3 + 0.3, i * 0.3);
      seg.scale.y = 0.7;
      group.add(seg);
    }

    // Mandibles
    const mandibleMat = new THREE.MeshStandardMaterial({ color: 0xccaa88, metalness: 0.5 });
    for (let side = -1; side <= 1; side += 2) {
      const mandGeo = new THREE.ConeGeometry(0.03, 0.3, 4);
      const mand = new THREE.Mesh(mandGeo, mandibleMat);
      mand.position.set(side * 0.1, 0.3, -0.15);
      mand.rotation.z = side * 0.5;
      group.add(mand);
    }

    return group;
  }

  /* ═══════════════════════════════════════
     ANIMATION — patrol movement
     ═══════════════════════════════════════ */
  update(dt, elapsed) {
    for (const c of this.creatures) {
      // Patrol movement
      if (!c.isPaused) {
        c.pathAngle += c.config.speed * dt * 0.3 * c.direction;

        const newX = c.pathCenterX + Math.cos(c.pathAngle) * c.pathRadius;
        const newZ = c.pathCenterZ + Math.sin(c.pathAngle) * c.pathRadius;

        // Keep within zone
        if (newZ > -85 || newZ < -160) {
          c.direction *= -1;
          continue;
        }

        c.group.position.x = newX;
        c.group.position.z = newZ;

        // Face movement direction
        const moveAngle = Math.atan2(
          Math.cos(c.pathAngle) * c.direction,
          -Math.sin(c.pathAngle) * c.direction
        );
        c.group.rotation.y = moveAngle;

        // Random pause behavior
        if (Math.random() < 0.001) {
          c.isPaused = true;
          c.pauseTimer = 1 + Math.random() * 3;
        }
      } else {
        c.pauseTimer -= dt;
        if (c.pauseTimer <= 0) c.isPaused = false;
      }

      // Type-specific animations
      if (c.config.type === 'infected') {
        // Shambling sway
        c.group.rotation.z = Math.sin(elapsed * 2) * 0.05;
        c.group.children[0].rotation.x = Math.sin(elapsed * 1.5) * 0.02;
      }

      if (c.config.type === 'hunter') {
        // Low crouching bob
        c.group.position.y = c.baseY + Math.abs(Math.sin(elapsed * 3)) * 0.15;
      }

      if (c.config.type === 'stalker') {
        // Flickering visibility
        const opacity = 0.2 + Math.abs(Math.sin(elapsed * 0.8 + c.pathAngle)) * 0.4;
        c.group.traverse(child => {
          if (child.isMesh && child.material.transparent) {
            child.material.opacity = opacity;
          }
        });
      }

      if (c.config.type === 'acid') {
        // Acid sac pulsing
        c.group.traverse(child => {
          if (child.isMesh && child.material.color &&
            child.material.color.getHex() === 0x44ff00) {
            child.scale.setScalar(0.9 + Math.sin(elapsed * 3 + child.position.x) * 0.2);
          }
        });
      }

      if (c.config.type === 'flyer') {
        // Soaring movement
        c.group.position.y = c.baseY + Math.sin(elapsed * 0.7) * 2;
        c.group.rotation.z = Math.sin(elapsed * 1.5) * 0.15;

        // Wing flap
        c.group.children.forEach((child, idx) => {
          if (idx > 0) { // wings
            const flapSide = idx === 1 ? 1 : -1;
            child.rotation.z = flapSide * (0.2 + Math.sin(elapsed * 6) * 0.3);
          }
        });
      }

      if (c.config.type === 'burrower') {
        // Undulating movement, occasionally submerge
        const submerge = Math.sin(elapsed * 0.5 + c.pathAngle) * 0.5;
        c.group.position.y = c.baseY + submerge - 0.3;

        c.group.children.forEach((child, idx) => {
          if (child.isMesh) {
            child.position.y = Math.sin(elapsed * 2 + idx * 0.8) * 0.3 + 0.3;
          }
        });
      }

      // Creature light pulse
      c.light.intensity = 0.3 + Math.sin(elapsed * 2 + c.pathAngle) * 0.2;
    }
  }

  /**
   * Get creature groups for info display (not clickable, just data).
   */
  getInteractables() {
    return this.creatures.map(c => c.group);
  }
}
