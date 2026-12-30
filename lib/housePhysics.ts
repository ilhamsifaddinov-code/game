import {
  HOUSE_DEPTH,
  HOUSE_ROOMS,
  HOUSE_WALLS,
  HOUSE_WIDTH,
  WALL_THICKNESS,
} from "./housePlan";

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface RoomDetectInfo {
  id: string;
  label: string;
  surface: "tile" | "carpet" | "wood";
}

export const PLAYER_RADIUS = 0.22;

const HALF_T = WALL_THICKNESS / 2;

function buildWallColliders(): AABB[] {
  const boxes: AABB[] = [];

  for (const wall of HOUSE_WALLS) {
    const sorted = [...wall.openings].sort((a, b) => a.from - b.from);
    let cursor = wall.start;

    const pushSpan = (from: number, to: number) => {
      if (to - from <= 0.01) return;
      if (wall.axis === "x") {
        boxes.push({
          minX: from - HALF_T,
          maxX: to + HALF_T,
          minZ: wall.fixed - HALF_T,
          maxZ: wall.fixed + HALF_T,
        });
      } else {
        boxes.push({
          minX: wall.fixed - HALF_T,
          maxX: wall.fixed + HALF_T,
          minZ: from - HALF_T,
          maxZ: to + HALF_T,
        });
      }
    };

    for (const op of sorted) {
      if (op.from > cursor) {
        pushSpan(cursor, op.from);
      }
      const isPassable = op.kind === "arch" || op.kind === "door";
      if (!isPassable) {
        pushSpan(op.from, op.to);
      }
      cursor = Math.max(cursor, op.to);
    }

    if (cursor < wall.end) {
      pushSpan(cursor, wall.end);
    }
  }

  // Daliz tapchan railings:
  // West (x=6.4) archway to karidor is WIDE OPEN (2-step stairs down into karidor)!
  // Front railing along z=6.92 (x [6.4, 11.05]) + East return x=11.02 (z [6.15, 6.95])
  boxes.push({ minX: 6.4, maxX: 11.06, minZ: 6.86, maxZ: 6.98 });
  boxes.push({ minX: 10.97, maxX: 11.08, minZ: 6.14, maxZ: 6.98 });

  // Shay zona west railing (x=14.04) split around central step-in gap z [2.1, 3.3]
  boxes.push({ minX: 13.98, maxX: 14.10, minZ: 0.0, maxZ: 2.1 });
  boxes.push({ minX: 13.98, maxX: 14.10, minZ: 3.3, maxZ: 5.4 });
  // Shay zona south railing (z=5.36)
  boxes.push({ minX: 13.98, maxX: 17.20, minZ: 5.30, maxZ: 5.42 });

  return boxes;
}

const STATIC_COLLIDERS: AABB[] = buildWallColliders();

export function resolvePlayerCollision(
  x: number,
  z: number,
  radius: number,
  closedDoorBoxes: AABB[]
): { x: number; z: number } {
  let px = Math.max(radius + 0.08, Math.min(HOUSE_WIDTH - radius - 0.08, x));
  let pz = Math.max(radius + 0.08, Math.min(HOUSE_DEPTH - radius - 0.08, z));

  const allBoxes =
    closedDoorBoxes.length > 0
      ? [...STATIC_COLLIDERS, ...closedDoorBoxes]
      : STATIC_COLLIDERS;

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < allBoxes.length; i++) {
      const b = allBoxes[i];
      const closestX = Math.max(b.minX, Math.min(px, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(pz, b.maxZ));
      const dx = px - closestX;
      const dz = pz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          px += (dx / dist) * push;
          pz += (dz / dist) * push;
        } else {
          const penLeft = px - b.minX;
          const penRight = b.maxX - px;
          const penTop = pz - b.minZ;
          const penBot = b.maxZ - pz;
          const minPen = Math.min(penLeft, penRight, penTop, penBot);
          if (minPen === penLeft) px = b.minX - radius;
          else if (minPen === penRight) px = b.maxX + radius;
          else if (minPen === penTop) pz = b.minZ - radius;
          else pz = b.maxZ + radius;
        }
      }
    }
  }

  return {
    x: Math.max(radius + 0.08, Math.min(HOUSE_WIDTH - radius - 0.08, px)),
    z: Math.max(radius + 0.08, Math.min(HOUSE_DEPTH - radius - 0.08, pz)),
  };
}

export function getTapchanSurfaceY(x: number, z: number): number {
  // West Wing (room 1, karidor, room 2) is completely flat and flush with Daliz tapchan at +0.45m!
  if (x >= 0.0 && x <= 6.4) {
    return 0.45;
  }

  // Daliz raised tapchan: x [6.4, 11.05], z [4.4, 6.95]
  if (x >= 6.4 && x <= 11.05 && z >= 4.4 && z <= 6.95) {
    return 0.45;
  }

  // Daliz East wooden step-up landing: x [11.05, 12.2], z [4.4, 6.95]
  if (x > 11.05 && x <= 12.2 && z >= 4.4 && z <= 6.2) {
    return 0.30;
  }
  if (x > 11.05 && x <= 12.2 && z > 6.2 && z <= 6.95) {
    return 0.15;
  }

  // Shay zona raised tapchan: x [14.0, 17.2], z [0.0, 5.4]
  if (x >= 14.0 && x <= 17.2 && z >= 0.0 && z <= 5.4) {
    return 0.45;
  }
  // Shay zona central step-in tread: x [13.62, 14.0], z [2.1, 3.3]
  if (x >= 13.62 && x < 14.0 && z >= 2.1 && z <= 3.3) {
    return 0.24;
  }

  return 0.0;
}

const ROOM_META: Record<string, { label: string; surface: "tile" | "carpet" | "wood" }> = {
  daliz: { label: "Dahliz", surface: "tile" },
  oshxona: { label: "Oshxona", surface: "wood" },
  hammom: { label: "Hammom", surface: "tile" },
  karidor: { label: "Karidor", surface: "carpet" },
  "room-1": { label: "Room 1", surface: "carpet" },
  "room-2": { label: "Room 2", surface: "wood" },
  "shay-zona": { label: "Shay zona", surface: "carpet" },
  "shay-zona-base": { label: "Shay zona", surface: "carpet" },
  "room-3": { label: "Room 3", surface: "carpet" },
  zal: { label: "Zal", surface: "carpet" },
};

export function detectRoomInfo(x: number, z: number): RoomDetectInfo {
  for (const room of HOUSE_ROOMS) {
    for (const r of room.rects) {
      if (x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) {
        const meta = ROOM_META[room.id] ?? { label: room.lines[0] ?? "Uy", surface: "tile" };
        return {
          id: room.id === "shay-zona-base" ? "shay-zona" : room.id,
          label: meta.label,
          surface: meta.surface,
        };
      }
    }
  }
  return { id: "daliz", label: "Dahliz", surface: "tile" };
}

export function clampCameraPoint(
  originX: number,
  originZ: number,
  desiredX: number,
  desiredZ: number
): { x: number; z: number } {
  const steps = 12;
  const dx = desiredX - originX;
  const dz = desiredZ - originZ;
  let safeX = originX;
  let safeZ = originZ;

  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const tx = originX + dx * t;
    const tz = originZ + dz * t;

    if (tx < 0.16 || tx > HOUSE_WIDTH - 0.16 || tz < 0.16 || tz > HOUSE_DEPTH - 0.16) {
      break;
    }

    let hit = false;
    for (let i = 0; i < STATIC_COLLIDERS.length; i++) {
      const b = STATIC_COLLIDERS[i];
      if (tx >= b.minX - 0.12 && tx <= b.maxX + 0.12 && tz >= b.minZ - 0.12 && tz <= b.maxZ + 0.12) {
        hit = true;
        break;
      }
    }
    if (hit) break;
    safeX = tx;
    safeZ = tz;
  }

  return { x: safeX, z: safeZ };
}
