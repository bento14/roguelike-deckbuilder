// The run map: a branching road of rooms that ends a run — 9 floors of
// fights, elites, rests, shops, treasure and events, converging on the
// Ashen Saint. Generated from the run seed; the player picks the route,
// so a hurt deck detours to a rest and a strong deck hunts elites for
// relics. The map rail is always on screen: the road ahead is readable
// even mid-combat.

export const NODE_ICON = { fight: '⚔️', elite: '💀', rest: '🔥', shop: '🛒', treasure: '🎁', event: '❓', boss: '👼', start: '🚩' };
export const NODE_NAME = { fight: 'Fight', elite: 'Elite — relic!', rest: 'Rest / Upgrade', shop: 'Shop', treasure: 'Treasure', event: 'Strange Event', boss: 'THE ASHEN SAINT', start: 'You' };
export const NODE_FILL = { fight: '#7a2a3a', elite: '#8c1d0d', rest: '#b85c14', shop: '#8a6d1e', treasure: '#1e6b5a', event: '#4a2a7a', boss: '#5c0f1e', start: '#2e5a8c' };

export function generateMap(rng) {
  const rows = 9;              // floors 0..8, boss on floor 8
  const nodes = [];            // {id,row,col,x,y,kind,edges:[ids]}
  let id = 0;
  const byRow = [];
  for (let row = 0; row < rows; row++) {
    const cols = row === rows - 1 ? 1 : rng.int(2, 3);
    const rowNodes = [];
    for (let c = 0; c < cols; c++) {
      let kind = 'fight';
      if (row === rows - 1) kind = 'boss';
      else if (row === rows - 2) kind = 'rest';            // breathe before the boss
      else if (row === 0) kind = 'fight';
      else {
        const roll = rng.next();
        kind = roll < 0.46 ? 'fight' : roll < 0.60 ? 'elite' : roll < 0.72 ? 'event'
             : roll < 0.84 ? 'rest' : roll < 0.93 ? 'shop' : 'treasure';
        if (row < 3 && kind === 'elite') kind = 'fight';   // no turn-one elites
      }
      const x = cols === 1 ? 106 : 36 + c * (140 / (cols - 1));
      const y = 448 - row * 52;
      const node = { id: id++, row, col: c, x: x + rng.int(-7, 7), y, kind, edges: [], done: false };
      nodes.push(node); rowNodes.push(node);
    }
    byRow.push(rowNodes);
  }
  // Wire each node to 1-2 nodes on the next floor, guaranteeing every
  // node is reachable and every route can reach the boss.
  for (let row = 0; row < rows - 1; row++) {
    const cur = byRow[row], nxt = byRow[row + 1];
    for (const n of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
      n.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) n.edges.push(sorted[1].id);
    }
    for (const m of nxt) {
      if (!cur.some((n) => n.edges.includes(m.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        nearest.edges.push(m.id);
      }
    }
  }
  return { nodes, byRow, rows };
}

export function availableNodes(map, currentId) {
  if (currentId === null) return map.byRow[0];
  const cur = map.nodes[currentId];
  return cur.edges.map((id) => map.nodes[id]);
}
