# Tidebound — Moonlit Fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/toodee06/tidebound-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/toodee06/tidebound-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A night-fishing game on a lantern-lit dock over a bioluminescent bay.
Everything — sky, moon, water, dock, angler and all fourteen fish — is
drawn in code on a canvas; every sound is synthesized with WebAudio.
No images, no libraries, no network requests: `game/index.html` just plays.

## How to play

You get **12 casts a night**. Sell the creel at dawn, upgrade your tackle,
and come back the next night a little luckier.

1. **Cast** — hold `SPACE` or the mouse to charge the power meter, release
   to cast. Landing the bobber inside a **glowing ring** is a perfect cast:
   the fish that answers is rolled luckier. Deeper water holds rarer fish.
2. **Wait** — a shadow glides in under the bobber and nibbles. Striking
   early usually spooks it. When the bobber plunges and the **!** appears,
   press `SPACE` / click to hook.
3. **Reel** — hold to reel, release to bleed tension. Keep the needle in
   the green **SAFE** zone: it drains the fish's stamina. In the red the
   line is about to snap; too slack during a **SURGE** and the hook slips.
   Fish leap, turn and surge — read them, don't mash.
4. **Count it** — every catch lands on a card (species, weight, length,
   value) and into the creel. At dawn the creel sells automatically.

### Controls

| Input | Action |
|---|---|
| `SPACE` / mouse hold & release | charge cast, hook, reel |
| `1` `2` `3` | fishing spot: Lantern Dock · Kelp Shallows · Deep Glow Trench |
| `L` | catch log & tackle shop (buy with click or `1`–`4`) |
| `M` | sound on/off |
| `Enter` | start / next night |

Spots matter: the shallows bite fast with small bright fish, the dock is
balanced, and the trench is slow and deep — where the Obsidian Catfish,
the Crystal Angler and **Lunaris, the Moonwhale Calf** sleep.

## Features

- 14 original species across 5 rarity tiers, each with its own silhouette,
  markings, glow, weight/length rolls and trophy sizes
- Cast-power meter with glow-ring landing zones, bobber physics, ripples
  and splash particles
- Bite timing with an approaching shadow, nibbles and a reaction window
- A tension fight: safe zone, surges with telegraphs, stamina, line snap
  and hook slip, leaping fish
- Catch log collection (counts, best weights, undiscovered silhouettes)
  and a 4-line tackle shop — rod, line, glow lure, lantern, 5 levels each
- Night progression: coins, score, dawn summary of what the night was worth
- Deterministic nights via `?seed=`; screenshot staging via
  `?shot=cover|reel|catch|log`
- Synthesized sound effects with a mute toggle

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or serve `game/` with any static file server. `node main.ts` writes the
make.fun dossier to `/output` (`MAKEFUN_OUTPUT_DIR` overrides locally).
`node tools/simulate.mjs` sanity-checks the catch tables headlessly.

## Layout

- `game/src/main.js` — game loop and state machine
- `game/src/render.js` — the whole scene and fish art, drawn in code
- `game/src/ui.js` — HUD, meters, catch card, log, shop, dawn summary
- `game/src/fish.js` — species, shop and the catch roller (pure, testable)
- `game/src/input.js`, `audio.js`, `rng.js`, `config.js`, `shots.js`

MIT licensed.
