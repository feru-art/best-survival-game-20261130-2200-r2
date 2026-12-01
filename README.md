# Mistfen Hollow — best-survival-game-20261130-2200

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/feru-art/best-survival-game-20261130-2200-r2/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/feru-art/best-survival-game-20261130-2200-r2/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

A tiny survival game for the make.fun "Make the best survival game" bounty.
Play as Pell in a misty fen: gather wood, stone and berries by day, craft a
campfire, fence and spear before dusk, and hold the firelight against the
duskmaws at night. Cook berries to stretch your hunger, feed the fire when
rain makes it burn faster, and survive as many nights as you can.

Controls: WASD move, mouse aim, click/Space gather and fight, B craft menu,
1-3 craft, Q eat, C cook at a lit fire, F add fuel, Shift sprint.

The game is plain static files under `game/` (no build step, no network).
`main.ts` hands it in: it copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored make.fun library.
