/* run-map.js — the branching 9-floor road up the reliquary.
   Floors 1..8 branch 2-3 wide; floor 9 is the Ashen Saint. */
'use strict';

AR.NODE_ART = { fight: '⚔️', elite: '💀', rest: '🔥', shop: '🛒', treasure: '🎁', event: '❓', boss: '😇', start: '🚪' };
AR.NODE_NAME = { fight: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop', treasure: 'Treasure', event: 'Event', boss: 'The Ashen Saint' };
AR.ROOM_HINT = {
  fight: 'Win gold, draft 1 of 3 cards', elite: 'Hard fight — guards a relic',
  rest: 'Heal 30% or forge an upgrade', shop: 'Spend gold on cards & wine',
  treasure: 'Free gold, maybe a relic', event: 'A strange choice awaits',
  boss: 'The run ends here — one way or another',
};

AR.buildMap = function buildMap(rng) {
  const floors = [];
  const widthPlan = [2, 3, 2, 3, 2, 3, 2, 2, 1];
  for (let f = 0; f < 9; f++) {
    const floor = [];
    for (let i = 0; i < widthPlan[f]; i++) {
      let type;
      if (f === 8) type = 'boss';
      else if (f === 0) type = 'fight';
      else if (f === 7) type = rng.pick(['rest', 'rest', 'shop']);
      else {
        const roll = rng.next();
        type = roll < 0.42 ? 'fight' : roll < 0.56 ? 'elite' : roll < 0.68 ? 'event'
          : roll < 0.80 ? 'rest' : roll < 0.90 ? 'shop' : 'treasure';
      }
      floor.push({ floor: f + 1, col: i, type, id: `f${f + 1}c${i}`, next: [] });
    }
    floors.push(floor);
  }
  // link each node to 1-2 nodes on the next floor, guaranteeing reachability
  for (let f = 0; f < 8; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    cur.forEach((node, i) => {
      const near = nxt.filter((n, j) => Math.abs(j - i * (nxt.length - 1) / Math.max(1, cur.length - 1)) <= 1.01);
      node.next = [rng.pick(near).id];
      if (near.length > 1 && rng.chance(0.45)) {
        const extra = rng.pick(near).id;
        if (!node.next.includes(extra)) node.next.push(extra);
      }
    });
    nxt.forEach((n) => { // every next node reachable from somewhere
      if (!cur.some((c) => c.next.includes(n.id))) rng.pick(cur).next.push(n.id);
    });
  }
  const byId = {};
  floors.flat().forEach((n) => { byId[n.id] = n; });
  return { floors, byId };
};

AR.nodeXY = function nodeXY(node, floorWidth) {
  const x = floorWidth === 1 ? 106 : 36 + node.col * (140 / (floorWidth - 1));
  const y = 492 - (node.floor - 1) * 57;
  return { x, y };
};
