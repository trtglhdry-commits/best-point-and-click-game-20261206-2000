[![Make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/owner/trtglhdry-commits/repo/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/owner/trtglhdry-commits/repo/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Lantern Keeper's Attic

An original point and click adventure, built for the make.fun bounty
**[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)**.

Mira, a young lantern-keeper, comes home at dusk to find her grandmother's
attic dark and Biscuit the cat asleep in the cold. Light the brass lantern
again — but the wick is a burnt stub, the sea-chest is locked, and the key is
somewhere under the rug.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step.

- **Click anywhere** to walk there. Click a glowing hotspot and Mira walks
  over, then uses it — walking and using answer at once.
- **Hover a hotspot**: the cursor names the verb that answers back
  ("Lift Rug", "Unlock Chest", "Light Lantern", "Talk to Biscuit").
- **Inventory strip** (bottom right): click an item to pick it up, click a
  hotspot to use it there. Start with an Oil Flask and a box of Matches.
- **The puzzle chain**: lift the rug → brass key → unlock the sea-chest →
  fresh wick → fit the wick → strike a match → the attic glows again.
- **Biscuit remembers**: the cat's dialogue changes with everything you
  have done — he greets you differently after the key, the chest, and the
  light.
- **M** mutes the synthesized WebAudio sounds, **R** restarts.

## The game

- Painted canvas attic: round dusk window, bookshelf, string lights,
  sea-chest, and a brass lantern whose warm glow breathes once it is lit.
- Mira walks with a fixed-timestep loop (60 Hz), seeded dust motes and
  fireflies — the same seed, the same attic, every run.
- All art is drawn in code and all sound is synthesized; nothing is loaded
  from the network.

## Files

- `game/index.html` — the page; `game/main.js` — loop and input;
  `game/state.js` — puzzle chain, NPC memory, dialogue script;
  `game/scene.js` — the painted attic; `game/characters.js` — Mira and
  Biscuit; `game/hotspots.js` — hotspots and cursor verbs;
  `game/dialogue.js` — dialogue bar and win ribbon;
  `game/inventory.js` — inventory strip; `game/audio.js` — WebAudio synth.
- `main.ts` — hands the game, its screenshots and dossier in.
- `screenshots/` — four real renders of the game's own code.

## License

MIT — see `LICENSE`.
