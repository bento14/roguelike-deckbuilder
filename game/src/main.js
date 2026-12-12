/* main.js — boot, stage scaling, keyboard input, screenshot staging.
   ?seed=<word> replays a run; ?shot=cover|map|reward|boss deals a real
   mid-run position (same engine, same render) for screenshots. */
'use strict';

AR.fitStage = function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
};
addEventListener('resize', AR.fitStage);

AR.bindKeys = function bindKeys() {
  addEventListener('keydown', (ev) => {
    const G = AR.G, key = ev.key.toLowerCase();
    if (key === 'escape') { G.deckView = false; if (G.combat) G.combat.selected = -1; AR.render(); }
    else if (key === 'd') { G.deckView = !G.deckView; AR.render(); }
    else if (key === 'e') AR.endTurn();
    else if (/^[1-9]$/.test(key)) {
      const el = document.querySelector(`[data-hand="${+key - 1}"]`);
      if (el) el.click();
    }
  });
};

/* Walk a real path through the generated map to the given floor. */
AR.pathToFloor = function pathToFloor(floor, wantType) {
  const G = AR.G;
  const queue = G.map.floors[0].map((n) => [n]);
  while (queue.length) {
    const path = queue.shift(), last = path[path.length - 1];
    if (last.floor === floor && (!wantType || last.type === wantType)) return path;
    if (last.floor < floor) for (const id of last.next) queue.push([...path, G.map.byId[id]]);
  }
  return G.map.floors[0].slice(0, 1);
};

AR.stageMidRun = function stageMidRun(floor, wantType) {
  const G = AR.G;
  const path = AR.pathToFloor(floor, wantType);
  G.visited = path.map((n) => n.id);
  G.posId = path[path.length - 1].id;
  G.floor = floor;
  G.maxHp = 82; G.hp = 56; G.gold = 143;
  G.relics = ['ember_charm', 'iron_rosary', 'pilgrim_boots'];
  G.potions = ['fire', 'block', null];
  G.deck = [
    { id: 'cinder_strike', up: true }, { id: 'cinder_strike', up: false },
    { id: 'ash_guard', up: true }, { id: 'ash_guard', up: false }, { id: 'kindle', up: true },
    { id: 'twin_fangs', up: false }, { id: 'pyre_blade', up: true }, { id: 'crack_armor', up: false },
    { id: 'ember_toss', up: false }, { id: 'bastion', up: false }, { id: 'furnace_heart', up: false },
    { id: 'sap_strength', up: false }, { id: 'flurry', up: false }, { id: 'stoke', up: false },
  ];
  G.stats = { fights: 6, elites: 1, cardsPlayed: 41, damageDealt: 312, goldEarned: 268 };
};

AR.stageShot = function stageShot(shot) {
  const G = AR.G;
  if (shot === 'map') {
    AR.stageMidRun(3);
    G.screen = 'map';
  } else if (shot === 'reward') {
    AR.stageMidRun(5);
    G.reward = { cards: ['reliquary_nova', 'leech_brand', 'sweeping_ash'], gold: 24, relic: null, kind: 'fight' };
    G.screen = 'reward';
  } else if (shot === 'boss') {
    AR.stageMidRun(9, 'boss');
    G.relics.push('war_banner'); G.hp = 41;
    AR.startCombat('boss');
    const c = G.combat, saint = c.enemies[0];
    saint.hp = 112; saint.ember = 6; saint.vuln = 2; saint.moveIdx = 2; // 5×3 intent
    c.block = 12; c.str = 2; c.turn = 4; c.energy = 3;
    c.hand = [{ id: 'final_verdict', up: true }, { id: 'ashfall', up: false },
      { id: 'twin_fangs', up: true }, { id: 'sanctuary', up: false }, { id: 'ember_toss', up: true }];
    c.draw = G.deck.slice(0, 7); c.discard = G.deck.slice(7, 11);
    c.log = ['Played <b>Kindle+</b> on The Ashen Saint.', '🔥 Ember burns the Saint for 7.',
      'The Saint curses you (2 Weak).', '— Turn 4 —'];
  } else { // cover: mid-run combat, everything on screen at once
    AR.stageMidRun(4);
    AR.startCombat('fight');
    const c = G.combat;
    c.enemies = [AR.makeEnemy('rust_knight'), AR.makeEnemy('grave_acolyte')];
    c.enemies[0].hp = 31; c.enemies[0].ember = 4; c.enemies[0].vuln = 2; c.enemies[0].moveIdx = 2; // 13 attack
    c.enemies[1].hp = 26; c.enemies[1].weak = 1; c.enemies[1].moveIdx = 1; // vulnerable curse
    c.block = 9; c.str = 1; c.turn = 3; c.energy = 3;
    c.hand = [{ id: 'pyre_blade', up: true }, { id: 'twin_fangs', up: false },
      { id: 'ash_guard', up: true }, { id: 'crack_armor', up: false }, { id: 'ember_toss', up: false }];
    c.draw = G.deck.slice(0, 6); c.discard = G.deck.slice(6, 9);
    c.log = ['Played <b>Kindle+</b> on Rust Knight.', '🔥 Rust Knight burns for 5 Ember.',
      'Grave Acolyte guards (+10 Block).', '— Turn 3 —'];
  }
  AR.render();
};

AR.boot = function boot() {
  AR.newRun(AR.seedFromUrl());
  AR.fitStage();
  AR.bindKeys();
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) AR.stageShot(shot);
  else AR.render();
};
AR.boot();
