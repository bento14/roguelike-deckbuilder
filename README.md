# Ashen Reliquary — a roguelike deckbuilder

[![Make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bento14/roguelike-deckbuilder/rank.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/bento14/roguelike-deckbuilder/reward.svg)](https://make.fun/competitions/best-roguelike-deckbuilder-game-20261212-1600)

Build the deck, read the intents, climb 9 floors, kill the Ashen Saint.
A complete roguelike deckbuilder in plain HTML/CSS/ES modules — no build
step, no network, no external assets; every sound is synthesized.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

## How it plays

- **The road:** a branching map of 9 floors — fights ⚔️, elites 💀 (relic
  rewards), rests 🔥 (heal or upgrade a card), shops 🛒, treasure 🎁 and
  strange events ❓ — always visible in the left rail, even mid-combat,
  and every route ends at the Ashen Saint 👼. Death ends the run.
- **Combat:** 3 ⚡ energy a turn, a hand of 5, draw/discard/exhaust piles.
  Enemies show their **intent** a turn ahead (exact attack numbers,
  guard, buff, debuff, summon), so Block, burst and stall are real plans.
- **The deck:** 27 cards across starter/common/uncommon/rare — attacks,
  skills and powers that combo through **Ember** (burns every turn),
  **Vulnerable** (+50% taken), **Weak**, Strength/Dexterity, retained
  Block, thorns, draw and energy engines. Win fights to draft 1 of 3;
  skip to stay lean. Upgrade cards at shrines.
- **Relics & potions:** 8 relics bend the rules (extra energy, starting
  Block/Ember/Strength, gold, draw), 4 potions bail you out mid-fight.
- **Controls:** mouse, or keys 1–9 to play cards, E to end turn, D for
  the deck view, Esc to cancel targeting. Seeded runs (`?seed=...`).

## Layout

- `game/index.html` + `game/src/` — the game, one job per file:
  `cards-data.js`, `enemies-data.js`, `run-map.js`, `combat-engine.js`,
  `render-ui.js`, `audio-synth.js`, `seeded-rng.js`, `main.js`, `style.css`.
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game (cover combat, road, reward, boss).

MIT licensed. Built for the Make.fun best roguelike deckbuilder game bounty.
