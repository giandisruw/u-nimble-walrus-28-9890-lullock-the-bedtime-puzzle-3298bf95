[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/giandisruw/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/giandisruw/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

One slow rotating puzzle for desktop Chrome. No install, no network, no
score, no timer, no fail state. Drag the ring to turn it, tap two moons to
swap them, and settle every phase in order from new moon to full. As the
moons settle, the night dims and the sound quiets. When every moon is home,
a short breathing cue closes the session: breathe in, hold, breathe out,
three slow breaths, then sleep well.

## How to open it

Serve `game/` with any static server and open `index.html`:

```
cd game && python3 -m http.server 8080
```

then open http://localhost:8080 (or open `game/index.html` from any static
server of your own). Keyboard works too: left and right arrows turn the
ring one gentle step. The `♪` button turns the sound off.

## How it is built

Plain static files, no library, no build step. The canvas is drawn by
`game/src/render.js`; the puzzle lives in `game/src/dial.js`; the sound is
synthesised in the browser by `game/src/audio.js`; the closing breath is
`game/src/breath.js`; hands are `game/src/input.js`; `game/src/shots.js`
poses the app for its screenshots (`?shot=start`, `?shot=play`,
`?shot=end`, with an optional `?seed=`).

## Handing it in

`main.ts` (Node 22+) copies `game/` and `screenshots/` to `/output` and
writes `dossier.json` with the vendored make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

License: MIT (see LICENSE).
