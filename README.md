# The Clockmaker's Attic v4

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Tokrus86/the-clockmakers-attic-v4/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Tokrus86/the-clockmakers-attic-v4/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure in one room, on the last night of
the year. The Grand Clock keeps time for all of Tockbury — every shop clock, the
church bell, the morning market bell. At midnight it stopped. If Pip cannot wake
it before dawn, the town wakes to a day with no time: no market, no trains, no
New Year. Find the key, read the note, wake the small clocks in their order,
move the cat, open the brass chest — and wind the Grand Clock before first light.

v4 polishes the attic into dusk: a purple starry sky with a crescent moon through
the round window, a warm glowing lantern, teal clock faces, varied wood tones
with gradients and shading. The 8-step puzzle chain is unchanged and verified
playable to the win screen in 32 real clicks.

## Play

Open `game/index.html` in a desktop browser (or serve the `game/` folder with
any static server). Click a hotspot — Pip walks over and tries it. Click an
inventory item to hold it, then click where it belongs. Tab cycles hotspots,
Enter uses one, 1–5 pick inventory items, R restarts, M mutes.

- Painted attic scene with Pip and Bramble the cat
- Eight real puzzle steps: key, drawer and note, oil, three small clocks in
  order, fish treats, combination chest, pendulum bob, winding the Grand Clock
- Wrong uses answer with hints, never silence
- Synthesized WebAudio sound: chimes, ticks, clunks, a purr
- A full playthrough takes three to five minutes

## Build

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of the game's own code; see
`shots.json` for how each one was made.
