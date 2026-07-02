import * as THREE from 'three';

/**
 * Floating holographic neon signs and billboards scattered throughout the city.
 */
export class NeonSigns {
  constructor(scene) {
    this.scene = scene;
    this.signs = [];
    this._createSigns();
  }

  _createSigns() {
    const signTexts = [
      'SYNAPSE', 'NEURAL//NET', '夢幻', 'GHOST.SYS',
      'HACK THE PLANET', 'CYBER', 'ZERO_DAY', '電脳',
      'AUGMENTED', 'NEURO', 'OVERRIDE', 'DATALINK',
      'QUANTUM', '仮想現実', 'MAINFRAME', 'PROTOCOL',
    ];

    const colors = [0x00f0ff, 0xff00de, 0xa855f7, 0x00ff88, 0xffd700, 0xff6a00];

    for (let i = 0; i < 20; i++) {
      const text = signTexts[Math.floor(Math.random() * signTexts.length)];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const sign = this._createSign(text, color);

      // Position around the city
      const angle = Math.random() * Math.PI * 2;
      const radius = 8 + Math.random() * 35;
      sign.position.set(
        Math.cos(angle) * radius,
        3 + Math.random() * 12,
        Math.sin(angle) * radius
      );

      // Random rotation to face outward
      sign.rotation.y = -angle + Math.PI / 2 + (Math.random() - 0.5) * 0.5;

      this.scene.add(sign);
      this.signs.push({
        mesh: sign,
        baseY: sign.position.y,
        floatSpeed: 0.3 + Math.random() * 0.6,
        floatAmp: 0.15 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        colorShiftSpeed: 0.5 + Math.random() * 1.5,
        originalColor: new THREE.Color(color),
      });
    }
  }

  _createSign(text, color) {
    const group = new THREE.Group();

    // Create canvas texture for the sign text
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, 512, 128);

    // Border
    const colorStr = '#' + new THREE.Color(color).getHexString();
    ctx.strokeStyle = colorStr;
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 504, 120);

    // Text
    ctx.font = 'bold 48px Orbitron, monospace';
    ctx.fillStyle = colorStr;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = colorStr;
    ctx.shadowBlur = 20;
    ctx.fillText(text, 256, 64);

    // Second pass for extra glow
    ctx.shadowBlur = 40;
    ctx.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;

    // Sign plane
    const width = 3 + Math.random() * 2;
    const height = width * 0.25;
    const geo = new THREE.PlaneGeometry(width, height);
    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(geo, mat);
    group.add(plane);

    // Glow plane behind
    const glowGeo = new THREE.PlaneGeometry(width * 1.3, height * 1.8);
    const glowMat = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.z = -0.05;
    group.add(glow);

    return group;
  }

  /**
   * Animate floating motion and color shifting.
   */
  update(elapsed) {
    for (const sign of this.signs) {
      // Floating up/down
      sign.mesh.position.y =
        sign.baseY + Math.sin(elapsed * sign.floatSpeed + sign.phase) * sign.floatAmp;

      // Subtle opacity pulsing
      const mainPlane = sign.mesh.children[0];
      if (mainPlane && mainPlane.material) {
        mainPlane.material.opacity =
          0.7 + 0.3 * Math.sin(elapsed * sign.colorShiftSpeed + sign.phase);
      }
    }
  }
}
