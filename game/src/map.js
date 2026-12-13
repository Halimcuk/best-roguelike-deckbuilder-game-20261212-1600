// Branching room map: 7 columns of rooms per act plus a boss at the end of the run's climb.
// Every column links forward to nearby rooms, so each run is a real route choice.
export const NODE_TYPES = {
  combat: { icon: '⚔️', label: 'Combat' },
  elite: { icon: '💀', label: 'Elite' },
  rest: { icon: '🔥', label: 'Rest' },
  shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '❓', label: 'Event' },
  treasure: { icon: '💎', label: 'Treasure' },
  boss: { icon: '👑', label: 'BOSS' },
};
export function generateActMap(rng, actIndex) {
  const columns = 7;
  const nodes = [];
  // A guaranteed spread of room kinds, shuffled by the run seed, so every map offers choices.
  const bag = rng.shuffle(['combat', 'combat', 'elite', 'rest', 'shop', 'event', 'treasure', 'combat', 'elite', 'rest', 'event', 'combat', 'shop', 'combat']);
  let bagAt = 0;
  for (let col = 0; col < columns; col++) {
    const rows = col === 0 ? 3 : rng.int(3, 4);
    for (let row = 0; row < rows; row++) {
      let type;
      if (col === 0) type = 'combat';
      else if (col === 3 && row === 0) type = 'treasure';
      else if (col === 6 && row === 0) type = 'rest';
      else type = bag[bagAt++ % bag.length];
      nodes.push({ id: `a${actIndex}c${col}r${row}`, col, row, rows, type, next: [], visited: false });
    }
  }
  const boss = { id: `a${actIndex}boss`, col: columns, row: 0, rows: 1, type: 'boss', next: [], visited: false };
  nodes.push(boss);
  const byCol = (c) => nodes.filter((n) => n.col === c);
  for (let col = 0; col < columns; col++) {
    const here = byCol(col); const ahead = byCol(col + 1);
    for (const node of here) {
      const sorted = ahead.slice().sort((a, b) => Math.abs(a.row / Math.max(1, a.rows - 1) - node.row / Math.max(1, node.rows - 1)) - Math.abs(b.row / Math.max(1, b.rows - 1) - node.row / Math.max(1, node.rows - 1)));
      const links = col === columns - 1 ? sorted : sorted.slice(0, rng.chance(0.55) ? 2 : 1);
      node.next = [...new Set(links.map((n) => n.id))];
    }
    // No orphan rooms: every room ahead keeps at least one path into it.
    for (const target of ahead) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.row - target.row) - Math.abs(b.row - target.row))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { nodes, bossId: boss.id };
}
export function nodeById(map, id) { return map.nodes.find((n) => n.id === id); }
export function reachableNodes(map, currentId) {
  if (!currentId) return map.nodes.filter((n) => n.col === 0);
  const current = nodeById(map, currentId);
  return current ? current.next.map((id) => nodeById(map, id)).filter(Boolean) : [];
}
