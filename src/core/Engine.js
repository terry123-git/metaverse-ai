import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * Core 3D engine — scene, camera, renderer, controls, post-processing.
 */
export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.callbacks = [];

    this._initRenderer();
    this._initScene();
    this._initCamera();
    this._initControls();
    this._initPostProcessing();
    this._initResize();
  }

  /* ── Renderer ──────────────────────────── */
  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  /* ── Scene ─────────────────────────────── */
  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050510);
    this.scene.fog = new THREE.FogExp2(0x0a0a1a, 0.012);
  }

  /* ── Camera ────────────────────────────── */
  _initCamera() {
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      500
    );
    this.camera.position.set(0, 12, 30);
  }

  /* ── Controls ──────────────────────────── */
  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 80;
    this.controls.target.set(0, 4, 0);
    this.controls.panSpeed = 0.5;
    this.controls.rotateSpeed = 0.5;
    this.controls.zoomSpeed = 0.8;

    // WASD fly-style movement
    this._keys = {};
    window.addEventListener('keydown', (e) => (this._keys[e.key.toLowerCase()] = true));
    window.addEventListener('keyup', (e) => (this._keys[e.key.toLowerCase()] = false));
  }

  /* ── Post-Processing ───────────────────── */
  _initPostProcessing() {
    const size = new THREE.Vector2(window.innerWidth, window.innerHeight);
    this.composer = new EffectComposer(this.renderer);
    this.composer.setSize(size.x, size.y);
    this.composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Render pass
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);

    // Bloom pass — neon glow
    this.bloomPass = new UnrealBloomPass(size, 1.2, 0.4, 0.2);
    this.composer.addPass(this.bloomPass);

    // Chromatic aberration
    const chromaticShader = {
      uniforms: {
        tDiffuse: { value: null },
        uIntensity: { value: 0.003 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform float uIntensity;
        varying vec2 vUv;
        void main() {
          vec2 dir = vUv - 0.5;
          float d = length(dir);
          float offset = uIntensity * d;
          float r = texture2D(tDiffuse, vUv + dir * offset).r;
          float g = texture2D(tDiffuse, vUv).g;
          float b = texture2D(tDiffuse, vUv - dir * offset).b;
          gl_FragColor = vec4(r, g, b, 1.0);
        }
      `,
    };
    this.chromaticPass = new ShaderPass(chromaticShader);
    this.composer.addPass(this.chromaticPass);

    // Vignette + Film grain
    const vignetteShader = {
      uniforms: {
        tDiffuse: { value: null },
        uTime: { value: 0 },
        uVignetteIntensity: { value: 0.4 },
        uGrainIntensity: { value: 0.06 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform float uTime;
        uniform float uVignetteIntensity;
        uniform float uGrainIntensity;
        varying vec2 vUv;

        float random(vec2 co) {
          return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
        }

        void main() {
          vec4 color = texture2D(tDiffuse, vUv);
          // Vignette
          float d = length(vUv - 0.5);
          color.rgb *= 1.0 - d * uVignetteIntensity * 2.0;
          // Film grain
          float grain = random(vUv + fract(uTime)) * uGrainIntensity;
          color.rgb += grain - uGrainIntensity * 0.5;
          gl_FragColor = color;
        }
      `,
    };
    this.vignettePass = new ShaderPass(vignetteShader);
    this.composer.addPass(this.vignettePass);
  }

  /* ── Resize ────────────────────────────── */
  _initResize() {
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer.setSize(w, h);
    });
  }

  /* ── WASD movement update ──────────────── */
  _updateMovement(dt) {
    const speed = 15 * dt;
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0));

    if (this._keys['w']) {
      this.controls.target.addScaledVector(forward, speed);
      this.camera.position.addScaledVector(forward, speed);
    }
    if (this._keys['s']) {
      this.controls.target.addScaledVector(forward, -speed);
      this.camera.position.addScaledVector(forward, -speed);
    }
    if (this._keys['a']) {
      this.controls.target.addScaledVector(right, -speed);
      this.camera.position.addScaledVector(right, -speed);
    }
    if (this._keys['d']) {
      this.controls.target.addScaledVector(right, speed);
      this.camera.position.addScaledVector(right, speed);
    }
  }

  /* ── Register a callback for the loop ──── */
  onUpdate(fn) {
    this.callbacks.push(fn);
  }

  /* ── Main animation loop ───────────────── */
  start() {
    const animate = () => {
      requestAnimationFrame(animate);
      const dt = this.clock.getDelta();
      const elapsed = this.clock.getElapsedTime();

      this._updateMovement(dt);
      this.controls.update();

      // Update post-processing time uniform
      this.vignettePass.uniforms.uTime.value = elapsed;

      // Run registered callbacks
      for (const cb of this.callbacks) cb(dt, elapsed);

      this.composer.render();
    };
    animate();
  }
}
