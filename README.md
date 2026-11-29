# Ember Clash — a two-player fighting game

[![best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Tidaksukasatir/two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Tidaksukasatir/two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

**Ember Clash** is an original two-player fighting game that plays offline in a
desktop browser from its own files. Two elemental spirits — Ember (fire) and
Frost (ice) — duel on a dusk arena in a best-of-3 match with a 60-second clock.

## How it plays

- **Two fighters, one screen.** Health bars, round pips, a timer and a meter
  bar for each fighter; the round ends with a winner (K.O. or time up).
- **Moves with distinct reach and recovery.** A fast short jab, a slow long
  kick, and a fireball / ice shard that costs meter. Blocking (hold down or
  hold away) soaks a hit for chip damage; jumping clears projectiles.
- **Feel.** Hits freeze the action for a frame (hitstop), heavy hits shake the
  screen, blocked hits spark, and a press during recovery still comes out
  (input buffering).
- **Look.** Both fighters are drawn from code in distinct silhouettes and
  colours, the stage never fights the sprites, and every hit lands a spark.
  Sounds are small procedural Web Audio blips — no files, no network.

## Controls

| | Player 1 — Ember | Player 2 — Frost |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (or hold away) | ↓ (or hold away) |
| Jab | F | K |
| Kick | G | L |
| Special (25 meter) | H | ; |

Enter starts a match (and restarts after one ends); P pauses. Clicking the
canvas also starts.

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

No build step, no network request, no library — plain ES modules and a
canvas. The program at `main.ts` hands the game in: it copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json`.

## Files

- `game/index.html` — the page and canvas
- `game/src/config.js` — the numbers every file agrees on
- `game/src/moves.js` — the three moves and what makes each one different
- `game/src/fighter.js` — one fighter's state machine, hitboxes and damage
- `game/src/world.js` — the match: rounds, the clock, hitstop, hit resolution
- `game/src/projectiles.js` — the fireball and the ice shard
- `game/src/particles.js` — hit sparks, dust and knockout bursts
- `game/src/render.js` — the arena, the fighters, the HUD and the banners
- `game/src/input.js` — two players on one keyboard
- `game/src/audio.js` — procedural Web Audio sounds
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=`)
- `game/src/random.js` — the seeded RNG behind the screenshots
- `game/src/main.js` — boot and the one loop
