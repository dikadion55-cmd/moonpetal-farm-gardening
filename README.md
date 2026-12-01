# 🌙 Moonpetal Farm

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dikadion55-cmd/moonpetal-farm-gardening/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dikadion55-cmd/moonpetal-farm-gardening/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A 2D night-garden game for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).
Tend moonlit beds under a full moon: plant night-blooming crops, water them
with your can, and harvest glowing produce before the season turns.

## How to play

Serve the `game/` folder with any static server (or `node serve.ts` if present)
and open `game/index.html` in desktop Chrome — no network requests, no build step.

- **Click a bed** to plant the selected seed, water a planted crop, or pick a
  glowing READY crop — the tool in hand decides.
- **Keys 1–5** pick a seed (Moonpetal, Nightmint, Starberry, Lunabean,
  Glowpumpkin). **C** takes the watering can, **X** the harvest basket,
  **B** buys the selected seed, **Space** ends the day.
- **I** opens the seed & harvest inventory, **K** the season calendar.
- Only a **watered** crop grows overnight, and a crop in its **favoured
  season grows twice as fast** — so what you plant depends on the season:
  Sprout loves Nightmint, Bloom loves Moonpetal, Ember loves Starberry and
  Glowpumpkin, Frost loves Lunabean.
- Sell the harvest from the top bar to buy more seeds. Slow crops pay more:
  a Glowpumpkin takes five watered nights but sells for 80 coins.

## Layout

- `game/index.html` — the page, one canvas, no external loads.
- `game/src/crops.js` — the five crops: cost, grow time, favoured season.
- `game/src/seasons.js` — the four seasons and the moon-phase calendar.
- `game/src/garden.js` — the bed grid: plant, water, harvest, end of day.
- `game/src/render.js` — all drawing: sky, moon, fireflies, beds, HUD, panels.
- `game/src/input.js` — mouse and keyboard play.
- `game/src/audio.js` — small synthesized chimes (WebAudio, no files).
- `game/src/shots.js` — staged moments for the entry screenshots (`?shot=`).
- `game/src/main.js` — game state and the main loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`.

Original art, names and code — no assets copied from any other game.
