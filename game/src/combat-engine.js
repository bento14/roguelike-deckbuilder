// Combat engine: turns, energy, hand/draw/discard/exhaust piles,
// statuses (Ember burns at enemy turn start, Vulnerable +50% taken,
// Weak -25% dealt), powers, potions, intents executing. Pure state
// transitions — the renderer only reads `state` and plays animations
// from the event list each action returns, so logic is testable alone.

import { cardDef } from './cards-data.js';
import { ENEMIES } from './enemies-data.js';

export function makeEnemy(rng, id) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]);
  return { id, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
           strength: 0, vulnerable: 0, weak: 0, ember: 0,
           pattern: def.pattern, step: rng.int(0, def.pattern.length - 1),
           elite: !!def.elite, boss: !!def.boss, dead: false, enraged: false };
}

export function startCombat(run, rng, enemyIds) {
  const c = {
    turn: 0, energy: 0, maxEnergy: 3,
    drawPile: rng.shuffle(run.deck.map((d) => ({ ...d }))),
    hand: [], discard: [], exhaust: [],
    enemies: enemyIds.map((id) => makeEnemy(rng, id)),
    playerBlock: 0, strength: 0, dexterity: 0, weak: 0, vulnerable: 0,
    powers: { emberBonus: 0, retainBlock: false, thorns: 0, extraDraw: 0, blockPerTurn: 0 },
    log: [], over: false, won: false,
  };
  // Relic openers.
  const has = (id) => run.relics.some((r) => r.id === id);
  if (has('anvil')) c.playerBlock += 8;
  if (has('blade')) c.strength += 1;
  if (has('vial')) c.enemies.forEach((e) => { e.ember += 3; });
  c.firstTurnBonus = { energy: has('lantern') ? 1 : 0, draw: has('feather') ? 1 : 0 };
  log(c, `⚔️ <b>${c.enemies.map((e) => e.name).join(' + ')}</b> block${c.enemies.length > 1 ? '' : 's'} the road.`);
  return c;
}

export const log = (c, html) => { c.log.unshift(html); c.log = c.log.slice(0, 6); };
export const aliveEnemies = (c) => c.enemies.filter((e) => !e.dead);

export function drawCards(c, rng, n, events) {
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = rng.shuffle(c.discard); c.discard = [];
      log(c, '♻️ Discard shuffled into the draw pile.');
    }
    c.hand.push(c.drawPile.pop());
  }
  if (events) events.push({ k: 'draw' });
}

export function startPlayerTurn(run, c, rng) {
  c.turn += 1;
  if (!c.powers.retainBlock) c.playerBlock = 0;
  c.energy = c.maxEnergy + (c.turn === 1 ? c.firstTurnBonus.energy : 0);
  if (c.powers.blockPerTurn) c.playerBlock += c.powers.blockPerTurn;
  const drawN = 5 + c.powers.extraDraw + (c.turn === 1 ? c.firstTurnBonus.draw : 0);
  drawCards(c, rng, drawN);
  log(c, `— Turn <b>${c.turn}</b>: ${c.energy} energy, hand of ${c.hand.length}.`);
}

function damageEnemy(run, c, e, raw, events, source) {
  let dmg = raw;
  if (source === 'card') dmg += c.strength;
  if (e.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  events.push({ k: 'hit', enemy: e, dmg, blocked });
  if (e.hp <= 0 && !e.dead) { e.dead = true; e.hp = 0; log(c, `💀 <b>${e.name}</b> crumbles to ash!`); events.push({ k: 'kill', enemy: e }); }
  if (e.boss && !e.enraged && e.hp > 0 && e.hp <= e.maxHp / 2) {
    e.enraged = true; e.strength += 3;
    log(c, '👼 <b>The Ashen Saint ascends!</b> +3 Strength.');
    events.push({ k: 'enrage', enemy: e });
  }
  checkEnd(c);
  return dmg;
}

function damagePlayer(run, c, raw, events, attacker) {
  let dmg = raw;
  if (attacker) {
    dmg += attacker.strength;
    if (attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  }
  if (c.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(c.playerBlock, dmg);
  c.playerBlock -= blocked; dmg -= blocked;
  run.hp -= dmg;
  events.push({ k: 'phit', dmg, blocked });
  if (attacker && c.powers.thorns > 0 && dmg + blocked > 0) {
    damageEnemy(run, c, attacker, c.powers.thorns, events, 'thorns');
  }
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.won = false; }
  return dmg;
}

function checkEnd(c) {
  if (aliveEnemies(c).length === 0) { c.over = true; c.won = true; }
}

// Play hand[index] at target enemy (or null). Returns animation events.
export function playCard(run, c, rng, index, target) {
  const events = [];
  const inst = c.hand[index];
  if (!inst) return events;
  const def = cardDef(inst);
  if (def.cost > c.energy || c.over) return events;
  c.energy -= def.cost;
  c.hand.splice(index, 1);
  log(c, `🃏 Played <b>${def.name}</b>${target ? ` on ${target.name}` : ''}.`);
  for (const fx of def.fx) {
    const foes = aliveEnemies(c);
    switch (fx.k) {
      case 'dmg': if (target) damageEnemy(run, c, target, fx.n, events, 'card'); break;
      case 'dmgIfVuln': if (target && target.vulnerable > 0) damageEnemy(run, c, target, fx.n, events, 'card'); break;
      case 'dmgAll': foes.forEach((e) => damageEnemy(run, c, e, fx.n, events, 'card')); break;
      case 'block': { const b = fx.n + c.dexterity; c.playerBlock += b; events.push({ k: 'pblock', n: b }); break; }
      case 'draw': drawCards(c, rng, fx.n, events); break;
      case 'energy': c.energy += fx.n; events.push({ k: 'energy', n: fx.n }); break;
      case 'strength': c.strength += fx.n; break;
      case 'dexterity': c.dexterity += fx.n; break;
      case 'vulnerable': if (target) target.vulnerable += fx.n; break;
      case 'vulnerableAll': foes.forEach((e) => { e.vulnerable += fx.n; }); break;
      case 'weak': if (target) target.weak += fx.n; break;
      case 'ember': if (target) target.ember += fx.n; break;
      case 'emberAll': foes.forEach((e) => { e.ember += fx.n; }); break;
      case 'heal': run.hp = Math.min(run.maxHp, run.hp + fx.n); events.push({ k: 'heal', n: fx.n }); break;
      case 'emberBonus': c.powers.emberBonus += fx.n; break;
      case 'retainBlock': c.powers.retainBlock = true; break;
      case 'thorns': c.powers.thorns += fx.n; break;
      case 'cardsNextTurn': c.powers.extraDraw += fx.n; break;
      case 'blockPerTurn': c.powers.blockPerTurn += fx.n; break;
      case 'exhaustHand': if (c.hand.length) { const [gone] = c.hand.splice(rng.int(0, c.hand.length - 1), 1); c.exhaust.push(gone); } break;
    }
    if (c.over) break;
  }
  if (def.type === 'power' || def.exhaust) c.exhaust.push(inst); else c.discard.push(inst);
  events.push({ k: 'played', def });
  return events;
}

export function usePotion(run, c, rng, potion, target) {
  const events = [];
  if (potion.id === 'fire' && target) damageEnemy(run, c, target, 20, events, 'potion');
  if (potion.id === 'block') { c.playerBlock += 14; events.push({ k: 'pblock', n: 14 }); }
  if (potion.id === 'energy') { c.energy += 2; events.push({ k: 'energy', n: 2 }); }
  if (potion.id === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 14); events.push({ k: 'heal', n: 14 }); }
  log(c, `🧪 Used <b>${potion.name}</b>.`);
  return events;
}

// End turn: discard hand, enemies burn then act on their shown intent,
// statuses tick down, next player turn begins. Returns events.
export function endTurn(run, c, rng) {
  const events = [];
  c.discard.push(...c.hand); c.hand = [];
  for (const e of aliveEnemies(c)) {
    if (c.over) break;
    e.block = 0;
    if (e.ember > 0) {
      const burn = e.ember + c.powers.emberBonus;
      log(c, `🔥 <b>${e.name}</b> burns for ${burn}.`);
      damageEnemy(run, c, e, burn, events, 'ember');
      e.ember = Math.max(0, e.ember - 1);
      if (e.dead || c.over) continue;
    }
    const intent = e.pattern[e.step % e.pattern.length];
    e.step += 1;
    if (intent.k === 'atk') {
      const d = damagePlayer(run, c, intent.n, events, e);
      log(c, `⚔️ <b>${e.name}</b> hits for ${d}.`);
    } else if (intent.k === 'atkMulti') {
      let total = 0;
      for (let i = 0; i < intent.hits && !c.over; i++) total += damagePlayer(run, c, intent.n, events, e);
      log(c, `⚔️ <b>${e.name}</b> strikes ${intent.hits}× for ${total}.`);
    } else if (intent.k === 'guard') {
      e.block += intent.n; log(c, `🛡️ <b>${e.name}</b>: ${intent.label || 'guard'} (+${intent.n} Block).`);
    } else if (intent.k === 'buff') {
      e.strength += intent.n; log(c, `⬆️ <b>${e.name}</b>: ${intent.label || 'buff'} (+${intent.n} Strength).`);
    } else if (intent.k === 'debuff') {
      c.weak += intent.n; c.vulnerable += intent.n;
      log(c, `🌫️ <b>${e.name}</b>: ${intent.label || 'debuff'} — you are Weak + Vulnerable.`);
    } else if (intent.k === 'summon') {
      if (aliveEnemies(c).length < 3) {
        const ally = makeEnemy(rng, intent.id);
        c.enemies.push(ally);
        log(c, `🔔 <b>${e.name}</b> summons a ${ally.name}!`);
        events.push({ k: 'summon', enemy: ally });
      } else {
        const d = damagePlayer(run, c, 8, events, e);
        log(c, `⚔️ <b>${e.name}</b> hits for ${d}.`);
      }
    }
    if (e.vulnerable > 0) e.vulnerable -= 1;
    if (e.weak > 0) e.weak -= 1;
  }
  if (c.weak > 0) c.weak -= 1;
  if (c.vulnerable > 0) c.vulnerable -= 1;
  if (!c.over) startPlayerTurn(run, c, rng);
  return events;
}

export const currentIntent = (e) => e.pattern[e.step % e.pattern.length];
