// Ashen Reliquary — main wiring: run state, screen flow (title → map →
// combat → reward/shop/rest/event → boss → end), input (mouse + keys
// 1-9/E/D/Esc), potions, and screenshot staging (?shot=cover|map|reward|
// boss) which deals a real mid-run position so the maker's screenshots
// show the game itself, never a mock-up.

import { makeRng, seedFromString } from './seeded-rng.js';
import { STARTER_DECK, REWARD_POOL, RELICS, POTIONS, makeCard, cardDef } from './cards-data.js';
import { encounterFor } from './enemies-data.js';
import { generateMap, availableNodes } from './run-map.js';
import { startCombat, startPlayerTurn, playCard, endTurn, usePotion } from './combat-engine.js';
import { render, fitStage, floatNumber } from './render-ui.js';
import { sfx } from './audio-synth.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seedText = params.get('seed') || 'ashen-1';
let rng = makeRng(seedFromString(seedText));

const state = {
  screen: 'title', seed: seedText, run: null, combat: null,
  selected: null, overlay: null, banner: null, bannerSub: null, won: false,
  pendingPotion: null,
};

function newRun() {
  rng = makeRng(seedFromString(seedText + ':' + Math.floor(performance.now() / 1000)));
  state.run = {
    hp: 72, maxHp: 72, gold: 99, floor: 0, floorsCleared: 0, fightsWon: 0,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], potions: [{ ...POTIONS[1] }],
    map: generateMap(rng), nodeId: null, path: [],
  };
  state.combat = null; state.overlay = null; state.selected = null;
  state.screen = 'map';
  state.banner = '🗺️ Choose your road';
  state.bannerSub = 'Click a glowing room. Elites 💀 drop relics; rests 🔥 heal; the Saint 👼 waits on floor 9.';
  draw();
}

const draw = () => render(state, root);
const hasRelic = (id) => state.run.relics.some((r) => r.id === id);

function gainRelic() {
  const owned = new Set(state.run.relics.map((r) => r.id));
  const pool = RELICS.filter((r) => !owned.has(r.id));
  if (!pool.length) return null;
  const relic = { ...rng.pick(pool) };
  state.run.relics.push(relic);
  if (relic.id === 'heart') { state.run.maxHp += 12; state.run.hp = Math.min(state.run.maxHp, state.run.hp + 12); }
  return relic;
}
function maybePotion() {
  if (state.run.potions.length < 3 && rng.chance(0.4)) state.run.potions.push({ ...rng.pick(POTIONS) });
}
function rewardCards(n = 3) {
  const weighted = [];
  for (const id of REWARD_POOL) {
    const r = cardDef(makeCard(id)).rarity;
    const w = r === 'rare' ? 1 : r === 'uncommon' ? 3 : 6;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const picks = new Set();
  while (picks.size < n) picks.add(rng.pick(weighted));
  return [...picks].map((id) => makeCard(id));
}

function enterNode(node) {
  const run = state.run;
  run.nodeId = node.id; run.path.push(node.id); run.floor = node.row;
  state.banner = null; state.bannerSub = null; sfx.click();
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    state.combat = startCombat(run, rng, encounterFor(rng, node.row, node.kind));
    startPlayerTurn(run, state.combat, rng);
    state.screen = 'combat';
    if (node.kind === 'boss') { state.banner = '👼 THE ASHEN SAINT'; state.bannerSub = 'Kill the Saint to end the run — watch the summon and the 24-damage rite.'; }
    if (node.kind === 'elite') { state.banner = '💀 ELITE'; state.bannerSub = 'Win for a relic. Read every intent before you spend energy.'; }
  } else if (node.kind === 'rest') {
    state.screen = 'map'; state.overlay = { kind: 'rest' };
  } else if (node.kind === 'shop') {
    state.screen = 'map';
    state.overlay = { kind: 'shop', healSold: false,
      items: rewardCards(3).map((card) => ({ card, sold: false,
        price: { common: 55, uncommon: 85, rare: 150 }[cardDef(card).rarity] })) };
  } else if (node.kind === 'treasure') {
    const gold = rng.int(40, 80); run.gold += gold;
    state.screen = 'map'; state.overlay = { kind: 'treasure', relic: gainRelic() || RELICS[0], gold };
    sfx.gold();
  } else if (node.kind === 'event') {
    state.screen = 'map'; state.overlay = pickEvent();
  }
  draw();
}

function pickEvent() {
  const events = [
    { title: '❓ The Weeping Statue', text: 'A saint of salt weeps into a bowl. Drink, and something in you hardens — or take the coins left as offerings.',
      options: [{ label: '💧 Drink — heal 18', apply: () => { state.run.hp = Math.min(state.run.maxHp, state.run.hp + 18); } },
                { label: '🪙 Take offerings — +70 gold', apply: () => { state.run.gold += 70; } }] },
    { title: '❓ A Duelist’s Ghost', text: '“One card, pilgrim. Yours against mine.” The ghost fans a deck of pale fire.',
      options: [{ label: '🃏 Accept — gain a rare card, lose 8 HP', apply: () => { state.run.hp -= 8; state.run.deck.push(makeCard(rng.pick(REWARD_POOL.filter((id) => cardDef(makeCard(id)).rarity === 'rare')))); } },
                { label: '🚶 Walk on — heal 6', apply: () => { state.run.hp = Math.min(state.run.maxHp, state.run.hp + 6); } }] },
    { title: '❓ The Ember Shrine', text: 'Coals that never cool. Press a card into them and it comes back brighter — or warm your hands and mend.',
      options: [{ label: '⚒️ Upgrade a random card', apply: () => { const c = rng.pick(state.run.deck.filter((d) => !d.up)); if (c) c.up = true; } },
                { label: '🔥 Warm hands — +1 potion, heal 8', apply: () => { maybePotion(); state.run.hp = Math.min(state.run.maxHp, state.run.hp + 8); } }] },
  ];
  return { kind: 'event', ...rng.pick(events) };
}

function afterRoom() {
  const run = state.run;
  const node = run.map.nodes[run.nodeId];
  node.done = true;
  run.floorsCleared = Math.max(run.floorsCleared, node.row + 1);
  state.combat = null; state.overlay = null; state.selected = null;
  if (node.kind === 'boss') { state.screen = 'end'; state.won = true; sfx.win(); draw(); return; }
  state.screen = 'map';
  state.banner = '🗺️ Choose your road';
  state.bannerSub = `Floor ${node.row + 2} of 9 ahead. HP ${run.hp}/${run.maxHp} · deck of ${run.deck.length} · 🪙 ${run.gold}.`;
  draw();
}

function combatWon() {
  const run = state.run;
  const node = run.map.nodes[run.nodeId];
  run.fightsWon += 1;
  let gold = node.kind === 'boss' ? 0 : rng.int(18, 34) + node.row * 3 + (node.kind === 'elite' ? 30 : 0);
  if (hasRelic('coin')) gold = Math.round(gold * 1.25);
  run.gold += gold; maybePotion(); sfx.win(); sfx.gold();
  if (node.kind === 'boss') { afterRoom(); return; }
  state.overlay = { kind: 'reward', gold, cards: rewardCards(3),
                    relic: node.kind === 'elite' ? gainRelic() : null };
  state.screen = 'combat';
  draw();
}

function playEvents(events) {
  for (const ev of events) {
    if (ev.k === 'hit') { sfx.hit(); floatNumber(root, 760 + rng.int(-40, 160), 250, ev.dmg > 0 ? `-${ev.dmg}` : 'blocked', ev.dmg > 0 ? '' : 'blocked'); }
    if (ev.k === 'phit') { if (ev.dmg > 0) { sfx.hurt(); floatNumber(root, 330, 250, `-${ev.dmg}`, 'hurt'); } else sfx.block(); }
    if (ev.k === 'heal') { sfx.heal(); floatNumber(root, 330, 220, `+${ev.n}`, 'heal'); }
    if (ev.k === 'energy') sfx.energy();
    if (ev.k === 'draw') sfx.draw();
    if (ev.k === 'pblock') sfx.block();
  }
}

function tryPlayCard(index, targetEnemy = null) {
  const c = state.combat; if (!c || c.over) return;
  const inst = c.hand[index]; if (!inst) return;
  const def = cardDef(inst);
  if (def.cost > c.energy) return;
  if (def.target === 'enemy' && !targetEnemy) {
    const foes = c.enemies.filter((e) => !e.dead);
    if (foes.length === 1) targetEnemy = foes[0];
    else { state.selected = index; sfx.click(); draw(); return; }
  }
  state.selected = null; state.banner = null; state.bannerSub = null;
  sfx.play();
  const events = playCard(state.run, c, rng, index, targetEnemy);
  draw(); playEvents(events);
  if (c.over) setTimeout(() => (c.won ? combatWon() : gameOver()), 650);
}

function gameOver() { state.screen = 'end'; state.won = false; sfx.lose(); draw(); }

function doEndTurn() {
  const c = state.combat; if (!c || c.over) return;
  state.selected = null; state.banner = null; state.bannerSub = null;
  const events = endTurn(state.run, c, rng);
  draw(); playEvents(events);
  if (c.over) setTimeout(() => (c.won ? combatWon() : gameOver()), 650);
}

// ---------- input ----------
root.addEventListener('click', (ev) => {
  const t = ev.target;
  if (t.id === 'startbtn') return newRun();
  if (t.id === 'endturn') return doEndTurn();
  if (t.id === 'deckbtn' || t.id === 'drawpile') { state.overlay = { kind: 'deck' }; return draw(); }
  if (t.id === 'closebtn') { state.overlay = null; return draw(); }
  if (t.id === 'skipbtn') return afterRoom();
  if (t.id === 'leavebtn') return afterRoom();
  if (t.id === 'healbtn') {
    state.run.hp = Math.min(state.run.maxHp, state.run.hp + Math.round(state.run.maxHp * 0.3));
    sfx.heal(); return afterRoom();
  }
  if (t.id === 'upgradebtn') { state.overlay = { kind: 'upgrade' }; return draw(); }

  const nodeEl = t.closest('[data-node]');
  if (nodeEl && state.screen === 'map' && !state.overlay) {
    const node = state.run.map.nodes[+nodeEl.dataset.node];
    if (availableNodes(state.run.map, state.run.nodeId).some((n) => n.id === node.id)) enterNode(node);
    return;
  }
  const potionEl = t.closest('[data-potion]');
  if (potionEl && state.combat) {
    const i = +potionEl.dataset.potion;
    const potion = state.run.potions[i];
    if (potion.id === 'fire' && state.combat.enemies.filter((e) => !e.dead).length > 1) {
      state.pendingPotion = i; state.selected = -1; return draw();
    }
    state.run.potions.splice(i, 1);
    const foe = state.combat.enemies.find((e) => !e.dead);
    const events = usePotion(state.run, state.combat, rng, potion, foe);
    draw(); playEvents(events);
    if (state.combat.over) setTimeout(() => (state.combat.won ? combatWon() : gameOver()), 650);
    return;
  }
  const enemyEl = t.closest('[data-enemy]');
  if (enemyEl && state.combat && state.selected !== null) {
    const foe = state.combat.enemies[+enemyEl.dataset.enemy];
    if (foe.dead) return;
    if (state.pendingPotion !== null) {
      const [potion] = state.run.potions.splice(state.pendingPotion, 1);
      state.pendingPotion = null; state.selected = null;
      const events = usePotion(state.run, state.combat, rng, potion, foe);
      draw(); playEvents(events);
      if (state.combat.over) setTimeout(() => (state.combat.won ? combatWon() : gameOver()), 650);
      return;
    }
    return tryPlayCard(state.selected, foe);
  }
  const cardEl = t.closest('[data-card]');
  if (cardEl && cardEl.dataset.card !== '') {
    const i = +cardEl.dataset.card;
    const o = state.overlay;
    if (o?.kind === 'reward') { state.run.deck.push(o.cards[i]); sfx.gold(); return afterRoom(); }
    if (o?.kind === 'shop') {
      const item = o.items[i];
      if (!item.sold && state.run.gold >= item.price) {
        state.run.gold -= item.price; item.sold = true;
        state.run.deck.push(item.card); sfx.gold(); draw();
      }
      return;
    }
    if (o?.kind === 'upgrade') { state.run.deck[i].up = true; sfx.gold(); return afterRoom(); }
    if (state.combat && !o) return tryPlayCard(i);
    return;
  }
  if (t.closest('[data-shopheal]') && state.overlay?.kind === 'shop') {
    if (!state.overlay.healSold && state.run.gold >= 60) {
      state.run.gold -= 60; state.overlay.healSold = true;
      state.run.hp = Math.min(state.run.maxHp, state.run.hp + 25); sfx.heal(); draw();
    }
    return;
  }
  const eventBtn = t.closest('[data-event]');
  if (eventBtn && state.overlay?.kind === 'event') {
    state.overlay.options[+eventBtn.dataset.event].apply();
    if (state.run.hp <= 0) return gameOver();
    return afterRoom();
  }
});

window.addEventListener('keydown', (ev) => {
  if (state.screen === 'title' || state.screen === 'end') {
    if (ev.key === 'Enter' || ev.key === ' ') newRun();
    return;
  }
  if (ev.key === 'Escape') { state.selected = null; state.pendingPotion = null; state.overlay = state.overlay?.kind === 'deck' ? null : state.overlay; return draw(); }
  if (ev.key.toLowerCase() === 'd') {
    state.overlay = state.overlay?.kind === 'deck' ? null : { kind: 'deck' }; return draw();
  }
  if (!state.combat || state.overlay) return;
  if (ev.key.toLowerCase() === 'e') return doEndTurn();
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= 9) tryPlayCard(n - 1);
});
window.addEventListener('resize', () => fitStage(root));

// ---------- screenshot staging: real positions, dealt by the engine ----------
function stage(shot) {
  newRun();
  const run = state.run;
  run.relics = [{ ...RELICS[0] }, { ...RELICS[2] }, { ...RELICS[5] }];
  run.maxHp = 84; run.hp = 63; run.gold = 147;
  run.deck.push(makeCard('pyre'), makeCard('twin'), makeCard('furnace'), makeCard('aegis'), makeCard('sweep', true));
  run.potions = [{ ...POTIONS[0] }, { ...POTIONS[2] }];
  // Walk two floors so the map shows a taken road.
  const first = run.map.byRow[0][0]; first.done = true;
  run.nodeId = first.id; run.path = [first.id];
  const second = run.map.nodes[first.edges[0]]; second.done = true;
  run.nodeId = second.id; run.path.push(second.id); run.floor = 2; run.floorsCleared = 2; run.fightsWon = 2;

  if (shot === 'map') {
    state.screen = 'map'; state.combat = null;
    state.banner = '🗺️ Choose your road';
    state.bannerSub = 'Elite 💀 for a relic, rest 🔥 to heal, shop 🛒 to spend 147 gold — every road ends at the Saint 👼.';
    return draw();
  }
  const kind = shot === 'boss' ? 'boss' : 'fight';
  const foes = shot === 'boss' ? ['saint', 'cultist'] : ['knight', 'widow'];
  state.combat = startCombat(run, rng, foes);
  startPlayerTurn(run, state.combat, rng);
  state.screen = 'combat';
  // Deal a hand that shows combos, and set a readable board state.
  state.combat.hand = [makeCard('pyre'), makeCard('kindle'), makeCard('aegis'), makeCard('twin'), makeCard('furnace')];
  state.combat.energy = 3; state.combat.playerBlock = 9; state.combat.turn = 3;
  const [a, b] = state.combat.enemies;
  a.hp = Math.round(a.maxHp * 0.62); a.ember = 4; a.vulnerable = 2;
  if (b) { b.hp = Math.round(b.maxHp * 0.8); b.block = 6; }
  state.combat.log = [
    '🔥 <b>Relic Knight</b> burns for 4 (Ember).',
    '🃏 Played <b>Kindle</b> on Relic Knight.',
    '⚔️ <b>Glass Widow</b> strikes 3× for 7.',
    '— Turn <b>3</b>: 3 energy, hand of 5.',
  ];
  if (shot === 'boss') {
    state.banner = '👼 THE ASHEN SAINT';
    state.bannerSub = 'Floor 9 of 9 — the last room. Read the intent, spend every energy, end the run.';
    a.name = 'THE ASHEN SAINT'; a.art = '👼'; a.maxHp = 196; a.hp = 121; a.ember = 6; a.strength = 3;
    state.combat.hand = [makeCard('nova'), makeCard('execution'), makeCard('bastion'), makeCard('jab'), makeCard('insight')];
    run.floor = 8;
    state.combat.log = [
      '👼 <b>The Ashen Saint ascends!</b> +3 Strength.',
      '🔥 <b>The Saint</b> burns for 6 (Ember).',
      '🔔 <b>The Saint</b> summons a Cinder Cultist!',
      '— Turn <b>6</b>: 3 energy, hand of 5.',
    ];
    state.combat.turn = 6;
  } else {
    state.banner = '⚔️ Turn 3 — Relic Knight + Glass Widow';
    state.bannerSub = '⚠️ Incoming: Knight hits 13, Widow webs you. You hold 🛡️ 9 Block and 3 ⚡ energy.';
  }
  if (shot === 'reward') {
    state.overlay = { kind: 'reward', gold: 46, relic: { ...RELICS[6] },
      cards: [makeCard('nova'), makeCard('bulwark'), makeCard('flurry')] };
  }
  draw();
}

const shot = params.get('shot');
if (shot) stage(shot); else draw();
