# METRO DASH 3D — Endless Runner

An original browser-based 3-lane 3D endless runner inspired by the arcade runner genre. Built with Three.js and procedural geometry, with an original runner design and city environment.

## Play

Open **[index.html](./index.html)** in a modern browser. The game imports Three.js from jsDelivr, so an internet connection is required. You can also enable GitHub Pages to host it.

## Features

- Three.js 3D scene with perspective camera, lighting, fog and shadows
- Procedurally built city skyline, railway tracks, street lamps and buildings
- Original 3D runner character with animated running limbs, jumping and sliding poses
- 3D trains, barriers, overhead gates, rotating coin pickups and power-up pickups
- Four power-ups: coin magnet, shield, jetpack flight and hoverboard protection
- Three runner styles, with the Skater and Pilot unlocked using career coins
- Three selectable environments: Dhaka Metro, Neon City and Night Express
- Persistent local top-five leaderboard and five milestone achievements
- Persistent save data for world selection, run records, achievements, coins, upgrades and character unlocks
- Four upgrade tracks (magnet, shield, jetpack and hoverboard), each with three levels bought using career coins
- Rotating daily missions for collected coins, distance or completed runs, with a persistent 150-coin reward
- New crate and overhead signal obstacles that require jumping or sliding
- A 20-coin run mission with a bonus reward
- Coin combo multiplier, persistent career coin bank and best-distance record
- Dynamic day-to-night lighting cycle and an in-game sound toggle
- Synthesized looping background melody plus jump, pickup and crash sound effects
- Increasing speed, score/distance and persistent best score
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


## Global leaderboard API

A PostgreSQL-backed API is included in `server.js`. To enable shared scores across players:

1. Create a PostgreSQL database with persistent storage.
2. Deploy this repository's Node service with build command `npm install` and start command `npm start`.
3. Set `DATABASE_URL` to the database's private connection string and optionally set `ALLOWED_ORIGIN` to your game website origin.
4. Open the game menu, enter a player name and the deployed API base URL (for example, `https://your-api.example.com`), then choose **CONNECT GLOBAL LEADERBOARD**.

The API creates its leaderboard table automatically and exposes `GET /api/leaderboard`, `POST /api/leaderboard`, and `GET /health`. The client keeps a local leaderboard when no API URL is configured. Use a persistent production database for a lasting global leaderboard; ephemeral/free trial databases may expire or lose data.
