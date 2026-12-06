export function mazeEnds(grid) {
  let start = null;
  let end = null;
  grid.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === 'S') start = { x, y };
      if (ch === 'E') end = { x, y };
    });
  });
  return { start, end };
}

export function walkable(grid, x, y) {
  const ch = grid[y]?.[x];
  return ch === ' ' || ch === 'S' || ch === 'E';
}

export function shortestPath(grid) {
  const { start, end } = mazeEnds(grid);
  if (!start || !end) return null;
  const queue = [[start]];
  const seen = new Set([`${start.x},${start.y}`]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length) {
    const path = queue.shift();
    const cur = path[path.length - 1];
    if (cur.x === end.x && cur.y === end.y) return path;
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const key = `${nx},${ny}`;
      if (seen.has(key) || !walkable(grid, nx, ny)) continue;
      seen.add(key);
      queue.push([...path, { x: nx, y: ny }]);
    }
  }
  return null;
}
