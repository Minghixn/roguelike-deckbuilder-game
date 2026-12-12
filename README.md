# TIDEWARDEN — Lantern of the Drowned Deep

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Minghixn/roguelike-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Minghixn/roguelike-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

A complete, original roguelike deckbuilder that runs offline in a desktop browser.
The lighthouse drowned a century ago, but its light never went out. You are the
Tidewarden: carry the lantern down nine floors of singing dark, build your deck
from tide and venom, and silence **The Drowned Choir**.

## The run

- **Branching room map** — 8 floors of combat, elite, rest, shop and mystery rooms,
  every road ending at the boss. Choose your route; there is no going back up.
- **Turn-based card combat** — a hand of cards, a 3-energy lantern, draw / discard /
  exhaust piles, Ward (block), and four statuses: **Soaked** (+50% damage taken),
  **Dimmed** (−25% damage dealt), **Venom** (damage over time) and **Glow** (+damage).
- **Readable intents** — every enemy telegraphs its next move (attack numbers,
  ward, buff, debuff, venom, summon) so each turn is a plan, not a guess.
- **Deckbuilding** — draft 1 of 3 cards after every fight, buy cards and relics at
  the Drift Shop, cut weak cards, upgrade at Lantern Rests, gamble on events.
- **30+ original cards, 8 relics, 10 enemies** including two elites and a boss that
  summons choirists mid-fight. Powers, multi-hit attacks, AoE, exhaust synergies.
- **Feel** — fanned hand, floating damage numbers, hit shake, synthesized WebAudio
  splashes and chimes. No image or audio files: every character, card scene and
  icon is an SVG drawn in code.

## Controls

- Mouse: click a card to play it; if it needs a target and several enemies live,
  click the enemy next. Click piles and the Deck button to inspect them.
- Keyboard: `1`–`9` play cards from hand, `Space` / `Enter` ends the turn,
  `Esc` cancels targeting or closes the deck view.

## Run it

Serve `game/` with any static file server and open `index.html` — no build step,
no network requests. Screenshot scenes are staged with `?shot=combat|map|reward|boss`.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to
`/output` (or `MAKEFUN_OUTPUT_DIR` locally) and writes `dossier.json` via the
vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

- `game/src/data.js` — every card, enemy, relic and event
- `game/src/engine.js` — run state, map generation, combat rules, loot
- `game/src/ui.js` — screens, fanned hand, intent bubbles, room map, effects
- `game/src/art.js` — all SVG art: hero, enemies, card scenes, icons
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/main.js` — boot and deterministic screenshot staging

MIT licensed; see `LICENSE`.
