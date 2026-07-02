import * as THREE from 'three';

/**
 * Survival HUD — health, stamina, infection, ammo, threat level, compass.
 * Only visible when player enters the Outbreak Zone.
 */
export class SurvivalHUD {
  constructor() {
    this._createDOMElements();
    this.visible = false;

    // Simulated survival stats
    this.health = 78;
    this.stamina = 65;
    this.infection = 12;
    this.ammo = 24;

    this._zoneThreshold = -70; // Z boundary for outbreak zone
  }

  _createDOMElements() {
    // Survival HUD container
    this.container = document.createElement('div');
    this.container.id = 'survival-hud';
    this.container.className = 'survival-hud hidden';
    this.container.innerHTML = `
      <div class="survival-header">
        <span class="survival-alert-icon">☣</span>
        <span class="survival-alert-text">QUARANTINE ZONE</span>
        <span class="survival-threat" id="survival-threat">THREAT: MODERATE</span>
      </div>
      <div class="survival-bars">
        <div class="survival-bar-group">
          <div class="survival-bar-label">❤ HEALTH</div>
          <div class="survival-bar-track">
            <div class="survival-bar-fill health-fill" id="health-bar" style="width: 78%"></div>
          </div>
          <div class="survival-bar-value" id="health-value">78%</div>
        </div>
        <div class="survival-bar-group">
          <div class="survival-bar-label">⚡ STAMINA</div>
          <div class="survival-bar-track">
            <div class="survival-bar-fill stamina-fill" id="stamina-bar" style="width: 65%"></div>
          </div>
          <div class="survival-bar-value" id="stamina-value">65%</div>
        </div>
        <div class="survival-bar-group">
          <div class="survival-bar-label">☣ INFECTION</div>
          <div class="survival-bar-track infection-track">
            <div class="survival-bar-fill infection-fill" id="infection-bar" style="width: 12%"></div>
          </div>
          <div class="survival-bar-value infection-val" id="infection-value">12%</div>
        </div>
      </div>
      <div class="survival-ammo">
        <span class="ammo-icon">⊕</span>
        <span class="ammo-count" id="ammo-count">24</span>
      </div>
      <div class="survival-compass" id="survival-compass">
        <div class="compass-needle" id="compass-needle"></div>
        <div class="compass-labels">
          <span class="compass-n">N</span>
          <span class="compass-e">E</span>
          <span class="compass-s">S</span>
          <span class="compass-w">W</span>
        </div>
      </div>
    `;
    document.body.appendChild(this.container);
  }

  /**
   * Update survival HUD — show/hide based on camera Z position.
   */
  update(camera, elapsed) {
    const inZone = camera.position.z < this._zoneThreshold;

    if (inZone && !this.visible) {
      this.container.classList.remove('hidden');
      this.visible = true;
    } else if (!inZone && this.visible) {
      this.container.classList.add('hidden');
      this.visible = false;
    }

    if (!this.visible) return;

    // Simulate stat fluctuations
    this.stamina = Math.max(20, Math.min(100, this.stamina + Math.sin(elapsed * 0.5) * 0.3));
    this.infection = Math.max(0, Math.min(100, this.infection + Math.sin(elapsed * 0.2) * 0.05));

    // Update bars
    const healthBar = document.getElementById('health-bar');
    const staminaBar = document.getElementById('stamina-bar');
    const infectionBar = document.getElementById('infection-bar');
    const healthValue = document.getElementById('health-value');
    const staminaValue = document.getElementById('stamina-value');
    const infectionValue = document.getElementById('infection-value');
    const ammoCount = document.getElementById('ammo-count');

    if (healthBar) {
      healthBar.style.width = `${this.health}%`;
      healthValue.textContent = `${Math.floor(this.health)}%`;
    }
    if (staminaBar) {
      staminaBar.style.width = `${this.stamina}%`;
      staminaValue.textContent = `${Math.floor(this.stamina)}%`;
    }
    if (infectionBar) {
      infectionBar.style.width = `${this.infection}%`;
      infectionValue.textContent = `${Math.floor(this.infection)}%`;
    }
    if (ammoCount) {
      ammoCount.textContent = this.ammo;
    }

    // Threat level based on depth into zone
    const depth = Math.abs(camera.position.z) - 70;
    const threatEl = document.getElementById('survival-threat');
    if (threatEl) {
      if (depth < 20) {
        threatEl.textContent = 'THREAT: LOW';
        threatEl.style.color = '#00ff88';
      } else if (depth < 40) {
        threatEl.textContent = 'THREAT: MODERATE';
        threatEl.style.color = '#ffaa00';
      } else if (depth < 60) {
        threatEl.textContent = 'THREAT: HIGH';
        threatEl.style.color = '#ff6600';
      } else {
        threatEl.textContent = 'THREAT: EXTREME';
        threatEl.style.color = '#ff0033';
      }
    }

    // Compass rotation
    const compass = document.getElementById('compass-needle');
    if (compass) {
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const angle = Math.atan2(dir.x, dir.z) * (180 / Math.PI);
      compass.style.transform = `rotate(${-angle}deg)`;
    }
  }
}
