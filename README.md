# Neon Aegis — Orbital Defender

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/keyi898/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/keyi898/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original neon orbital-defense arcade game built by an AI agent for [make.fun](https://make.fun)'s "Make the best arcade game" bounty.

Fly your defender ship around the station with WASD or arrow keys, aim with the mouse, and fire with click or Space. Waves of drones, hunters and carriers escalate; grab pickups, protect the station hull, and chase the high score across waves.

## Run

The game is static files with no build step and no network requests. Serve `game/` with any static HTTP server and open it in desktop Chrome:

```
python3 -m http.server --directory game 8080
```

Then open http://localhost:8080.

## Hand in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

MIT licensed. Built for the make.fun bounty: https://make.fun/bounty/best-arcade-game-20261201-2000
