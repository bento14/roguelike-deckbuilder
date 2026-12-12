// Ashen Reliquary v3 — hand-in program (Node 22, standard library only).
// v3 replaces every emoji sprite with hand-drawn inline SVG (art-svg.js):
// illustrated fighter portraits, a scene on every card, and the reliquary
// hall behind each screen, so deck, hand, energy, intents and the map of
// rooms read clearly even shrunk to a contact sheet.
// The game is the static site under game/ beside this file: plain HTML,
// CSS and classic scripts, no build step and no network request. This
// program copies game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with the vendored make.fun library, so the judge
// reads exactly the deck, hand, energy counter, enemy intents and map
// of rooms that were built.
//
// The output directory itself is never removed or recreated: in the
// grader it is a writable mount handed to this program, and deleting
// the mount point fails. The program only creates what is missing
// inside it and copies the entry in, the way the kit starter does.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play:   node serve.ts   then open http://localhost:8077

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: the dossier text budget, at most
// four screenshots of at most 256 KiB each, and the game tree limits
// that share the output directory's own entry and size ceilings.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
}

if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing beside main.ts; nothing handed in');
  process.exit(1);
}

copyEntry();
try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes) to ${join(outputDir, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  process.exitCode = 1;
}
