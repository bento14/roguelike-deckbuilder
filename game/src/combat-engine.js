/* combat-engine.js — run state machine + combat rules.
   Screens: title → map → combat → reward/rest/shop/treasure/event → … → over.
   Statuses: Ember burns at enemy-turn start then decays by 1; Vulnerable
   takes +50% damage; Weak deals -25% damage. */
'use strict';

AR.G = null;

AR.newRun = function newRun(seed) {
  const rng = AR.makeRng(seed);
  AR.G = {
    rng, seed, screen: 'title',
    hp: 72, maxHp: 72, gold: 60,
    deck: AR.STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['fire', null, null],
    map: AR.buildMap(rng), posId: null, floor: 0,
    visited: [], combat: null, reward: null, shop: null, event: null, over: null,
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    deckView: false, busy: false,
  };
  return AR.G;
};

AR.availableNodes = function availableNodes() {
  const G = AR.G;
  if (!G.posId) return G.map.floors[0];
  return G.map.byId[G.posId].next.map((id) => G.map.byId[id]);
};

AR.enterNode = function enterNode(node) {
  const G = AR.G;
  G.posId = node.id; G.floor = node.floor; G.visited.push(node.id);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') AR.startCombat(node.type);
  else if (node.type === 'rest') G.screen = 'rest';
  else if (node.type === 'shop') { AR.stockShop(); G.screen = 'shop'; }
  else if (node.type === 'treasure') { AR.openTreasure(); G.screen = 'treasure'; }
  else { AR.rollEvent(); G.screen = 'event'; }
  AR.render();
};

AR.encounterFor = function encounterFor(kind) {
  const G = AR.G;
  if (kind === 'boss') return AR.ENCOUNTERS.boss[0];
  if (kind === 'elite') return G.rng.pick(AR.ENCOUNTERS.elite);
  const pool = G.floor <= 2 ? AR.ENCOUNTERS.early : G.floor <= 5 ? AR.ENCOUNTERS.mid : AR.ENCOUNTERS.late;
  return G.rng.pick(pool);
};

AR.makeEnemy = function makeEnemy(id) {
  const def = AR.ENEMIES[id], G = AR.G;
  const hp = G.rng.int(def.hp[0], def.hp[1]);
  return { id, name: def.name, art: def.art, hp, maxHp: hp, block: 0, str: 0,
    ember: 0, weak: 0, vuln: 0, elite: !!def.elite, boss: !!def.boss, enraged: false,
    moveIdx: G.rng.int(0, def.moves.length - 1), def };
};
AR.enemyMove = (e) => e.def.moves[e.moveIdx % e.def.moves.length];

AR.startCombat = function startCombat(kind) {
  const G = AR.G;
  const draw = G.rng.shuffle(G.deck.map((c) => ({ ...c })));
  G.combat = {
    kind, enemies: AR.encounterFor(kind).map(AR.makeEnemy),
    hand: [], draw, discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, block: G.relics.includes('iron_rosary') ? 8 : 0,
    str: G.relics.includes('war_banner') ? 1 : 0, dex: 0, weak: 0, vuln: 0,
    powers: { emberBonus: G.relics.includes('ember_charm') ? 1 : 0, retain: 0, thorns: 0, perTurnEnergy: 0, perTurnDraw: 0 },
    turn: 1, selected: -1, firstFree: G.relics.includes('candle_stub'),
    log: [`${kind === 'boss' ? 'The Ashen Saint rises!' : kind === 'elite' ? 'An elite guardian bars the way!' : 'The reliquary stirs…'}`],
  };
  G.stats.fights++; if (kind === 'elite') G.stats.elites++;
  G.screen = 'combat';
  AR.drawCards(5 + (G.relics.includes('pilgrim_boots') ? 1 : 0));
};

AR.log = function log(msg) {
  const c = AR.G.combat; if (!c) return;
  c.log.push(msg); if (c.log.length > 6) c.log.shift();
};

AR.drawCards = function drawCards(n) {
  const G = AR.G, c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.draw.length) { c.draw = G.rng.shuffle(c.discard); c.discard = []; }
    if (!c.draw.length) return;
    c.hand.push(c.draw.pop());
  }
};

AR.cardCost = function cardCost(inst) {
  const c = AR.G.combat;
  if (c && c.firstFree) return 0;
  return AR.cardDef(inst).cost;
};

AR.damageEnemy = function damageEnemy(e, raw, opts = {}) {
  const G = AR.G;
  let dmg = raw;
  if (!opts.pure) {
    dmg += G.combat.str;
    if (G.combat.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; e.hp -= (dmg - blocked);
  G.stats.damageDealt += dmg - blocked;
  AR.fxFloatEnemy(e, blocked && dmg - blocked === 0 ? `🛡️${blocked}` : `-${dmg - blocked}`, '#ffb84d');
  if (e.boss && !e.enraged && e.hp > 0 && e.hp <= e.maxHp / 2) {
    e.enraged = true; e.str += 3;
    AR.log('😇 The Saint ENRAGES: +3 Strength!');
    AR.fxFloatEnemy(e, 'ENRAGED!', '#ff5252');
  }
  return dmg - blocked;
};

AR.damageHero = function damageHero(raw, attacker) {
  const G = AR.G, c = G.combat;
  let dmg = raw;
  if (attacker && attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; G.hp -= (dmg - blocked);
  AR.fxFloatHero(blocked && dmg - blocked === 0 ? `🛡️${blocked}` : `-${dmg - blocked}`, '#ff7a7a');
  if (dmg - blocked > 0) AR.sfx.hurt(); else AR.sfx.block();
  if (attacker && c.powers.thorns > 0 && attacker.hp > 0) {
    attacker.hp -= c.powers.thorns;
    AR.fxFloatEnemy(attacker, `🌵-${c.powers.thorns}`, '#a8e063');
    AR.log(`Thorns bite ${attacker.name} for ${c.powers.thorns}.`);
  }
  if (G.hp <= 0) { G.hp = 0; AR.endRun(false); }
};

AR.playCard = function playCard(handIdx, targetIdx) {
  const G = AR.G, c = G.combat;
  if (!c || G.busy || G.screen !== 'combat') return;
  const inst = c.hand[handIdx]; if (!inst) return;
  const def = AR.cardDef(inst), fx = def.fx, cost = AR.cardCost(inst);
  if (cost > c.energy) return;
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (AR.needsTarget(inst) && (targetIdx == null || !c.enemies[targetIdx] || c.enemies[targetIdx].hp <= 0)) {
    c.selected = handIdx; AR.render(); return; // wait for a target click
  }
  c.energy -= cost; c.firstFree = false; c.selected = -1;
  c.hand.splice(handIdx, 1);
  G.stats.cardsPlayed++;
  AR.sfx.card();
  const targets = fx.aoe ? alive : (targetIdx != null && c.enemies[targetIdx] ? [c.enemies[targetIdx]] : []);
  let dealt = 0;
  for (const e of targets) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits && e.hp > 0; h++) {
      if (fx.dmg) dealt += AR.damageEnemy(e, fx.dmg + (fx.execute && e.vuln > 0 ? fx.execute : 0));
    }
    if (e.hp > 0) {
      if (fx.ember) { e.ember += fx.ember; AR.fxFloatEnemy(e, `🔥${fx.ember}`, '#ff8c3a'); }
      if (fx.weak) e.weak += fx.weak;
      if (fx.vuln) e.vuln += fx.vuln;
    }
  }
  if (fx.dmg) AR.sfx.hit();
  if (fx.block) { c.block += fx.block + c.dex; AR.sfx.block(); AR.fxFloatHero(`🛡️+${fx.block + c.dex}`, '#5eb8d9'); }
  if (fx.str) c.str += fx.str;
  if (fx.dex) c.dex += fx.dex;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { G.hp = Math.min(G.maxHp, G.hp + fx.heal); AR.sfx.heal(); AR.fxFloatHero(`+${fx.heal}❤️`, '#a8e063'); }
  if (fx.lifesteal && dealt > 0) { G.hp = Math.min(G.maxHp, G.hp + dealt); AR.fxFloatHero(`+${dealt}❤️`, '#a8e063'); }
  if (fx.selfDmg) G.hp = Math.max(1, G.hp - fx.selfDmg);
  if (fx.power) for (const k in fx.power) c.powers[k] = (c.powers[k] || 0) + fx.power[k];
  if (fx.draw) AR.drawCards(fx.draw);
  AR.log(`Played <b>${def.name}</b>${targets.length && !fx.aoe ? ' on ' + targets[0].name : fx.aoe ? ' on all enemies' : ''}.`);
  (fx.exhaust || def.type === 'power' ? c.exhausted : c.discard).push(inst);
  AR.afterAction();
};

AR.afterAction = function afterAction() {
  const G = AR.G, c = G.combat;
  if (c && c.enemies.every((e) => e.hp <= 0)) { AR.winCombat(); return; }
  AR.render();
};

AR.endTurn = function endTurn() {
  const G = AR.G, c = G.combat;
  if (!c || G.busy || G.screen !== 'combat') return;
  G.busy = true; c.selected = -1;
  c.discard.push(...c.hand); c.hand = [];
  AR.render();
  const steps = [];
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    steps.push(() => { // Ember burns first
      if (e.hp > 0 && e.ember > 0) {
        const burn = e.ember + c.powers.emberBonus;
        e.hp -= burn; e.ember = Math.max(0, e.ember - 1);
        AR.fxFloatEnemy(e, `🔥-${burn}`, '#ff8c3a'); AR.sfx.burn();
        AR.log(`${e.name} burns for ${burn} Ember.`);
      }
      AR.render();
    });
    steps.push(() => { if (e.hp > 0 && G.hp > 0) AR.enemyAct(e); AR.render(); });
  }
  steps.push(() => { // new player turn
    if (G.hp <= 0) return;
    if (c.enemies.every((e) => e.hp <= 0)) { G.busy = false; AR.winCombat(); return; }
    c.turn++;
    c.block = c.powers.retain ? Math.floor(c.block / 2) : 0;
    c.energy = c.maxEnergy + c.powers.perTurnEnergy;
    if (c.weak > 0) c.weak--;
    if (c.vuln > 0) c.vuln--;
    for (const e of c.enemies) { if (e.weak > 0) e.weak--; if (e.vuln > 0) e.vuln--; e.block = 0; }
    AR.drawCards(5 + c.powers.perTurnDraw);
    AR.sfx.turn();
    AR.log(`— Turn ${c.turn} —`);
    G.busy = false;
    AR.render();
  });
  steps.forEach((fn, i) => setTimeout(fn, 420 * (i + 1)));
};

AR.enemyAct = function enemyAct(e) {
  const G = AR.G, c = G.combat, move = AR.enemyMove(e);
  e.moveIdx++;
  if (move.kind === 'attack') { AR.log(`${e.name} attacks for ${move.dmg + e.str}.`); AR.damageHero(move.dmg + e.str, e); }
  else if (move.kind === 'multi') {
    AR.log(`${e.name} strikes ${move.hits}×${move.dmg + e.str}.`);
    for (let i = 0; i < move.hits && G.hp > 0; i++) AR.damageHero(move.dmg + e.str, e);
  } else if (move.kind === 'guard') { e.block += move.block; AR.log(`${e.name} guards (+${move.block} Block).`); }
  else if (move.kind === 'buff') { e.str += move.str; AR.log(`${e.name} gains ${move.str} Strength.`); }
  else if (move.kind === 'debuff') {
    if (move.weak) c.weak += move.weak;
    if (move.vuln) c.vuln += move.vuln;
    AR.log(`${e.name} curses you (${move.weak ? move.weak + ' Weak' : move.vuln + ' Vulnerable'}).`);
  } else if (move.kind === 'summon') {
    if (c.enemies.filter((x) => x.hp > 0).length < 3) {
      c.enemies.push(AR.makeEnemy(move.minion));
      AR.log(`${e.name} summons a minion!`);
    } else AR.log(`${e.name} shrieks, but the room is full.`);
  }
};

AR.usePotion = function usePotion(slot) {
  const G = AR.G, c = G.combat, id = G.potions[slot];
  if (!id || !c || G.screen !== 'combat' || G.busy) return;
  G.potions[slot] = null;
  if (id === 'fire') {
    const alive = c.enemies.filter((e) => e.hp > 0);
    const e = G.rng.pick(alive); e.hp -= 14;
    AR.fxFloatEnemy(e, '🍾-14', '#ffb84d'); AR.sfx.hit();
    AR.log(`Fire Flask scorches ${e.name} for 14.`);
  } else if (id === 'block') { c.block += 14; AR.sfx.block(); }
  else if (id === 'energy') { c.energy += 2; AR.sfx.card(); }
  else if (id === 'heal') { G.hp = Math.min(G.maxHp, G.hp + 14); AR.sfx.heal(); }
  AR.afterAction();
};

AR.draftPool = function draftPool() {
  const G = AR.G;
  const ids = Object.keys(AR.CARDS).filter((id) => AR.CARDS[id].rarity !== 'starter');
  const picks = [];
  while (picks.length < 3) {
    const roll = G.rng.next();
    const rarity = roll < 0.55 ? 'common' : roll < 0.87 ? 'uncommon' : 'rare';
    const id = G.rng.pick(ids.filter((i) => AR.CARDS[i].rarity === rarity));
    if (!picks.includes(id)) picks.push(id);
  }
  return picks;
};

AR.gainGold = function gainGold(n) {
  const G = AR.G;
  const total = Math.round(n * (G.relics.includes('gilded_tooth') ? 1.25 : 1));
  G.gold += total; G.stats.goldEarned += total;
  return total;
};

AR.gainRelic = function gainRelic() {
  const G = AR.G;
  const left = Object.keys(AR.RELICS).filter((r) => !G.relics.includes(r));
  if (!left.length) return null;
  const id = G.rng.pick(left);
  G.relics.push(id);
  if (id === 'saint_finger') { G.maxHp += 10; G.hp = Math.min(G.maxHp, G.hp + 10); }
  return id;
};

AR.winCombat = function winCombat() {
  const G = AR.G, kind = G.combat.kind;
  if (G.relics.includes('blood_vial')) G.hp = Math.min(G.maxHp, G.hp + 4);
  if (G.rng.chance(0.35)) {
    const slot = G.potions.indexOf(null);
    if (slot >= 0) G.potions[slot] = G.rng.pick(Object.keys(AR.POTIONS));
  }
  if (kind === 'boss') { AR.endRun(true); return; }
  const gold = AR.gainGold(kind === 'elite' ? G.rng.int(35, 55) : G.rng.int(14, 26));
  G.reward = { cards: AR.draftPool(), gold, relic: kind === 'elite' ? AR.gainRelic() : null, kind };
  G.combat = null; G.screen = 'reward';
  AR.sfx.coin();
  AR.render();
};

AR.endRun = function endRun(won) {
  const G = AR.G;
  G.over = { won };
  G.screen = 'over'; G.combat = null; G.busy = false;
  if (won) AR.sfx.win(); else AR.sfx.lose();
  AR.render();
};

AR.stockShop = function stockShop() {
  const G = AR.G;
  G.shop = {
    cards: AR.draftPool().map((id) => ({ id, price: AR.CARDS[id].rarity === 'rare' ? 150 : AR.CARDS[id].rarity === 'uncommon' ? 95 : 55, sold: false })),
    healPrice: 40, healed: false,
  };
};

AR.openTreasure = function openTreasure() {
  const G = AR.G;
  G.reward = { relic: AR.gainRelic(), gold: AR.gainGold(G.rng.int(30, 60)) };
  AR.sfx.coin();
};

AR.EVENTS = [
  { title: '🕯️ The Weeping Candle', text: 'A candle weeps wax tears that harden into gold. Its flame begs for a memory.',
    choices: [
      { label: 'Offer a memory: lose 6 HP, gain 70 gold', run: (G) => { G.hp = Math.max(1, G.hp - 6); AR.gainGold(70); return 'The flame eats the memory. Gold clinks into your pouch.'; } },
      { label: 'Warm your hands: heal 10 HP', run: (G) => { G.hp = Math.min(G.maxHp, G.hp + 10); return 'Warmth seeps into your bones.'; } },
    ] },
  { title: '📜 The Nameless Shrine', text: 'Names of dead pilgrims cover the shrine. One space is blank, waiting.',
    choices: [
      { label: 'Carve your name: gain a random relic, lose 8 HP', run: (G) => { G.hp = Math.max(1, G.hp - 8); const r = AR.gainRelic(); return r ? `The shrine gives up the ${AR.RELICS[r].name}.` : 'The shrine is empty.'; } },
      { label: 'Leave an offering: pay 40 gold, upgrade a random card', run: (G) => {
        if (G.gold < 40) return 'You cannot afford the offering.';
        G.gold -= 40;
        const up = G.deck.filter((c) => !c.up);
        if (up.length) { const c = G.rng.pick(up); c.up = true; return `${AR.CARDS[c.id].name} is upgraded!`; }
        return 'Every card already shines.';
      } },
      { label: 'Walk away', run: () => 'The blank space waits for someone else.' },
    ] },
  { title: '🎲 The Bone Gambler', text: 'A skeleton rattles dice in a cup. "Double or nothing, pilgrim?"',
    choices: [
      { label: 'Bet 50 gold on the bones', run: (G) => {
        if (G.gold < 50) return 'The skeleton laughs at your empty purse.';
        if (G.rng.chance(0.5)) { AR.gainGold(50); return 'The bones favor you: +50 gold!'; }
        G.gold -= 50; return 'Snake eyes. The skeleton keeps your 50 gold.';
      } },
      { label: 'Decline politely', run: () => 'The skeleton shrugs and rattles on.' },
    ] },
];

AR.rollEvent = function rollEvent() {
  AR.G.event = { def: AR.G.rng.pick(AR.EVENTS), result: null };
};
