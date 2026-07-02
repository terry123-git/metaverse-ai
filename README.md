# Cyberpunk Metaverse + Project Outbreak

🌆 An immersive, browser-based 3D virtual world with a cyberpunk/sci-fi aesthetic and a survival horror quarantine zone, built with **Vite + Three.js**.

## 🎮 Features

### Cyberpunk City
- Procedurally generated neon-lit cityscape with 80+ buildings
- Skyscrapers, domes, and antenna towers with glowing edges
- Floating holographic neon signs (Japanese + English)
- 6 interactive portals with GLSL vortex shaders
- Digital rain particles (Matrix-style)
- Post-processing: bloom, chromatic aberration, vignette, film grain
- WASD movement + orbit controls

### Project Outbreak — Quarantine Zone
- Ruined horror district beyond a barricade wall
- 20 named story locations (hospitals, labs, military checkpoints)
- 7 creature types with patrol AI: infected, hunters, stalkers, acid spitters, bio-tanks, sky predators, burrowers
- Environmental horror: toxic fog, falling ash, glowing spores, rising embers
- Survival HUD: health, stamina, infection level, ammo, compass, threat detection
- Boss area: The Nest — pulsating organic structure

### Interactive UI
- Glassmorphism info panels for buildings and creatures
- Cyberpunk HUD with FPS counter, coordinates, minimap
- Dynamic sector names that change as you explore
- Animated loading screen with glitch effects

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open **http://localhost:5173/** in your browser.

## 🎯 Controls

| Control | Action |
|---------|--------|
| **WASD** | Move through the world |
| **Mouse** | Look around (orbit) |
| **Click** | Interact with buildings/portals |
| **Scroll** | Zoom in/out |
| **Escape** | Close info panel |

## 🛠 Tech Stack

- **Vite** — Build tool & dev server
- **Three.js** — 3D rendering engine
- **GLSL** — Custom shaders (portals, sky, biohazard aura)
- **Vanilla JS** — No frameworks, pure performance
- **Google Fonts** — Orbitron, Rajdhani, Share Tech Mono

## 📁 Project Structure

```
src/
├── core/           # Engine, lighting, post-processing
├── world/          # City, portals, neon signs, outbreak zone, creatures
├── effects/        # Particles, outbreak atmosphere
├── interaction/    # Raycaster, info panel
├── ui/             # HUD, survival HUD
├── main.js         # Entry point
└── style.css       # Global styles
```

## 📜 License

MIT
