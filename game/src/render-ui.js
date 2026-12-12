/* render-ui.js — draws top bar, map rail, combat board, hand and overlays.
   The map rail is ALWAYS visible, even mid-combat, so the road ahead and
   the fight share every screen. */
'use strict';

const $ = (id) => document.getElementById(id);
AR.enemyCenters = (n) => (n <= 1 ? [690] : n === 2 ? [580, 845] : [500, 695, 890]);

AR.fxFloat = function fxFloat(x, y, text, color) {
  const el = document.createElement('div');
  el.className = 'floater'; el.textContent = text;
  el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.color = color;
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1200);
};
AR.fxFloatHero = (text, color) => AR.fxFloat(232 + 150, 190, text, color);
AR.fxFloatEnemy = function fxFloatEnemy(e, text, color) {
  const c = AR.G.combat; if (!c) return;
  const i = c.enemies.indexOf(e);
  AR.fxFloat(232 + AR.enemyCenters(c.enemies.length)[i] - 30, 150, text, color);
};

AR.cardHtml = function cardHtml(inst, attrs = '', style = '') {
  const def = AR.cardDef(inst);
  const cost = AR.G.combat ? AR.cardCost(inst) : def.cost;
  const unplayable = AR.G.combat && cost > AR.G.combat.energy;
  return `<div class="card ${def.type} ${def.rarity}${unplayable ? ' unplayable' : ''}" ${attrs} style="${style}">
    <div class="cost">${cost}</div>
    <div class="cname">${def.name}${inst.up ? ' <span class="up">+</span>' : ''}</div>
    <div class="cart">${AR.cardArt(inst)}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${def.text}</div></div>`;
};

AR.renderTopbar = function renderTopbar() {
  const G = AR.G;
  const relics = G.relics.map((r) =>
    `<span class="relic" data-tip="<b>${AR.RELICS[r].art} ${AR.RELICS[r].name}</b><br>${AR.RELICS[r].text}">${AR.RELICS[r].art}</span>`).join('');
  const potions = G.potions.map((p, i) => p
    ? `<span class="potion" data-potion="${i}" data-tip="<b>${AR.POTIONS[p].art} ${AR.POTIONS[p].name}</b><br>${AR.POTIONS[p].text}<br><i>Click in combat to use.</i>">${AR.POTIONS[p].art}</span>`
    : '<span class="potion empty">🧴</span>').join('');
  $('topbar').innerHTML = `
    <span class="title">🔥 ASHEN RELIQUARY</span>
    <span class="hpwrap"><div class="hpbar"><div class="hpfill" style="width:${100 * G.hp / G.maxHp}%"></div>
      <div class="hptext">❤️ ${G.hp} / ${G.maxHp}</div></div></span>
    <span class="stat">🪙 ${G.gold}</span>
    <span class="stat">🏯 Floor ${Math.max(1, G.floor)} / 9</span>
    <button class="deckbtn" id="deckbtn">🂠 Deck (${G.deck.length})</button>
    <span>${relics}</span><span style="margin-left:auto">${potions}</span>`;
  $('deckbtn').onclick = () => { G.deckView = true; AR.render(); };
  document.querySelectorAll('[data-potion]').forEach((el) =>
    el.onclick = () => AR.usePotion(+el.dataset.potion));
  AR.bindTooltips();
};

AR.renderMapRail = function renderMapRail() {
  const G = AR.G, avail = AR.availableNodes().map((n) => n.id);
  let edges = '', nodes = '';
  for (const floor of G.map.floors) for (const node of floor) {
    const a = AR.nodeXY(node, floor.length);
    for (const nid of node.next) {
      const target = G.map.byId[nid];
      const b = AR.nodeXY(target, G.map.floors[target.floor - 1].length);
      const taken = G.visited.includes(node.id) && G.visited.includes(nid);
      edges += `<line class="mapedge${taken ? ' taken' : ''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
    }
  }
  for (const floor of G.map.floors) for (const node of floor) {
    const { x, y } = AR.nodeXY(node, floor.length);
    const cls = node.id === G.posId ? 'here' : avail.includes(node.id) && G.screen === 'map' ? 'avail'
      : G.visited.includes(node.id) ? 'done' : 'locked';
    nodes += `<g class="mapnode ${cls}" data-node="${node.id}">
      <circle cx="${x}" cy="${y}" r="${node.type === 'boss' ? 24 : 19}"/>
      <text x="${x}" y="${y + 1}">${AR.NODE_ART[node.type]}</text>
      <title>Floor ${node.floor}: ${AR.NODE_NAME[node.type]}</title></g>`;
  }
  $('maprail').innerHTML = `<h3>🗺️ THE ROAD UP</h3>
    <svg id="mapsvg" viewBox="0 0 212 520">${edges}${nodes}</svg>
    <div class="legend">⚔️ Fight · 💀 Elite · 🔥 Rest<br>🛒 Shop · 🎁 Treasure · ❓ Event<br>😇 Floor 9: The Ashen Saint</div>`;
  document.querySelectorAll('.mapnode.avail').forEach((el) =>
    el.onclick = () => { AR.sfx.unlock(); AR.enterNode(G.map.byId[el.dataset.node]); });
};

AR.fighterBadges = function fighterBadges(e) {
  const b = [];
  if (e.block > 0) b.push(`<span class="badge block">🛡️ Block ${e.block}</span>`);
  if (e.str) b.push(`<span class="badge">💪 Strength ${e.str}</span>`);
  if (e.ember > 0) b.push(`<span class="badge ember">🔥 Ember ${e.ember}</span>`);
  if (e.vuln > 0) b.push(`<span class="badge bad">💔 Vulnerable ${e.vuln}</span>`);
  if (e.weak > 0) b.push(`<span class="badge bad">🥀 Weak ${e.weak}</span>`);
  return b.join('');
};

AR.deckChips = function deckChips() {
  const counts = {};
  for (const inst of AR.G.deck) {
    const key = AR.cardDef(inst).name + (inst.up ? '+' : '');
    counts[key] = (counts[key] || 0) + 1;
  }
  return Object.entries(counts).map(([name, n]) =>
    `<span class="deckchip">${name}${n > 1 ? ' ×' + n : ''}</span>`).join('');
};

AR.renderBoard = function renderBoard() {
  const G = AR.G, c = G.combat;
  if (!c) {
    const relicLine = G.relics.map((r) =>
      `<span class="deckchip gold">${AR.RELICS[r].art} ${AR.RELICS[r].name}</span>`).join('');
    $('board').innerHTML = `${AR.sceneBackdrop()}
      <div class="mapscreen">
      <div class="maphero">${AR.portrait('pilgrim')}
        <div class="mapheroname">The Pilgrim<br><span>❤️ ${G.hp}/${G.maxHp} · 🪙 ${G.gold} gold</span></div></div>
      <div class="mapmain">
      <div class="maptitle">${G.screen === 'map' ? 'CHOOSE YOUR ROAD' : 'THE RELIQUARY AWAITS'}</div>
      <p class="mapblurb">Nine floors of ash and gold. Draft a card after every fight, stack 🔥 Ember,
      crack armor with 💔 Vulnerable, read each enemy's intent — and burn the Ashen Saint on floor 9.</p>
      ${G.screen === 'map' ? `<div class="roomrow">${AR.availableNodes().map((n) =>
        `<button class="choicebtn roomcard" data-room="${n.id}">
          <span class="roomart">${AR.NODE_ART[n.type]}</span>
          Floor ${n.floor}: ${AR.NODE_NAME[n.type]}
          <span class="roomhint">${AR.ROOM_HINT[n.type] || ''}</span></button>`).join('')}</div>` : ''}
      <div class="runstrip">🂠 Deck (${G.deck.length}) · 🧿 ${G.relics.length} relics · ⚔️ ${G.stats.fights} fights won · 💀 ${G.stats.elites} elites slain · 🃏 ${G.stats.cardsPlayed} cards played</div>
      <div class="chiprow">${AR.deckChips()}</div>
      <div class="chiprow">${relicLine}</div>
      </div>
      <div class="mapboss">${AR.portrait('ashen_saint')}
        <div class="mapheroname">Floor 9<br><span>The Ashen Saint waits</span></div></div>
      </div>`;
    document.querySelectorAll('[data-room]').forEach((el) =>
      el.onclick = () => { AR.sfx.unlock(); AR.enterNode(G.map.byId[el.dataset.room]); });
    return;
  }
  const incoming = c.enemies.filter((e) => e.hp > 0).reduce((sum, e) => {
    const m = AR.enemyMove(e);
    return sum + (m.kind === 'attack' ? m.dmg + e.str : m.kind === 'multi' ? (m.dmg + e.str) * m.hits : 0);
  }, 0);
  const heroBadges = [
    c.block > 0 ? `<span class="badge block">🛡️ Block ${c.block}</span>` : '',
    c.str ? `<span class="badge">💪 Strength ${c.str}</span>` : '',
    c.dex ? `<span class="badge">🪶 Dexterity ${c.dex}</span>` : '',
    c.weak > 0 ? `<span class="badge bad">🥀 Weak ${c.weak}</span>` : '',
    c.vuln > 0 ? `<span class="badge bad">💔 Vulnerable ${c.vuln}</span>` : '',
    c.powers.emberBonus ? `<span class="badge ember">🔥 Ember +${c.powers.emberBonus}</span>` : '',
    c.powers.thorns ? `<span class="badge">🌵 Thorns ${c.powers.thorns}</span>` : '',
    c.powers.retain ? '<span class="badge block">⏳ Retain Block</span>' : '',
  ].join('');
  const centers = AR.enemyCenters(c.enemies.length);
  const enemies = c.enemies.map((e, i) => {
    if (e.hp <= 0) return `<div class="fighter" style="left:${centers[i] - 110}px;top:210px;width:220px;opacity:.35">
      <span class="sprite" style="font-size:64px">💀</span><div class="fname">${e.name} — slain</div></div>`;
    const intent = AR.intentLabel(AR.enemyMove(e), e);
    const targetable = c.selected >= 0;
    return `<div class="fighter${e.boss ? ' boss' : c.enemies.length > 2 ? ' small' : ''}${targetable ? ' targetable' : ''}"
        data-enemy="${i}" style="left:${centers[i] - 110}px;top:${e.boss ? 76 : 92}px;width:220px">
      <div class="intent ${intent.cls}">${intent.text}</div>
      <span class="sprite">${AR.portrait(e.id)}</span>
      <div class="fname">${e.elite ? '💀 ' : ''}${e.name}${e.enraged ? ' 😡' : ''}</div>
      <div class="fhp hpbar"><div class="hpfill" style="width:${100 * e.hp / e.maxHp}%"></div>
        <div class="hptext">❤️ ${e.hp} / ${e.maxHp}</div></div>
      <div class="badges">${AR.fighterBadges(e)}</div></div>`;
  }).join('');
  $('board').innerHTML = `${AR.sceneBackdrop()}
    <div id="banner" class="${incoming === 0 ? 'calm' : ''}">${incoming > 0
      ? `⚠️ Incoming attack: ${incoming} damage — you have ${c.block} Block`
      : '✨ No attack incoming — strike freely!'}</div>
    <div class="fighter" style="left:80px;top:96px;width:220px">
      <span class="sprite">${AR.portrait('pilgrim')}</span>
      <div class="fname">The Pilgrim</div>
      <div class="fhp hpbar"><div class="hpfill" style="width:${100 * G.hp / G.maxHp}%"></div>
        <div class="hptext">❤️ ${G.hp} / ${G.maxHp}</div></div>
      <div class="badges">${heroBadges}</div></div>
    ${enemies}
    <div id="combatlog" style="left:10px;right:auto;top:auto;bottom:8px">${c.log.map((l) => `<div>${l}</div>`).join('')}</div>`;
  document.querySelectorAll('[data-enemy]').forEach((el) => {
    el.onclick = () => { if (c.selected >= 0) AR.playCard(c.selected, +el.dataset.enemy); };
  });
};

AR.renderHand = function renderHand() {
  const G = AR.G, c = G.combat;
  if (!c) { // between fights the hand bar becomes your deck, fanned out
    const fan = G.deck.slice(0, 8).map((inst, i) => {
      const rot = (i - 3.5) * 3;
      return AR.cardHtml(inst, '', `left:${150 + i * 92}px;bottom:${2 + Math.abs(i - 3.5) * 4}px;transform:rotate(${rot}deg);z-index:${10 + i}`);
    }).join('');
    $('handbar').innerHTML = `<div class="deckstrip-label">🂠 YOUR DECK (${G.deck.length}) — draft after fights, forge at rests, thin it at shops</div>
      <div id="hand" class="deckfan">${fan}</div>`;
    return;
  }
  const n = c.hand.length;
  const spacing = n > 1 ? Math.min(108, 450 / (n - 1)) : 0;
  const startX = 252 - ((n - 1) * spacing) / 2;
  const cards = c.hand.map((inst, i) => {
    const rot = (i - (n - 1) / 2) * 3.5;
    const lift = Math.abs(i - (n - 1) / 2) * 5;
    const sel = c.selected === i ? ' sel' : '';
    return AR.cardHtml(inst, `data-hand="${i}" class-x="${sel}"`,
      `left:${startX + i * spacing}px;bottom:${8 + lift}px;transform:rotate(${rot}deg);z-index:${10 + i}`)
      .replace('class="card ', `class="card${sel} `);
  }).join('');
  $('handbar').innerHTML = `
    <div id="energy"><div class="num">${c.energy}/${c.maxEnergy}</div><div class="lbl">ENERGY</div></div>
    <div class="pile" id="drawpile"><div class="pc">${c.draw.length}</div><div class="pl">🂠 DRAW</div></div>
    <div id="hand">${cards}</div>
    <div class="pile" id="discardpile"><div class="pc">${c.discard.length}</div><div class="pl">🗑️ DISCARD</div></div>
    <button id="endturn" ${G.busy ? 'disabled' : ''}>END<br>TURN ⏭️</button>`;
  document.querySelectorAll('[data-hand]').forEach((el) => {
    el.onclick = () => {
      const i = +el.dataset.hand, inst = c.hand[i];
      if (AR.needsTarget(inst) && c.enemies.filter((e) => e.hp > 0).length > 1) {
        c.selected = c.selected === i ? -1 : i; AR.render();
      } else {
        const only = c.enemies.findIndex((e) => e.hp > 0);
        AR.playCard(i, AR.needsTarget(inst) ? only : null);
      }
    };
  });
  $('endturn').onclick = () => AR.endTurn();
};

AR.renderOverlay = function renderOverlay() {
  const G = AR.G, ov = $('overlay');
  let html = '';
  if (G.deckView) {
    html = `<div class="panel"><h2>🂠 YOUR DECK (${G.deck.length} cards)</h2>
      <div class="deckgrid">${G.deck.map((inst) => AR.cardHtml(inst)).join('')}</div>
      <button class="bigbtn" id="ov-close">Close (Esc)</button></div>`;
  } else if (G.screen === 'title') {
    html = `<div class="panel titlepanel">${AR.sceneBackdrop()}
      <div class="titleart">${AR.portrait('pilgrim')}${AR.portrait('ashen_saint')}</div>
      <h1>ASHEN RELIQUARY</h1>
      <p>A roguelike deckbuilder. Climb 9 floors of a burning reliquary: draft cards after every fight,
      stack <b>🔥 Ember</b>, crack armor with <b>💔 Vulnerable</b>, and read each enemy's intent before it hits.
      Elites guard relics. The Ashen Saint waits on floor 9.</p>
      <button class="bigbtn" id="ov-start">▶ Begin the Climb</button>
      <div class="keys">Mouse: click cards &amp; targets · Keys 1-9 play cards · E end turn · D deck · Esc close</div></div>`;
  } else if (G.screen === 'reward') {
    const r = G.reward;
    html = `<div class="panel rewardpanel">${AR.sceneBackdrop()}
      <h2>🏆 VICTORY! +${r.gold} gold</h2>
      ${r.relic ? `<p>Elite slain! Relic gained: <b>${AR.RELICS[r.relic].art} ${AR.RELICS[r.relic].name}</b> — ${AR.RELICS[r.relic].text}</p>` : ''}
      <p>Draft 1 card into your deck (${G.deck.length} cards) — combos win runs: Ember + Vulnerable + a finisher.</p>
      <div class="draftrow big">${r.cards.map((id, i) => AR.cardHtml({ id, up: false }, `data-draft="${i}"`)).join('')}</div>
      <div class="runstrip">❤️ ${G.hp}/${G.maxHp} · 🪙 ${G.gold} gold · 🏯 Floor ${G.floor}/9 · 🧿 ${G.relics.length} relics · ⚔️ ${G.stats.fights} fights won</div>
      <div class="chiprow">${AR.deckChips()}</div>
      <button class="choicebtn" id="ov-skip" style="min-width:0">Skip — keep the deck lean</button></div>`;
  } else if (G.screen === 'rest') {
    const heal = Math.round(G.maxHp * 0.3);
    html = `<div class="panel"><h2>🔥 REST SITE</h2><p>A brazier of calm ash. HP ${G.hp}/${G.maxHp}.</p>
      <button class="choicebtn" id="ov-heal">😴 Rest — heal ${heal} HP</button>
      <button class="choicebtn" id="ov-upgrade">🔨 Forge — upgrade a card (choose next)</button></div>`;
  } else if (G.screen === 'upgrade') {
    html = `<div class="panel"><h2>🔨 CHOOSE A CARD TO UPGRADE</h2>
      <div class="deckgrid">${G.deck.map((inst, i) => inst.up ? '' : AR.cardHtml(inst, `data-upgrade="${i}"`)).join('')}</div></div>`;
  } else if (G.screen === 'shop') {
    const s = G.shop;
    html = `<div class="panel"><h2>🛒 RELIC MERCHANT</h2><p>🪙 ${G.gold} gold. "Fine cards, pilgrim. No refunds."</p>
      <div class="shoprow">${s.cards.map((item, i) => `<div>${item.sold
        ? '<div class="card" style="position:relative;opacity:.4;display:flex;align-items:center;justify-content:center;font-size:20px">SOLD</div>'
        : AR.cardHtml({ id: item.id, up: false }, `data-buy="${i}"`)}
        <div class="price">🪙 ${item.price}</div></div>`).join('')}</div>
      <button class="choicebtn" id="ov-shopheal" ${s.healed ? 'disabled style="opacity:.4"' : ''}>🍷 Mending wine — heal 20 HP for 🪙 ${s.healPrice}</button>
      <button class="bigbtn" id="ov-leave">Leave shop →</button></div>`;
  } else if (G.screen === 'treasure') {
    const r = G.reward;
    html = `<div class="panel"><div style="font-size:80px">🎁</div><h2>TREASURE!</h2>
      <p>+${r.gold} gold${r.relic ? `<br>Relic: <b>${AR.RELICS[r.relic].art} ${AR.RELICS[r.relic].name}</b> — ${AR.RELICS[r.relic].text}` : ''}</p>
      <button class="bigbtn" id="ov-leave">Take it and climb →</button></div>`;
  } else if (G.screen === 'event') {
    const ev = G.event;
    html = `<div class="panel"><h2>${ev.def.title}</h2><p>${ev.def.text}</p>
      ${ev.result ? `<p><b>${ev.result}</b></p><button class="bigbtn" id="ov-leave">Climb on →</button>`
        : ev.def.choices.map((ch, i) => `<button class="choicebtn" data-event="${i}">${ch.label}</button>`).join('')}</div>`;
  } else if (G.screen === 'over') {
    const won = G.over.won, s = G.stats;
    html = `<div class="panel"><div style="font-size:84px">${won ? '👑' : '💀'}</div>
      <h1>${won ? 'THE SAINT IS ASH' : 'THE PILGRIM FALLS'}</h1>
      <p>${won ? 'The reliquary cools. Your deck becomes legend.' : `You fell on floor ${G.floor} of 9. The ash keeps your cards.`}</p>
      <div class="statsline">🏯 Floor reached: ${G.floor}/9 · ⚔️ Fights: ${s.fights} (💀 elites: ${s.elites})<br>
      🃏 Cards played: ${s.cardsPlayed} · 💥 Damage dealt: ${s.damageDealt} · 🪙 Gold earned: ${s.goldEarned}<br>
      🂠 Final deck: ${G.deck.length} cards · 🧿 Relics: ${G.relics.length}</div>
      <button class="bigbtn" id="ov-again">↻ New Run</button></div>`;
  }
  ov.innerHTML = html;
  ov.className = html ? 'show' : '';
  const on = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
  on('ov-close', () => { G.deckView = false; AR.render(); });
  on('ov-start', () => { AR.sfx.unlock(); G.screen = 'map'; AR.render(); });
  on('ov-skip', () => { G.screen = 'map'; AR.render(); });
  on('ov-leave', () => { G.screen = 'map'; AR.render(); });
  on('ov-again', () => { AR.newRun((Math.random() * 0xffffffff) >>> 0); AR.render(); });
  on('ov-heal', () => { G.hp = Math.min(G.maxHp, G.hp + Math.round(G.maxHp * 0.3)); AR.sfx.heal(); G.screen = 'map'; AR.render(); });
  on('ov-upgrade', () => { G.screen = 'upgrade'; AR.render(); });
  on('ov-shopheal', () => {
    if (G.gold >= G.shop.healPrice && !G.shop.healed) {
      G.gold -= G.shop.healPrice; G.shop.healed = true;
      G.hp = Math.min(G.maxHp, G.hp + 20); AR.sfx.heal(); AR.render();
    }
  });
  document.querySelectorAll('[data-draft]').forEach((el) => el.onclick = () => {
    G.deck.push({ id: G.reward.cards[+el.dataset.draft], up: false });
    AR.sfx.card(); G.screen = 'map'; AR.render();
  });
  document.querySelectorAll('[data-upgrade]').forEach((el) => el.onclick = () => {
    G.deck[+el.dataset.upgrade].up = true; AR.sfx.coin(); G.screen = 'map'; AR.render();
  });
  document.querySelectorAll('[data-buy]').forEach((el) => el.onclick = () => {
    const item = G.shop.cards[+el.dataset.buy];
    if (!item.sold && G.gold >= item.price) {
      G.gold -= item.price; item.sold = true;
      G.deck.push({ id: item.id, up: false }); AR.sfx.coin(); AR.render();
    }
  });
  document.querySelectorAll('[data-event]').forEach((el) => el.onclick = () => {
    G.event.result = G.event.def.choices[+el.dataset.event].run(G); AR.render();
  });
};

AR.bindTooltips = function bindTooltips() {
  const tip = $('tooltip');
  document.querySelectorAll('[data-tip]').forEach((el) => {
    el.onmouseenter = () => { tip.innerHTML = el.dataset.tip; tip.style.display = 'block'; };
    el.onmousemove = (ev) => {
      const r = $('stage').getBoundingClientRect(), scale = r.width / 1280;
      tip.style.left = Math.min(980, (ev.clientX - r.left) / scale + 14) + 'px';
      tip.style.top = ((ev.clientY - r.top) / scale + 16) + 'px';
    };
    el.onmouseleave = () => { tip.style.display = 'none'; };
  });
};

AR.render = function render() {
  AR.renderTopbar();
  AR.renderMapRail();
  AR.renderBoard();
  AR.renderHand();
  AR.renderOverlay();
};
