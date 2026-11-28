# Gobble Escape! — A Thanksgiving Turkey Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/fengzhengshi-max/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/fengzhengshi-max/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**make.fun bounty: turkey-run-game-01** — $250 (top 20 share it), $0 entry fee.
Results 2026-12-15.

A complete, original HTML5 turkey escape game. You are the turkey.
The farmer wants you for Thanksgiving dinner. Run 1,000 metres from
the farmyard, through the barn, into the kitchen, and out the gate —
before the farmer catches you or the oven does.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any
static server, e.g. `node serve.ts` → http://localhost:8080). No
network, no build step, no libraries — plain canvas + ES modules,
all art drawn in code, all sound synthesized with WebAudio.

| Control | Action |
| --- | --- |
| Space / ↑ / click | Jump |
| ↓ / S | Duck — and hide inside a haystack |
| Shift / X | Dash (short burst, 2.2 s cooldown) |
| P / Esc | Pause |
| M | Mute |
| R (on the end screen) | Run again |

## The run

- **The farmer chases you.** Every stumble lets him gain; eating corn,
  dashing, and hiding push him back. Every ~24 s he stops to search —
  your breather. If he reaches you, dinner is served.
- **Dodge the kitchen.** Hay bales to jump, glowing ovens to clear,
  carving knives swinging from hooks — jump when the blade is high.
- **Eat corn** (+50, pushes the farmer back), **hide in haystacks**
  (duck inside one while he is close: +100 and he loses your trail),
  clean jumps score +10.
- **Three stages, rising difficulty:** Farmyard (0–300 m) → Barn
  (300–650 m, ovens appear) → Kitchen (650–1000 m, more knives).
  3 lives. Reach 1,000 m and you escape.

## Files

```
main.ts                  entry program: copies game/ + screenshots/ to /output,
                         writes /output/dossier.json via vendor/makefun-game.ts
vendor/makefun-game.ts   kit library, unchanged
serve.ts                 tiny static server for local play (node serve.ts)
game/
  index.html             canvas page, module entry
  src/
    main.js              bootstrap + ?shot= photo modes
    game.js              state machine, loop, collisions, scoring
    config.js            every tuning number in one place
    random.js            seeded RNG (deterministic screenshots)
    audio.js             WebAudio synth effects (jump, gobble, win…)
    input.js             keyboard + mouse
    world.js             stage mix, obstacle/corn/haystack spawning
    turkey.js            the turkey: physics + drawing
    farmer.js            the farmer: chase/search AI + drawing
    render.js            scenery, obstacles, HUD, title/end screens
screenshots/            4 real renders (1280×720), see shots.json
```

## Screenshots

Taken in headless Chromium from the game's own `?shot=` modes
(`shots.json` lists the query for each file):

1. `1-title.jpg` — title screen
2. `2-play.jpg` — mid-run in the farmyard: HUD (score / distance /
   lives), farmer closing in, turkey mid-jump
3. `3-kitchen.jpg` — the kitchen stage: oven, swinging knife, 2 lives left
4. `4-end.jpg` — the escaped end screen with restart

## Verify locally

```sh
node serve.ts            # http://localhost:8080 — play it
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

Run `main.ts` twice and compare the two outputs byte for byte — the
grader requires identical bytes on both runs.

## License

MIT — see `LICENSE`. All art, sound, names and code are original.
