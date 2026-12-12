// Renderer: builds the whole 1280x720 stage from state each frame of
// play — top bar (HP/gold/floor/relics/potions), the always-visible map
// rail, the battlefield (hero, enemies with readable intents, log), and
// the hand with energy orb, draw/discard piles and End Turn. Overlays
// (reward, shop, rest, event, deck view, title, end) layer on top.
// Everything a screenshot must prove is on the combat screen at once:
// deck, hand, energy counter, enemies with intents, map of rooms.

import { cardDef } from './cards-data.js';
import { intentLabel } from './enemies-data.js';
import { NODE_ICON, NODE_NAME, NODE_FILL, availableNodes } from './run-map.js';
import { currentIntent, aliveEnemies } from './combat-engine.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function cardHtml(inst, opts = {}) {
  const d = cardDef(inst);
  const rot = opts.rot ?? 0;
  return `<div class="card ${d.type} ${d.rarity} ${opts.cls || ''}" data-card="${opts.index ?? ''}"
      style="transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 2.2}px)" title="${esc(d.name)}">
    <div class="cost">${d.cost}</div>${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <div class="cname">${esc(d.name)}</div>
    <div class="art">${d.art}</div>
    <div class="ctype">${d.type}${d.exhaust ? ' · exhaust' : ''}</div>
    <div class="ctext">${d.text}</div>
    <div class="rarity">${d.rarity === 'starter' ? '✦ starter' : '✦ ' + d.rarity}</div>
  </div>`;
}

function mapRail(state) {
  const { run } = state;
  const avail = new Set(availableNodes(run.map, run.nodeId).map((n) => n.id));
  const edges = run.map.nodes.flatMap((n) => n.edges.map((to) => {
    const m = run.map.nodes[to];
    const taken = run.path.includes(n.id) && run.path.includes(to);
    return `<line class="edge ${taken ? 'taken' : ''}" x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}"/>`;
  })).join('');
  const nodes = run.map.nodes.map((n) => {
    const cls = n.id === run.nodeId ? 'done' : avail.has(n.id) && state.screen === 'map' ? 'avail'
      : n.done ? 'done' : 'locked';
    const r = n.kind === 'boss' ? 25 : 19;
    return `<g class="node ${cls}" data-node="${n.id}">
      <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${NODE_FILL[n.kind]}"/>
      <text x="${n.x}" y="${n.y + 1}">${n.done && n.id !== run.nodeId ? '✔️' : NODE_ICON[n.kind]}</text>
      <title>${NODE_NAME[n.kind]} — floor ${n.row + 1}</title></g>`;
  }).join('');
  const short = { fight: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop', treasure: 'Treasure', event: 'Event', boss: 'Boss 👼' };
  const legend = Object.keys(short).map((k) => `<span>${NODE_ICON[k]} ${short[k]}</span>`).join('');
  return `<div id="maprail"><h3>🗺️ THE ROAD</h3>
    <div class="sub">9 floors · ends at the Saint 👼</div>
    <svg id="mapsvg" viewBox="0 0 212 478">${edges}${nodes}</svg>
    <div id="maplegend">${legend}</div></div>`;
}

function topBar(state) {
  const { run } = state;
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((r) => `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.art}</div>`).join('');
  const potions = [0, 1, 2].map((i) => {
    const p = run.potions[i];
    return p ? `<div class="potion" data-potion="${i}" title="${esc(p.name)} — ${esc(p.text)} (click, then target if needed)">${p.art}</div>`
             : '<div class="potion empty" title="Empty potion slot">·</div>';
  }).join('');
  return `<div id="topbar">
    <div class="title">🔥 Ashen Reliquary</div>
    <div class="hpbar"><i style="width:${hpPct}%"></i><span>❤️ ${run.hp} / ${run.maxHp}</span></div>
    <div class="stat">🪙 <b>${run.gold}</b></div>
    <div class="stat">🏯 Floor <b>${run.floor + 1}/9</b></div>
    <div class="stat" id="deckbtn" style="cursor:pointer" title="View your deck (D)">🃏 Deck <b>${run.deck.length}</b></div>
    <div class="relics">${relics}</div>${potions}
  </div>`;
}

function badges(e) {
  const b = [];
  if (e.block > 0) b.push(`<span class="badge block">🛡️ ${e.block} Block</span>`);
  if (e.strength) b.push(`<span class="badge">💪 +${e.strength} Str</span>`);
  if (e.ember > 0) b.push(`<span class="badge bad">🔥 ${e.ember} Ember</span>`);
  if (e.vulnerable > 0) b.push(`<span class="badge bad">🎯 Vulnerable ${e.vulnerable}</span>`);
  if (e.weak > 0) b.push(`<span class="badge bad">🌫️ Weak ${e.weak}</span>`);
  return `<div class="badges">${b.join('')}</div>`;
}

function battlefield(state) {
  const { run, combat: c } = state;
  if (!c) return `<div id="field"><div id="floorline"></div>
    <div id="banner"><div class="big">${state.banner || 'Choose your road'}</div>
    <div class="small">${state.bannerSub || 'Click a glowing room on the map — every route ends at the Ashen Saint.'}</div></div>
    <div class="actor" style="left:120px"><div class="sprite">🧙‍♂️</div>
      <div class="name">The Pilgrim</div>
      <div class="ehp"><i style="width:${(run.hp / run.maxHp) * 100}%"></i><span>${run.hp} / ${run.maxHp}</span></div>
      <div class="badges"><span class="badge">🃏 Deck of ${run.deck.length}</span><span class="badge">🪙 ${run.gold} gold</span></div>
    </div></div>`;
  const foes = c.enemies;
  const spread = foes.length === 1 ? [500] : foes.length === 2 ? [375, 625] : [285, 500, 715];
  const enemyHtml = foes.map((e, i) => {
    const intent = intentLabel(currentIntent(e), e.strength);
    const targetable = state.selected !== null && !e.dead ? 'targetable' : '';
    return `<div class="actor ${e.dead ? 'dead' : ''} ${targetable}" data-enemy="${i}" style="left:${spread[i] ?? 880}px">
      ${e.dead ? '' : `<div class="intent ${intent.cls}" title="Intent: ${intent.sub}">${intent.icon} ${intent.text} <small>${intent.sub}</small></div>`}
      <div class="sprite">${e.art}</div>
      <div class="name">${esc(e.name)}</div>
      <div class="ehp"><i style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></i><span>${e.hp} / ${e.maxHp}</span></div>
      ${badges(e)}</div>`;
  }).join('');
  const pb = [];
  if (c.playerBlock > 0) pb.push(`<span class="badge block">🛡️ ${c.playerBlock} Block</span>`);
  if (c.strength) pb.push(`<span class="badge">💪 +${c.strength} Str</span>`);
  if (c.dexterity) pb.push(`<span class="badge">👣 +${c.dexterity} Dex</span>`);
  if (c.powers.emberBonus) pb.push(`<span class="badge">♨️ Ember +${c.powers.emberBonus}</span>`);
  if (c.powers.retainBlock) pb.push('<span class="badge">🏰 Block retained</span>');
  if (c.powers.thorns) pb.push(`<span class="badge">🌵 Thorns ${c.powers.thorns}</span>`);
  if (c.weak > 0) pb.push(`<span class="badge bad">🌫️ Weak ${c.weak}</span>`);
  if (c.vulnerable > 0) pb.push(`<span class="badge bad">🎯 Vulnerable ${c.vulnerable}</span>`);
  const incoming = aliveEnemies(c).reduce((sum, e) => {
    const it = currentIntent(e);
    return sum + (it.k === 'atk' ? it.n + e.strength : it.k === 'atkMulti' ? (it.n + e.strength) * it.hits : 0);
  }, 0);
  return `<div id="field"><div id="floorline"></div>
    <div id="banner"><div class="big">${state.banner || `Turn ${c.turn}`}</div>
      <div class="small">${state.bannerSub || (incoming > 0
        ? `⚠️ Incoming attack: <b>${incoming}</b> — you have 🛡️ ${c.playerBlock} Block. Play cards, then End Turn.`
        : 'No attack incoming — spend energy on setup, draw and powers.')}</div></div>
    <div id="log">${c.log.map((l) => `<div>${l}</div>`).join('')}</div>
    <div class="actor" id="hero" style="left:96px">
      <div class="sprite">🧙‍♂️</div><div class="name">The Pilgrim</div>
      <div class="ehp"><i style="width:${(run.hp / run.maxHp) * 100}%"></i><span>${run.hp} / ${run.maxHp}</span></div>
      <div class="badges">${pb.join('') || '<span class="badge">no Block yet</span>'}</div>
    </div>${enemyHtml}</div>`;
}

function handZone(state) {
  const c = state.combat;
  if (!c) return `<div id="handzone">
    <div id="energy"><div><b>3/3</b><small>ENERGY</small></div></div>
    <div class="pile" id="drawpile"><div><b>${state.run.deck.length}</b><small>🃏 DECK</small></div></div>
    <div id="hand">${state.run.deck.slice(0, 5).map((inst, i) =>
      cardHtml(inst, { rot: (i - 2) * 4 })).join('')}</div>
    <button id="endturn" disabled>Pick a room 🗺️</button></div>`;
  const n = c.hand.length;
  const cards = c.hand.map((inst, i) => {
    const d = cardDef(inst);
    const rot = n > 1 ? (i - (n - 1) / 2) * Math.min(5, 26 / n) : 0;
    return cardHtml(inst, { index: i, rot, key: i + 1,
      cls: `${d.cost > c.energy ? 'unplayable' : ''} ${state.selected === i ? 'selected' : ''}` });
  }).join('');
  return `<div id="handzone">
    <div id="energy" title="Energy: spend it on cards, refills each turn"><div><b>${c.energy}/${c.maxEnergy}</b><small>⚡ ENERGY</small></div></div>
    <div class="pile" id="drawpile" title="Draw pile"><div><b>${c.drawPile.length}</b><small>🃏 DRAW</small></div></div>
    <div id="hand">${cards || '<div style="color:#c9a86a;font-size:19px;padding-bottom:80px">Hand empty — End Turn to draw 5.</div>'}</div>
    <div class="pile" id="discardpile" title="Discard pile (reshuffles when draw runs out)"><div><b>${c.discard.length}</b><small>🗑️ DISCARD</small></div></div>
    <button id="endturn">End Turn ⏭️</button>
  </div>${state.selected !== null ? '<div id="hint">🎯 Click an enemy to strike — or press Esc to cancel. Keys 1–9 play cards, E ends turn.</div>' : ''}`;
}

function overlay(state) {
  const o = state.overlay;
  if (!o) return '';
  if (o.kind === 'reward') return `<div class="overlay"><h2>🏆 Victory! +${o.gold} gold</h2>
    <p>${o.relic ? `Relic claimed: <b>${o.relic.art} ${esc(o.relic.name)}</b> — ${esc(o.relic.text)}<br>` : ''}
       Choose <b>1 card</b> to add to your deck of ${state.run.deck.length} — or skip to keep it lean.</p>
    <div class="choices">${o.cards.map((inst, i) => cardHtml(inst, { index: i })).join('')}</div>
    <button class="bigbtn" id="skipbtn">Skip card →</button></div>`;
  if (o.kind === 'shop') return `<div class="overlay"><h2>🛒 The Relic Peddler</h2>
    <p>“Gold for power, pilgrim. You have <b>🪙 ${state.run.gold}</b>.”</p>
    <div class="shoprow">${o.items.map((it, i) => `<div class="shopitem ${it.sold ? 'sold' : ''}">
      ${cardHtml(it.card, { index: i })}<div class="price">🪙 ${it.price}</div></div>`).join('')}
      <div class="shopitem ${o.healSold ? 'sold' : ''}"><div class="card skill uncommon" data-shopheal="1">
        <div class="cname">Mending Soup</div><div class="art">🍲</div><div class="ctype">service</div>
        <div class="ctext">Heal <b>25</b> HP now.</div><div class="rarity">✦ peddler</div></div>
        <div class="price">🪙 60</div></div></div>
    <button class="bigbtn" id="leavebtn">Leave shop →</button></div>`;
  if (o.kind === 'rest') return `<div class="overlay"><h2>🔥 A Quiet Shrine</h2>
    <p>Rest by the fire, or hammer one card into something greater. (HP ${state.run.hp}/${state.run.maxHp})</p>
    <div class="choices">
      <button class="bigbtn" id="healbtn">😴 Rest — heal 30% (${Math.round(state.run.maxHp * 0.3)} HP)</button>
      <button class="bigbtn" id="upgradebtn">⚒️ Upgrade a card</button>
    </div></div>`;
  if (o.kind === 'upgrade') return `<div class="overlay"><h2>⚒️ Choose a card to upgrade</h2>
    <p>Upgraded cards gain +3 to their numbers, forever.</p>
    <div class="deckgrid">${state.run.deck.map((inst, i) =>
      inst.up ? '' : cardHtml(inst, { index: i })).join('')}</div></div>`;
  if (o.kind === 'event') return `<div class="overlay"><h2>${o.title}</h2><p>${o.text}</p>
    <div class="choices">${o.options.map((op, i) =>
      `<button class="bigbtn" data-event="${i}">${op.label}</button>`).join('')}</div></div>`;
  if (o.kind === 'deck') return `<div class="overlay"><h2>🃏 Your Deck (${state.run.deck.length} cards)</h2>
    <p>Every draw is a plan: strikes to kill, guards to live, Kindle to burn.</p>
    <div class="deckgrid">${state.run.deck.map((inst) => cardHtml(inst)).join('')}</div>
    <button class="bigbtn" id="closebtn">Close (D)</button></div>`;
  if (o.kind === 'treasure') return `<div class="overlay"><h2>🎁 A Sealed Reliquary</h2>
    <p>Inside: <b>${o.relic.art} ${esc(o.relic.name)}</b> — ${esc(o.relic.text)}<br>And 🪙 ${o.gold} gold.</p>
    <button class="bigbtn" id="leavebtn">Take it →</button></div>`;
  return '';
}

export function render(state, root) {
  if (state.screen === 'title') {
    root.innerHTML = `<div id="stage"><div id="title">
      <div style="font-size:64px">🔥🏺🔥</div>
      <h1>Ashen Reliquary</h1>
      <div class="tag">A roguelike deckbuilder — build the deck, read the intents, climb 9 floors, kill the Saint.</div>
      <div class="how">🃏 Play cards with ⚡ energy · 🛡️ Block the attacks you can see coming · 🔥 Ember burns every turn<br>
      🗺️ Choose your road: elites for relics, rests to heal, shops to spend · 💀 Death ends the run<br>
      Mouse or keys 1–9 · E = End Turn · D = deck · Seed ${state.seed}</div>
      <button class="bigbtn" id="startbtn" style="font-size:28px;padding:18px 52px">▶ Begin the Climb</button>
    </div></div>`;
    return;
  }
  if (state.screen === 'end') {
    const r = state.run;
    root.innerHTML = `<div id="stage"><div id="title">
      <div style="font-size:76px">${state.won ? '👑' : '💀'}</div>
      <h1>${state.won ? 'The Saint Falls!' : 'The Road Ends'}</h1>
      <div class="tag">${state.won
        ? 'The reliquary opens. Dawn, at last, over the ash.'
        : `You fell on floor ${r.floor + 1} of 9. The deck remembers; climb again.`}</div>
      <div class="how">🏯 Floors cleared <b>${r.floorsCleared}</b> · ⚔️ Fights won <b>${r.fightsWon}</b> ·
        🃏 Final deck <b>${r.deck.length} cards</b> · 🏺 Relics <b>${r.relics.length}</b> · 🪙 Gold <b>${r.gold}</b><br>
        Seed ${state.seed} — same seed, same road, better plan.</div>
      <button class="bigbtn" id="startbtn" style="font-size:26px;padding:16px 46px">↻ New Run</button>
    </div></div>`;
    return;
  }
  root.innerHTML = `<div id="stage">${topBar(state)}${mapRail(state)}${battlefield(state)}${handZone(state)}${overlay(state)}</div>`;
  fitStage(root);
}

export function fitStage(root) {
  const stage = root.querySelector('#stage');
  if (!stage) return;
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${s})`;
}

export function floatNumber(root, x, y, text, cls = '') {
  const stage = root.querySelector('#stage');
  if (!stage) return;
  const el = document.createElement('div');
  el.className = `floatnum ${cls}`; el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 1050);
}
