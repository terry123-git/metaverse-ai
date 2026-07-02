import * as THREE from 'three';

/**
 * Raycaster interaction system — hover detection, click handling, crosshair feedback.
 */
export class Raycaster {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.interactables = []; // meshes to check
    this.hoveredObject = null;

    this._onClickCallback = null;
    this._originalEmissives = new Map();

    this._initEvents();
  }

  /**
   * Register meshes (groups) that can be interacted with.
   */
  setInteractables(meshes) {
    this.interactables = meshes;
  }

  /**
   * Set the callback when a valid object is clicked.
   */
  onClick(callback) {
    this._onClickCallback = callback;
  }

  _initEvents() {
    this.canvas.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    this.canvas.addEventListener('click', () => {
      if (this.hoveredObject && this._onClickCallback) {
        this._onClickCallback(this.hoveredObject);
      }
    });
  }

  /**
   * Recursively gather all Mesh children from a group.
   */
  _getAllMeshes(objects) {
    const meshes = [];
    objects.forEach((obj) => {
      obj.traverse((child) => {
        if (child.isMesh) {
          child._interactableRoot = obj; // back-reference to root group
          meshes.push(child);
        }
      });
    });
    return meshes;
  }

  /**
   * Called each frame. Performs raycasting and updates hover state.
   */
  update() {
    this.raycaster.setFromCamera(this.mouse, this.camera);

    const meshes = this._getAllMeshes(this.interactables);
    const intersects = this.raycaster.intersectObjects(meshes, false);

    const crosshair = document.getElementById('crosshair-ring');

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      const root = hit._interactableRoot || hit;

      if (root !== this.hoveredObject) {
        // Unhover previous
        this._unhover();

        // Hover new
        this.hoveredObject = root;
        this._hover(root);
        if (crosshair) crosshair.classList.add('active');
        this.canvas.style.cursor = 'pointer';
      }
    } else {
      if (this.hoveredObject) {
        this._unhover();
        this.hoveredObject = null;
        if (crosshair) crosshair.classList.remove('active');
        this.canvas.style.cursor = 'crosshair';
      }
    }
  }

  _hover(obj) {
    obj.traverse((child) => {
      if (child.isMesh && child.material) {
        const mat = child.material;
        if (mat.emissive) {
          this._originalEmissives.set(child.uuid, mat.emissiveIntensity);
          mat.emissiveIntensity = (mat.emissiveIntensity || 0) + 0.5;
        }
        if (mat.opacity !== undefined && mat.transparent) {
          mat.opacity = Math.min(mat.opacity + 0.2, 1.0);
        }
      }
    });
  }

  _unhover() {
    if (!this.hoveredObject) return;
    this.hoveredObject.traverse((child) => {
      if (child.isMesh && child.material) {
        const mat = child.material;
        if (mat.emissive && this._originalEmissives.has(child.uuid)) {
          mat.emissiveIntensity = this._originalEmissives.get(child.uuid);
        }
      }
    });
    this._originalEmissives.clear();
  }
}
