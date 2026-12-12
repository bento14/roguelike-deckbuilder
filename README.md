# Ashen Reliquary — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bento14/roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bento14/roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Climb nine floors of a burning reliquary. Draft cards after every fight,
stack 🔥 Ember on armored knights, crack them open with 💔 Vulnerable, and
read every enemy intent before it lands — the map of the road up never
leaves the screen, even mid-combat. Elites guard relics; the Ashen Saint
waits on floor 9 and enrages at half health.

## Play

Static files, no build, no network: open `game/index.html` in a browser,
or `node serve.ts` and visit http://localhost:8077/.

- **Mouse:** click a glowing room, click cards, click a target enemy.
- **Keys:** 1–9 play cards, E ends the turn, D shows your deck, Esc closes.
- `?seed=<word>` replays the same run; `?shot=cover|map|reward|boss`
  deals a mid-run position for screenshots.

## What's inside

- 25+ cards (attacks, skills, powers; common/uncommon/rare) that combine:
  Ember burn, Vulnerable/Weak, Strength/Dexterity, retain-Block, thorns,
  lifesteal, exhaust energy tricks, execute-vs-Vulnerable finishers.
- 9 enemies, 2 elites and a boss, each with readable intent patterns
  (exact attack numbers, guard, buff, debuff, summon).
- Branching 9-floor map: fights, elites, rests (heal or upgrade), shops,
  treasure, events — then the boss.
- 8 relics, 4 potions, seeded RNG, WebAudio synth sound effects,
  floating damage numbers, combat log, incoming-attack banner.

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | stage skeleton |
| `game/src/style.css` | candlelit theme, DOM cards |
| `game/src/seeded-rng.js` | deterministic RNG |
| `game/src/cards-data.js` | cards, relics, potions |
| `game/src/enemies-data.js` | enemies, encounters, intents |
| `game/src/run-map.js` | branching 9-floor road |
| `game/src/combat-engine.js` | run state machine + combat rules |
| `game/src/render-ui.js` | top bar, map rail, board, hand, overlays |
| `game/src/audio-synth.js` | WebAudio sound effects |
| `game/src/main.js` | boot, keyboard, screenshot staging |
| `main.ts` | copies game/ + screenshots/ out, writes dossier.json |
| `serve.ts` | local static server |
