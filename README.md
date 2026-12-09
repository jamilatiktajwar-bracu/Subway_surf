# METRO DASH 3D — Endless Runner

An original browser-based 3-lane 3D endless runner inspired by the arcade runner genre. Built with Three.js and procedural geometry, with an original runner design and city environment.

## Play

Open **[index.html](./index.html)** in a modern browser. The game imports Three.js from jsDelivr, so an internet connection is required. You can also enable GitHub Pages to host it.

## Features

- Three.js 3D scene with perspective camera, lighting, fog and shadows
- Procedurally built city skyline, railway tracks, street lamps and buildings
- Original 3D runner character with animated running limbs, jumping and sliding poses
- 3D trains, barriers, overhead gates, rotating coin pickups and power-up pickups
- Coin magnet and shield power-ups
- Increasing speed, score/distance and persistent best score
- Synthesized sound effects using the Web Audio API
- Keyboard, swipe and mobile touch-button controls
- Responsive rendering; no model downloads or build step required

## Controls

- **Left / Right arrows** or **A / D** — change lanes
- **Up arrow**, **W** or **Space** — jump
- **Down arrow** or **S** — slide
- **P** or **Esc** — pause / resume
- **Touch** — swipe left/right/up/down or use on-screen buttons

## Run locally

From the repository folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in a modern browser.

## Publish with GitHub Pages

Open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. GitHub will publish the game at the Pages URL shown in that section.

## Credits and scope

METRO DASH uses original procedural shapes, character styling and synthesized effects; it is not an asset-for-asset copy of Subway Surfers. Three.js is loaded from jsDelivr at runtime.
