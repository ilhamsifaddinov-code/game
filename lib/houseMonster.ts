import * as THREE from "three";
import { HOUSE_WALLS, WALL_THICKNESS } from "./housePlan";
import type { AABB } from "./housePhysics";

// ============================================================================
// ARTICULATED TALL PALE-ASH / CHARCOAL LONG-ARMED MONSTER (~2.05m TALL)
// ============================================================================
export type MonsterAnimMode = "patrol" | "tilt_stop" | "chase" | "eat" | "jumpscare";

export interface HorrorMonsterController {
  group: THREE.Group;
  animate: (dt: number, mode: MonsterAnimMode, timeSec: number) => void;
}

export function createHorrorMonster(): HorrorMonsterController {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  const charcoalMat = new THREE.MeshStandardMaterial({
    color: "#111317",
    roughness: 0.88,
    metalness: 0.05,
  });
  const paleAshMat = new THREE.MeshStandardMaterial({
    color: "#AEB5BD",
    roughness: 0.78,
  });
  const clawMat = new THREE.MeshStandardMaterial({
    color: "#09090B",
    roughness: 0.4,
    metalness: 0.25,
  });
  const eyeGlowMat = new THREE.MeshStandardMaterial({
    color: "#FEF3C7",
    emissive: "#FDE68A",
    emissiveIntensity: 1.9,
  });
  const socketMat = new THREE.MeshStandardMaterial({
    color: "#050507",
    roughness: 0.95,
  });

  // Hip pivot at y = 0.92
  const makeLeg = (offsetX: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(offsetX, 0.92, 0);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.13), charcoalMat);
    upper.position.set(0, -0.24, 0);
    upper.castShadow = true;
    pivot.add(upper);

    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.44, 0.11), paleAshMat);
    lower.position.set(0, -0.68, 0.01);
    lower.castShadow = true;
    pivot.add(lower);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.22), charcoalMat);
    foot.position.set(0, -0.89, -0.04);
    pivot.add(foot);

    root.add(pivot);
    return pivot;
  };

  const legL = makeLeg(-0.11);
  const legR = makeLeg(0.11);

  // Upper body pivot (allows hunched lean / crouch eating)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.92, 0);
  root.add(torsoPivot);

  // Gaunt skinny elongated torso (y = 0 .. 0.84 -> world 0.92 .. 1.76)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.82, 0.17), charcoalMat);
  torso.position.set(0, 0.41, 0);
  torso.castShadow = true;
  torsoPivot.add(torso);

  // Sickly pale-ash chest & rib patches so flashlight catches eerily
  const chestPatch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.185), paleAshMat);
  chestPatch.position.set(0, 0.48, 0);
  torsoPivot.add(chestPatch);

  for (let r = 0; r < 3; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.195), charcoalMat);
    rib.position.set(0, 0.34 + r * 0.11, 0);
    torsoPivot.add(rib);
  }

  // Broad gaunt shoulder bar
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.13, 0.18), charcoalMat);
  shoulders.position.set(0, 0.77, 0);
  shoulders.castShadow = true;
  torsoPivot.add(shoulders);

  // Disproportionately LONG dangling arms reaching past knees (~1.16m total length!)
  const makeLongArm = (offsetX: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(offsetX, 0.78, 0);

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.56, 0.10), charcoalMat);
    upperArm.position.set(0, -0.28, 0);
    upperArm.castShadow = true;
    pivot.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.56, 0.09), paleAshMat);
    forearm.position.set(0, -0.82, -0.02);
    forearm.castShadow = true;
    pivot.add(forearm);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.08), paleAshMat);
    palm.position.set(0, -1.12, -0.03);
    pivot.add(palm);

    // Long sharp black claw fingers
    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.16, 5), clawMat);
      claw.rotation.x = Math.PI;
      claw.position.set(c * 0.026, -1.24, -0.04);
      pivot.add(claw);
    }

    torsoPivot.add(pivot);
    return pivot;
  };

  const armL = makeLongArm(-0.29);
  const armR = makeLongArm(0.29);

  // Skull-like head (~1.84 .. 2.06m top) facing -Z
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.96, -0.02);
  torsoPivot.add(headPivot);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), paleAshMat);
  head.castShadow = true;
  headPivot.add(head);

  // Dark skull crown & cheek shading
  const skullCap = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.11, 0.295), charcoalMat);
  skullCap.position.set(0, 0.12, 0.01);
  headPivot.add(skullCap);

  // HUGE hollow-rimmed glowing white/pale-amber eyes on -Z face
  for (const ex of [-0.072, 0.072]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.02), socketMat);
    rim.position.set(ex, 0.03, -0.138);
    headPivot.add(rim);

    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.052, 0.026), eyeGlowMat);
    glow.position.set(ex, 0.03, -0.142);
    headPivot.add(glow);
  }

  // Dark thin creepy grin
  const grin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.02), socketMat);
  grin.position.set(0, -0.095, -0.138);
  headPivot.add(grin);
  for (const tx of [-0.055, -0.02, 0.02, 0.055]) {
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.045, 0.024), socketMat);
    notch.position.set(tx, -0.095, -0.14);
    headPivot.add(notch);
  }

  let walkPhase = 0;

  return {
    group,
    animate: (dt: number, mode: MonsterAnimMode, timeSec: number) => {
      const damp = Math.min(1, dt * 10);

      if (mode === "patrol") {
        walkPhase += dt * 5.2;
        const sw = Math.sin(walkPhase) * 0.42;
        root.position.y += (0 - root.position.y) * damp;
        torsoPivot.rotation.x += (0.14 - torsoPivot.rotation.x) * damp;
        legL.rotation.x = sw;
        legR.rotation.x = -sw;
        armL.rotation.x = -sw * 0.55 + 0.12;
        armR.rotation.x = sw * 0.55 + 0.12;
        armL.rotation.z = -0.06;
        armR.rotation.z = 0.06;
        headPivot.rotation.z += (Math.sin(timeSec * 1.4) * 0.08 - headPivot.rotation.z) * damp;
        headPivot.rotation.x += (0.05 - headPivot.rotation.x) * damp;
        eyeGlowMat.emissiveIntensity = 1.65;
      } else if (mode === "tilt_stop") {
        // Creepily pauses and tilts head ~28° sideways!
        root.position.y += (0 - root.position.y) * damp;
        torsoPivot.rotation.x += (0.06 - torsoPivot.rotation.x) * damp;
        legL.rotation.x += (0 - legL.rotation.x) * damp;
        legR.rotation.x += (0 - legR.rotation.x) * damp;
        armL.rotation.x += (0.18 - armL.rotation.x) * damp;
        armR.rotation.x += (0.18 - armR.rotation.x) * damp;
        headPivot.rotation.z += (0.49 - headPivot.rotation.z) * Math.min(1, dt * 4.5);
        eyeGlowMat.emissiveIntensity = 2.4 + Math.sin(timeSec * 10) * 0.4;
      } else if (mode === "chase") {
        walkPhase += dt * 11.5;
        const sw = Math.sin(walkPhase) * 0.65;
        root.position.y += (0 - root.position.y) * damp;
        torsoPivot.rotation.x += (0.28 - torsoPivot.rotation.x) * damp;
        legL.rotation.x = sw;
        legR.rotation.x = -sw;
        // Rapid twitchy claw-reaching arms
        armL.rotation.x = 0.95 + Math.sin(timeSec * 16) * 0.25;
        armR.rotation.x = 0.95 + Math.cos(timeSec * 16) * 0.25;
        armL.rotation.z = -0.14;
        armR.rotation.z = 0.14;
        headPivot.rotation.z += (Math.sin(timeSec * 18) * 0.12 - headPivot.rotation.z) * damp;
        headPivot.rotation.x += (-0.18 - headPivot.rotation.x) * damp;
        eyeGlowMat.emissiveIntensity = 2.6;
      } else if (mode === "eat") {
        // Crouched eating motion over the oshxona stove food plate
        root.position.y += (-0.42 - root.position.y) * damp;
        torsoPivot.rotation.x += (0.68 - torsoPivot.rotation.x) * damp;
        legL.rotation.x += (-0.35 - legL.rotation.x) * damp;
        legR.rotation.x += (-0.35 - legR.rotation.x) * damp;
        armL.rotation.x = 0.72 + Math.sin(timeSec * 6.5) * 0.28;
        armR.rotation.x = 0.72 + Math.cos(timeSec * 6.5) * 0.28;
        headPivot.rotation.x = 0.22 + Math.sin(timeSec * 7.0) * 0.18;
        headPivot.rotation.z += (0 - headPivot.rotation.z) * damp;
        eyeGlowMat.emissiveIntensity = 1.2;
      } else {
        // Jumpscare lunge pose
        root.position.y = 0;
        torsoPivot.rotation.x = 0.12;
        legL.rotation.x = 0;
        legR.rotation.x = 0;
        armL.rotation.x = 1.35 + Math.sin(timeSec * 22) * 0.2;
        armR.rotation.x = 1.35 - Math.sin(timeSec * 22) * 0.2;
        armL.rotation.z = -0.25;
        armR.rotation.z = 0.25;
        headPivot.rotation.z = Math.sin(timeSec * 24) * 0.15;
        eyeGlowMat.emissiveIntensity = 3.2;
      }
    },
  };
}

// ============================================================================
// WAYPOINT PATROL GRAPH ACROSS ALL 10 ROOMS (ZERO WALL CLIPPING)
// ============================================================================
export interface WaypointNode {
  id: string;
  x: number;
  z: number;
  roomId: string;
  neighbors: string[];
}

export const PATROL_WAYPOINTS: WaypointNode[] = [
  { id: "daliz_south", x: 9.3, z: 9.0, roomId: "daliz", neighbors: ["daliz_east_step", "daliz_gate"] },
  { id: "daliz_gate", x: 9.3, z: 10.1, roomId: "daliz", neighbors: ["daliz_south"] },
  { id: "daliz_east_step", x: 11.55, z: 6.55, roomId: "daliz", neighbors: ["daliz_south", "daliz_landing"] },
  {
    id: "daliz_landing",
    x: 11.55,
    z: 5.45,
    roomId: "daliz",
    neighbors: ["daliz_east_step", "daliz_tapchan", "oshxona_door", "shay_door"],
  },
  { id: "daliz_tapchan", x: 8.8, z: 5.55, roomId: "daliz", neighbors: ["daliz_landing", "karidor_arch"] },
  { id: "karidor_arch", x: 6.4, z: 5.45, roomId: "karidor", neighbors: ["daliz_tapchan", "karidor_mid"] },
  {
    id: "karidor_mid",
    x: 4.05,
    z: 5.45,
    roomId: "karidor",
    neighbors: ["karidor_arch", "karidor_west", "room1_door", "room2_door"],
  },
  { id: "karidor_west", x: 1.6, z: 5.45, roomId: "karidor", neighbors: ["karidor_mid"] },
  { id: "room1_door", x: 4.0, z: 4.4, roomId: "room-1", neighbors: ["karidor_mid", "room1_center"] },
  { id: "room1_center", x: 3.1, z: 2.3, roomId: "room-1", neighbors: ["room1_door"] },
  { id: "room2_door", x: 4.1, z: 6.5, roomId: "room-2", neighbors: ["karidor_mid", "room2_center"] },
  { id: "room2_center", x: 3.3, z: 8.8, roomId: "room-2", neighbors: ["room2_door"] },
  { id: "oshxona_door", x: 11.02, z: 4.4, roomId: "oshxona", neighbors: ["daliz_landing", "oshxona_alcove"] },
  {
    id: "oshxona_alcove",
    x: 10.95,
    z: 3.3,
    roomId: "oshxona",
    neighbors: ["oshxona_door", "hammom_door", "oshxona_center"],
  },
  { id: "hammom_door", x: 10.9, z: 2.3, roomId: "hammom", neighbors: ["oshxona_alcove", "hammom_center"] },
  { id: "hammom_center", x: 10.65, z: 1.35, roomId: "hammom", neighbors: ["hammom_door"] },
  {
    id: "oshxona_center",
    x: 7.75,
    z: 2.55,
    roomId: "oshxona",
    neighbors: ["oshxona_alcove", "oshxona_stove"],
  },
  { id: "oshxona_stove", x: 7.55, z: 0.78, roomId: "oshxona", neighbors: ["oshxona_center"] },
  {
    id: "shay_door",
    x: 12.2,
    z: 5.55,
    roomId: "shay-zona",
    neighbors: ["daliz_landing", "shay_corridor"],
  },
  {
    id: "shay_corridor",
    x: 13.1,
    z: 5.85,
    roomId: "shay-zona",
    neighbors: ["shay_door", "shay_north", "shay_east_hall", "zal_door"],
  },
  { id: "shay_north", x: 13.1, z: 2.4, roomId: "shay-zona", neighbors: ["shay_corridor"] },
  {
    id: "shay_east_hall",
    x: 15.5,
    z: 6.0,
    roomId: "shay-zona",
    neighbors: ["shay_corridor", "room3_door"],
  },
  { id: "room3_door", x: 17.2, z: 5.99, roomId: "room-3", neighbors: ["shay_east_hall", "room3_center"] },
  { id: "room3_center", x: 19.1, z: 4.5, roomId: "room-3", neighbors: ["room3_door", "room3_north"] },
  { id: "room3_north", x: 19.1, z: 2.2, roomId: "room-3", neighbors: ["room3_center"] },
  { id: "zal_door", x: 13.1, z: 6.7, roomId: "zal", neighbors: ["shay_corridor", "zal_west"] },
  { id: "zal_west", x: 14.3, z: 8.85, roomId: "zal", neighbors: ["zal_door", "zal_east"] },
  { id: "zal_east", x: 18.6, z: 8.85, roomId: "zal", neighbors: ["zal_west"] },
];

const WAYPOINT_MAP = new Map<string, WaypointNode>(
  PATROL_WAYPOINTS.map((n) => [n.id, n])
);

export function findNearestWaypointId(x: number, z: number): string {
  let bestId = PATROL_WAYPOINTS[0].id;
  let bestD = Infinity;
  for (const w of PATROL_WAYPOINTS) {
    const d = (x - w.x) * (x - w.x) + (z - w.z) * (z - w.z);
    if (d < bestD) {
      bestD = d;
      bestId = w.id;
    }
  }
  return bestId;
}

export function findWaypointPath(startId: string, goalId: string): WaypointNode[] {
  if (startId === goalId) {
    const n = WAYPOINT_MAP.get(goalId);
    return n ? [n] : [];
  }
  const queue: string[] = [startId];
  const parent = new Map<string, string | null>([[startId, null]]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === goalId) break;
    const node = WAYPOINT_MAP.get(cur);
    if (!node) continue;
    for (const nb of node.neighbors) {
      if (!parent.has(nb)) {
        parent.set(nb, cur);
        queue.push(nb);
      }
    }
  }

  if (!parent.has(goalId)) return [];
  const path: WaypointNode[] = [];
  let cur: string | null = goalId;
  while (cur) {
    const node = WAYPOINT_MAP.get(cur);
    if (node) path.push(node);
    cur = parent.get(cur) ?? null;
  }
  path.reverse();
  if (path.length > 1 && path[0].id === startId) {
    path.shift();
  }
  return path;
}

// ============================================================================
// SOLID WALL RAYCAST FOR LINE OF SIGHT
// ============================================================================
function buildSolidWallBoxes(): AABB[] {
  const boxes: AABB[] = [];
  const halfT = WALL_THICKNESS / 2;

  for (const wall of HOUSE_WALLS) {
    const sorted = [...wall.openings].sort((a, b) => a.from - b.from);
    let cursor = wall.start;

    const push = (from: number, to: number) => {
      if (to - from <= 0.01) return;
      if (wall.axis === "x") {
        boxes.push({
          minX: from - halfT,
          maxX: to + halfT,
          minZ: wall.fixed - halfT,
          maxZ: wall.fixed + halfT,
        });
      } else {
        boxes.push({
          minX: wall.fixed - halfT,
          maxX: wall.fixed + halfT,
          minZ: from - halfT,
          maxZ: to + halfT,
        });
      }
    };

    for (const op of sorted) {
      if (op.from > cursor) push(cursor, op.from);
      if (op.kind !== "arch" && op.kind !== "door") {
        push(op.from, op.to);
      }
      cursor = Math.max(cursor, op.to);
    }
    if (cursor < wall.end) push(cursor, wall.end);
  }
  return boxes;
}

const SOLID_LOS_WALLS = buildSolidWallBoxes();

export function hasClearLineOfSight(
  ax: number,
  az: number,
  bx: number,
  bz: number
): boolean {
  const dist = Math.hypot(bx - ax, bz - az);
  if (dist < 0.25) return true;
  const steps = Math.ceil(dist / 0.16);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = ax + (bx - ax) * t;
    const z = az + (bz - az) * t;
    for (let j = 0; j < SOLID_LOS_WALLS.length; j++) {
      const w = SOLID_LOS_WALLS[j];
      if (x >= w.minX && x <= w.maxX && z >= w.minZ && z <= w.maxZ) {
        return false;
      }
    }
  }
  return true;
}
