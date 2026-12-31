export type MazeDifficulty = "easy" | "medium" | "hard";

export const DIFFICULTY_GRID_SIZE: Record<MazeDifficulty, number> = {
  easy: 11,
  medium: 17,
  hard: 25,
};

export interface MazeCell {
  x: number;
  y: number;
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

export interface GridPoint {
  x: number;
  y: number;
}

export interface GeneratedMaze {
  size: number;
  cells: MazeCell[][]; // [y][x]
  start: GridPoint;
  finish: GridPoint;
}

export type MoveDir = "up" | "right" | "down" | "left";

const DIRS: { dir: MoveDir; opp: MoveDir; dx: number; dy: number }[] = [
  { dir: "up", opp: "down", dx: 0, dy: -1 },
  { dir: "right", opp: "left", dx: 1, dy: 0 },
  { dir: "down", opp: "up", dx: 0, dy: 1 },
  { dir: "left", opp: "right", dx: -1, dy: 0 },
];

function setWall(cell: MazeCell, dir: MoveDir, value: boolean) {
  if (dir === "up") cell.top = value;
  else if (dir === "right") cell.right = value;
  else if (dir === "down") cell.bottom = value;
  else cell.left = value;
}

export function hasWall(cell: MazeCell, dir: MoveDir): boolean {
  if (dir === "up") return cell.top;
  if (dir === "right") return cell.right;
  if (dir === "down") return cell.bottom;
  return cell.left;
}

function bfsFarthest(
  cells: MazeCell[][],
  size: number,
  origin: GridPoint
): { point: GridPoint; dist: number } {
  const distGrid = Array.from({ length: size }, () =>
    new Int32Array(size).fill(-1)
  );
  const queue: GridPoint[] = [origin];
  distGrid[origin.y][origin.x] = 0;

  let farthest: GridPoint = origin;
  let maxDist = 0;
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head++];
    const curDist = distGrid[cur.y][cur.x];
    if (curDist > maxDist) {
      maxDist = curDist;
      farthest = cur;
    }

    const cell = cells[cur.y][cur.x];
    for (const d of DIRS) {
      if (hasWall(cell, d.dir)) continue;
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
      if (distGrid[ny][nx] !== -1) continue;
      distGrid[ny][nx] = curDist + 1;
      queue.push({ x: nx, y: ny });
    }
  }

  return { point: farthest, dist: maxDist };
}

/**
 * Generates a connected, 100% solvable maze via iterative Randomized DFS,
 * then places Start & Finish at the mathematically farthest pair via two-pass BFS.
 */
export function generateMaze(size: number): GeneratedMaze {
  const cells: MazeCell[][] = Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => ({
      x,
      y,
      top: true,
      right: true,
      bottom: true,
      left: true,
    }))
  );

  const visited = Array.from({ length: size }, () => new Uint8Array(size));
  const startSeedX = Math.random() < 0.5 ? 0 : size - 1;
  const startSeedY = Math.random() < 0.5 ? 0 : size - 1;

  const stack: GridPoint[] = [{ x: startSeedX, y: startSeedY }];
  visited[startSeedY][startSeedX] = 1;

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const candidates: typeof DIRS = [];

    for (const d of DIRS) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (nx >= 0 && nx < size && ny >= 0 && ny < size && !visited[ny][nx]) {
        candidates.push(d);
      }
    }

    if (candidates.length === 0) {
      stack.pop();
      continue;
    }

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const nx = cur.x + chosen.dx;
    const ny = cur.y + chosen.dy;

    setWall(cells[cur.y][cur.x], chosen.dir, false);
    setWall(cells[ny][nx], chosen.opp, false);

    visited[ny][nx] = 1;
    stack.push({ x: nx, y: ny });
  }

  // Compute farthest opposite endpoints via 2-pass BFS (tree diameter)
  const pass1 = bfsFarthest(cells, size, { x: 0, y: 0 });
  const pass2 = bfsFarthest(cells, size, pass1.point);

  return {
    size,
    cells,
    start: pass1.point,
    finish: pass2.point,
  };
}

/**
 * Shortest BFS path from `from` to `to` along open corridors (inclusive of both endpoints).
 */
export function findShortestPath(
  maze: GeneratedMaze,
  from: GridPoint,
  to: GridPoint
): GridPoint[] {
  const { size, cells } = maze;
  if (from.x === to.x && from.y === to.y) return [from];

  const parentX = Array.from({ length: size }, () =>
    new Int16Array(size).fill(-1)
  );
  const parentY = Array.from({ length: size }, () =>
    new Int16Array(size).fill(-1)
  );
  const visited = Array.from({ length: size }, () => new Uint8Array(size));

  const queue: GridPoint[] = [from];
  visited[from.y][from.x] = 1;
  let head = 0;
  let found = false;

  while (head < queue.length) {
    const cur = queue[head++];
    if (cur.x === to.x && cur.y === to.y) {
      found = true;
      break;
    }
    const cell = cells[cur.y][cur.x];
    for (const d of DIRS) {
      if (hasWall(cell, d.dir)) continue;
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
      if (visited[ny][nx]) continue;
      visited[ny][nx] = 1;
      parentX[ny][nx] = cur.x;
      parentY[ny][nx] = cur.y;
      queue.push({ x: nx, y: ny });
    }
  }

  if (!found) return [];

  const path: GridPoint[] = [];
  let cx = to.x;
  let cy = to.y;
  while (cx !== -1 && cy !== -1) {
    path.push({ x: cx, y: cy });
    if (cx === from.x && cy === from.y) break;
    const px = parentX[cy][cx];
    const py = parentY[cy][cx];
    cx = px;
    cy = py;
  }
  path.reverse();
  return path;
}
