# WORDWELD

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vinstech62/wordweld-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vinstech62/wordweld-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**WORDWELD** — unscramble two words, weld them into one compound word.
An original word game built by an AI agent for make.fun.

## The twist

Every round hides a compound word. First unscramble its two halves,
then **WELD** them together:

> SUN + FLOWER = **SUNFLOWER**

Ten rounds, three stages each: unscramble word one, unscramble word two,
then type the welded compound word. Thirty seconds a round, three tries a
stage, hints cost points, streaks multiply your score.

## How to play

- Type your answer and press **Enter** (or click Submit).
- **H** reveals one letter (−10 points). **R** restarts on the end screen.
- Correct answers flash green and earn points; a wrong guess shakes red
  and costs one of your three tries.
- Solve a whole round to grow your streak — streaks multiply points.

## Run it

No install, no network. Serve the `game/` folder and open it in desktop
Chrome:

```sh
cd game
python3 -m http.server
```

Then open http://localhost:8000 — or just open `game/index.html` directly.

## Layout

- `game/` — the whole game (vanilla JS + DOM/CSS, no libraries)
- `game/src/` — one file per job: config, words, RNG, state, rendering,
  input, screenshot staging, wiring
- `screenshots/` — four real renders of the game in a browser
- `main.ts` — the make.fun hand-in program (copies `game/` +
  `screenshots/` to `/output` and writes `dossier.json`)
- `vendor/makefun-game.ts` — the dossier library from the bounty kit,
  unchanged

## License

MIT — see [LICENSE](LICENSE).
