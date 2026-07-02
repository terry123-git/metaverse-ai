/**
 * Info Panel — shows building/portal/outbreak details in a glassmorphism overlay.
 */
export class InfoPanel {
  constructor() {
    this.panel = document.getElementById('info-panel');
    this.title = document.getElementById('info-title');
    this.subtitle = document.getElementById('info-subtitle');
    this.description = document.getElementById('info-description');
    this.icon = document.getElementById('info-icon');
    this.height = document.getElementById('info-height');
    this.power = document.getElementById('info-power');
    this.status = document.getElementById('info-status');
    this.closeBtn = document.getElementById('info-close');

    // Labels for dynamic stat names
    this.statLabels = document.querySelectorAll('.info-stat-label');

    this.closeBtn.addEventListener('click', () => this.hide());

    // Close on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.hide();
    });
  }

  /**
   * Show the info panel with data from any interactable type.
   */
  show(data) {
    // Reset stat labels to defaults
    this._setStatLabels('HEIGHT', 'POWER', 'STATUS');

    // Reset panel border color
    this.panel.style.borderColor = 'rgba(0, 240, 255, 0.3)';

    if (data.type === 'building') {
      this.icon.textContent = '⬡';
      this.title.textContent = data.name;
      this.subtitle.textContent = `SECTOR 7 // BLOCK ${String.fromCharCode(65 + Math.floor(Math.random() * 8))}`;
      this.description.textContent = data.description;
      this.height.textContent = data.height;
      this.power.textContent = data.power;
      this.status.textContent = data.status;
      this.status.style.color = data.status === 'ONLINE' ? '#00ff88' : '#ff4444';

    } else if (data.type === 'portal') {
      this.icon.textContent = '◎';
      this.title.textContent = data.name;
      this.subtitle.textContent = data.name === 'OUTBREAK GATE'
        ? '⚠ QUARANTINE ZONE ACCESS'
        : 'INTERDIMENSIONAL GATEWAY';
      this.description.textContent = data.name === 'OUTBREAK GATE'
        ? 'WARNING: This portal leads to the quarantined outbreak zone. Biological hazards detected. Proceed with extreme caution.'
        : 'A swirling vortex of energy connecting distant sectors of the metaverse. Step through to teleport.';
      this.height.textContent = 'N/A';
      this.power.textContent = '∞ MW';
      this.status.textContent = 'ACTIVE';
      this.status.style.color = data.name === 'OUTBREAK GATE' ? '#ff4444' : '#00ff88';

      if (data.name === 'OUTBREAK GATE') {
        this.panel.style.borderColor = 'rgba(255, 0, 51, 0.4)';
      }

    } else if (data.type === 'outbreak_building') {
      this.icon.textContent = '☣';
      this.title.textContent = data.name;
      this.subtitle.textContent = 'QUARANTINE ZONE // COMPROMISED';
      this.description.textContent = data.description;
      this._setStatLabels('HEIGHT', 'THREAT', 'FACTION');
      this.height.textContent = data.height;
      this.power.textContent = data.threat;
      this.power.style.color = this._threatColor(data.threat);
      this.status.textContent = data.faction;
      this.status.style.color = '#ffaa00';

      this.panel.style.borderColor = 'rgba(255, 68, 0, 0.4)';

    } else if (data.type === 'creature') {
      this.icon.textContent = '💀';
      this.title.textContent = data.name;
      this.subtitle.textContent = 'HOSTILE ORGANISM DETECTED';
      this.description.textContent = 'A biological threat roaming the quarantine zone. Maintain safe distance or engage with appropriate weaponry.';
      this._setStatLabels('CLASS', 'DANGER', 'STATUS');
      this.height.textContent = data.creatureType.toUpperCase();
      this.power.textContent = 'LETHAL';
      this.power.style.color = '#ff0033';
      this.status.textContent = 'HOSTILE';
      this.status.style.color = '#ff0033';

      this.panel.style.borderColor = 'rgba(255, 0, 0, 0.5)';
    }

    this.panel.classList.remove('hidden');
  }

  hide() {
    this.panel.classList.add('hidden');
  }

  get isVisible() {
    return !this.panel.classList.contains('hidden');
  }

  _setStatLabels(label1, label2, label3) {
    if (this.statLabels.length >= 3) {
      this.statLabels[0].textContent = label1;
      this.statLabels[1].textContent = label2;
      this.statLabels[2].textContent = label3;
    }
  }

  _threatColor(threat) {
    const colors = {
      'LOW': '#00ff88',
      'MODERATE': '#ffaa00',
      'HIGH': '#ff6600',
      'CRITICAL': '#ff3300',
      'EXTREME': '#ff0033',
    };
    return colors[threat] || '#ffaa00';
  }
}
