export interface OpsBoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface OpsBuildingDef extends OpsBoxCollider {
  id: string;
  height: number;
  wallColor: string;
  roofColor: string;
  windowColor: string;
  landmarkTag?: "uy" | "dokon" | "maktab" | "shifoxona" | "fabrika" | "mall" | "silo";
}

export interface RouteWaypoint {
  id: string;
  x: number;
  z: number;
  landmarkId?:
    | "uy"
    | "dokon"
    | "maktab"
    | "koprik"
    | "tower"
    | "shifoxona"
    | "fabrika"
    | "blokpost"
    | "baza";
  waitAtAmbushId?: string;
  waitForElevator?: boolean;
  triggerTowerHorde?: boolean;
  calloutKey?:
    | "start"
    | "blockedTurnRight"
    | "alleyTurnLeft"
    | "maktab"
    | "fabrika"
    | "towerHorde"
    | "shifoxona"
    | "blokpost"
    | "baza";
}

export interface AmbushZone {
  id: string;
  centerX: number;
  centerZ: number;
  triggerDist: number;
  spawns: { x: number; z: number }[];
}

export interface BurningCarDef {
  x: number;
  z: number;
  rotY: number;
  color: string;
  burning: boolean;
}

export interface BusDef {
  x: number;
  z: number;
  rotY: number;
}

export interface BaseGuardDef {
  x: number;
  z: number;
  yaw: number;
  variant: "guard" | "crew" | "briefing";
}

export interface BasePatrolDef {
  points: { x: number; z: number }[];
}

export interface BonusStashDef {
  kind: "ammo" | "grenade" | "medkit";
  x: number;
  z: number;
}

export interface BarrelDef {
  x: number;
  z: number;
  y?: number;
}

export interface PoliceCarDef {
  x: number;
  z: number;
  rotY: number;
}

// ============================================================================
// CHAPTER 1: 360x360m INTERCONNECTED CITY LABYRINTH + 120x120m AIRBASE FOB
// ============================================================================
export const CH1_BOUNDS = {
  minX: -175,
  maxX: 175,
  minZ: -245,
  maxZ: 162,
};

export const CH1_SPAWN = { x: 0, z: 146.0 };
export const CH1_BRIEFING_POS = { x: 0, z: -136.0 };
export const CH1_HELI_POS = { x: 0, z: -178.0 };
export const CH1_HELI2_POS = { x: 0, z: -202.0 };
export const CH1_BASE_ENTRY_Z = -105.0;

// 16-Story Twin Towers Set-Piece (Tower A -> Elevator -> Rooftop Zipline -> Tower B)
export const TOWER_HEIGHT = 48.0;
export const TOWER_A_RECT: OpsBoxCollider = { minX: -30, maxX: -14, minZ: -66, maxZ: -38 };
export const TOWER_B_RECT: OpsBoxCollider = { minX: 16, maxX: 32, minZ: -66, maxZ: -38 };
export const TOWER_A_ELEVATOR_POS = { x: -22, z: -53 };
export const TOWER_A_ROOF_SPAWN = { x: -22, z: -51 };
export const TOWER_A_ANCHOR = { x: -15.3, z: -52 };
export const TOWER_B_ANCHOR = { x: 17.3, z: -52 };
export const TOWER_B_HATCH = { x: 24, z: -60 };
export const TOWER_B_EXIT_POS = { x: 24, z: -72 };

export const TOWER_A_ROOF_BOUNDS = {
  minX: -29.2,
  maxX: -14.8,
  minZ: -65.2,
  maxZ: -38.8,
};
export const TOWER_B_ROOF_BOUNDS = {
  minX: 16.8,
  maxX: 31.2,
  minZ: -65.2,
  maxZ: -38.8,
};

export const TOWER_B_ZOMBIES: { x: number; z: number; armor?: boolean }[] = [
  { x: 20, z: -58 },
  { x: 24, z: -55 },
  { x: 28, z: -58 },
  { x: 22, z: -50 },
  { x: 27, z: -51 },
  { x: 20, z: -44 },
  { x: 28, z: -45 },
  { x: 24, z: -42, armor: true },
];

// Unpredictable multi-turn tactical route weaving through streets, alleys, Tower A->B rooftop & Airbase
export const CH1_ROUTE: RouteWaypoint[] = [
  { id: "wp0", x: 0, z: 140, landmarkId: "uy", calloutKey: "start" },
  { id: "wp1", x: 0, z: 132, calloutKey: "blockedTurnRight" },
  { id: "wp2", x: 54, z: 132, landmarkId: "dokon" },
  { id: "wp3", x: 54, z: 78 },
  { id: "wp4", x: 27, z: 78, calloutKey: "alleyTurnLeft" },
  { id: "wp5", x: 27, z: 24, landmarkId: "koprik" },
  {
    id: "wp6",
    x: -54,
    z: 24,
    landmarkId: "maktab",
    waitAtAmbushId: "maktab",
    calloutKey: "maktab",
  },
  {
    id: "wp7",
    x: -54,
    z: -30,
    landmarkId: "fabrika",
    waitAtAmbushId: "fabrika",
    calloutKey: "fabrika",
  },
  {
    id: "wp8_tower",
    x: -22,
    z: -30,
    landmarkId: "tower",
    triggerTowerHorde: true,
    calloutKey: "towerHorde",
  },
  { id: "wp9_lobby", x: -22, z: -48, waitForElevator: true },
  { id: "wp10_exit", x: 24, z: -84 },
  {
    id: "wp11",
    x: 54,
    z: -84,
    landmarkId: "shifoxona",
    waitAtAmbushId: "shifoxona",
    calloutKey: "shifoxona",
  },
  { id: "wp12", x: 0, z: -84, landmarkId: "blokpost", calloutKey: "blokpost" },
  { id: "wp13", x: 0, z: -130, landmarkId: "baza", calloutKey: "baza" },
];

// Full 5x5 Avenue Grid + Narrow Back-Alleys & Dead-End Side Streets (for rendering & Tactical Map)
export const CH1_ROAD_RECTS: OpsBoxCollider[] = [
  // 5 North-South Avenues (12m wide each: x in [-108, -54, 0, 54, 108])
  { minX: -114, maxX: -102, minZ: -92, maxZ: 140 },
  { minX: -60, maxX: -48, minZ: -92, maxZ: 140 },
  { minX: -6.5, maxX: 6.5, minZ: -106, maxZ: 156 },
  { minX: 48, maxX: 60, minZ: -92, maxZ: 140 },
  { minX: 102, maxX: 114, minZ: -92, maxZ: 140 },
  // 5 East-West Streets (12m wide each: z in [132, 78, 24, -30, -84])
  { minX: -128, maxX: 128, minZ: 126, maxZ: 138 },
  { minX: -128, maxX: 128, minZ: 72, maxZ: 84 },
  { minX: -128, maxX: 128, minZ: 18, maxZ: 30 },
  { minX: -128, maxX: 128, minZ: -36, maxZ: -24 },
  { minX: -128, maxX: 128, minZ: -90, maxZ: -78 },
  // Narrow 8m Back-Alleys & Courtyard Shortcuts!
  { minX: 23, maxX: 31, minZ: 24, maxZ: 78 }, // East-Center narrow alley (Kapitan takes this!)
  { minX: -31, maxX: -23, minZ: 78, maxZ: 132 }, // West-Center explorable alley
  { minX: -31, maxX: -23, minZ: -84, maxZ: -30 }, // North-West explorable alley
  { minX: 18, maxX: 30, minZ: -84, maxZ: -66 }, // Tower B rear exit street into z=-84!
  // Dead-end side parking/plaza pockets on outer edges
  { minX: 114, maxX: 138, minZ: 45, maxZ: 59 },
  { minX: -138, maxX: -114, minZ: -8, maxZ: 6 },
];

export const CH1_AMBUSHES: AmbushZone[] = [
  {
    id: "maktab",
    centerX: -54,
    centerZ: 24,
    triggerDist: 20,
    spawns: [
      { x: -64, z: 24 },
      { x: -42, z: 22 },
      { x: -54, z: 10 },
      { x: -52, z: 38 },
      { x: -72, z: 26 },
      { x: -58, z: 2 },
    ],
  },
  {
    id: "fabrika",
    centerX: -54,
    centerZ: -30,
    triggerDist: 20,
    spawns: [
      { x: -42, z: -28 },
      { x: -30, z: -32 },
      { x: -64, z: -30 },
      { x: -54, z: -44 },
      { x: -18, z: -29 },
      { x: -52, z: -14 },
    ],
  },
  {
    id: "shifoxona",
    centerX: 54,
    centerZ: -84,
    triggerDist: 20,
    spawns: [
      { x: 40, z: -84 },
      { x: 28, z: -82 },
      { x: 54, z: -70 },
      { x: 66, z: -85 },
      { x: 16, z: -86 },
      { x: 46, z: -81 },
    ],
  },
];

// Scattered zombies across both main streets and explorable side alleys/dead ends
export const CH1_INITIAL_ROAMERS: { x: number; z: number }[] = [
  { x: 24, z: 132 },
  { x: 54, z: 105 },
  { x: 27, z: 54 },
  { x: -12, z: 24 },
  { x: 12, z: -30 },
  { x: 54, z: -56 },
  // Side-street & dead-end pockets (rewards exploration!)
  { x: -27, z: 105 },
  { x: -108, z: 96 },
  { x: -108, z: 48 },
  { x: -126, z: -1 },
  { x: 108, z: 100 },
  { x: 124, z: 52 },
  { x: -27, z: -58 },
];

// Bonus supplies hidden in side alleys & dead-end streets
export const CH1_BONUS_PICKUPS: BonusStashDef[] = [
  { kind: "ammo", x: -27, z: 102 },
  { kind: "grenade", x: -108, z: 54 },
  { kind: "medkit", x: -130, z: -1 },
  { kind: "ammo", x: 128, z: 52 },
  { kind: "grenade", x: 108, z: 52 },
  { kind: "ammo", x: -27, z: -55 },
  { kind: "medkit", x: 108, z: -56 },
];

// Dense Multi-Block City Skyline filling every surrounding block around the 5x5 grid
export const CH1_BUILDINGS: OpsBuildingDef[] = [
  // Row 1 Blocks (z: 86..124)
  { id: "b1_w3", minX: -146, maxX: -116, minZ: 86, maxZ: 124, height: 15, wallColor: "#94A3B8", roofColor: "#1E293B", windowColor: "#FEF08A" },
  { id: "b1_w2a", minX: -100, maxX: -62, minZ: 86, maxZ: 124, height: 19, wallColor: "#CBD5E1", roofColor: "#334155", windowColor: "#FDE68A" },
  { id: "b1_w1_l", minX: -46, maxX: -32, minZ: 86, maxZ: 124, height: 13, wallColor: "#E2C6A8", roofColor: "#7C2D12", windowColor: "#FEF3C7", landmarkTag: "uy" },
  { id: "b1_w1_r", minX: -22, maxX: -8, minZ: 86, maxZ: 124, height: 16, wallColor: "#FDBA74", roofColor: "#9A3412", windowColor: "#FFFBEB" },
  { id: "b1_e1", minX: 8, maxX: 46, minZ: 86, maxZ: 124, height: 9.5, wallColor: "#5EEAD4", roofColor: "#0F766E", windowColor: "#FEF9C3", landmarkTag: "dokon" },
  { id: "b1_e2", minX: 62, maxX: 100, minZ: 86, maxZ: 124, height: 14, wallColor: "#93C5FD", roofColor: "#1E3A8A", windowColor: "#E0F2FE", landmarkTag: "mall" },
  { id: "b1_e3", minX: 116, maxX: 150, minZ: 86, maxZ: 124, height: 21, wallColor: "#60A5FA", roofColor: "#1E3A8A", windowColor: "#FEF9C3" },

  // Row 2 Blocks (z: 32..70) — Notice East-Center block splits around narrow alley x:[23,31]!
  { id: "b2_w3", minX: -146, maxX: -116, minZ: 32, maxZ: 70, height: 18, wallColor: "#FCA5A5", roofColor: "#7F1D1D", windowColor: "#FEF3C7" },
  { id: "b2_w2", minX: -100, maxX: -62, minZ: 32, maxZ: 70, height: 10, wallColor: "#FDE047", roofColor: "#A16207", windowColor: "#E0F2FE", landmarkTag: "maktab" },
  { id: "b2_w1", minX: -46, maxX: -8, minZ: 32, maxZ: 70, height: 20, wallColor: "#CBD5E1", roofColor: "#334155", windowColor: "#FDE68A" },
  { id: "b2_e1_l", minX: 8, maxX: 22, minZ: 32, maxZ: 70, height: 15, wallColor: "#C4B5FD", roofColor: "#5B21B6", windowColor: "#FEF3C7" },
  { id: "b2_e1_r", minX: 32, maxX: 46, minZ: 32, maxZ: 70, height: 17, wallColor: "#94A3B8", roofColor: "#334155", windowColor: "#FEF08A" },
  { id: "b2_e2", minX: 62, maxX: 100, minZ: 32, maxZ: 70, height: 12, wallColor: "#FDBA74", roofColor: "#9A3412", windowColor: "#FFFBEB" },
  { id: "b2_e3n", minX: 116, maxX: 150, minZ: 60, maxZ: 72, height: 14, wallColor: "#94A3B8", roofColor: "#1E293B", windowColor: "#FDE68A" },
  { id: "b2_e3s", minX: 116, maxX: 150, minZ: 32, maxZ: 44, height: 16, wallColor: "#CBD5E1", roofColor: "#334155", windowColor: "#FEF3C7" },

  // Row 3 Blocks (z: -22..16)
  { id: "b3_w3n", minX: -146, maxX: -116, minZ: 7, maxZ: 17, height: 16, wallColor: "#78716C", roofColor: "#292524", windowColor: "#FDBA74" },
  { id: "b3_w3s", minX: -146, maxX: -116, minZ: -22, maxZ: -9, height: 14, wallColor: "#A8A29E", roofColor: "#44403C", windowColor: "#FDBA74" },
  { id: "b3_w2", minX: -100, maxX: -62, minZ: -22, maxZ: 16, height: 12, wallColor: "#78716C", roofColor: "#292524", windowColor: "#FDBA74", landmarkTag: "fabrika" },
  { id: "b3_w1", minX: -46, maxX: -8, minZ: -22, maxZ: 16, height: 22, wallColor: "#64748B", roofColor: "#1E293B", windowColor: "#FEF08A" },
  { id: "b3_e1", minX: 8, maxX: 46, minZ: -22, maxZ: 16, height: 18, wallColor: "#93C5FD", roofColor: "#1D4ED8", windowColor: "#FEF9C3" },
  { id: "b3_e2", minX: 62, maxX: 100, minZ: -22, maxZ: 16, height: 14, wallColor: "#CBD5E1", roofColor: "#334155", windowColor: "#FEF3C7" },
  { id: "b3_e3", minX: 116, maxX: 150, minZ: -22, maxZ: 16, height: 23, wallColor: "#94A3B8", roofColor: "#1E293B", windowColor: "#FDE68A" },

  // Row 4 Blocks (z: -76..-38) — Flanking Tower A ([-30,-14]) & Tower B ([16,32]) across x=0 avenue!
  { id: "b4_w3", minX: -146, maxX: -116, minZ: -76, maxZ: -38, height: 18, wallColor: "#A8A29E", roofColor: "#44403C", windowColor: "#FDBA74", landmarkTag: "silo" },
  { id: "b4_w2", minX: -100, maxX: -62, minZ: -76, maxZ: -38, height: 17, wallColor: "#78716C", roofColor: "#292524", windowColor: "#FDBA74", landmarkTag: "silo" },
  { id: "b4_w1", minX: -46, maxX: -34, minZ: -76, maxZ: -38, height: 19, wallColor: "#64748B", roofColor: "#1E293B", windowColor: "#FDE68A" },
  { id: "b4_e1", minX: 36, maxX: 46, minZ: -76, maxZ: -38, height: 20, wallColor: "#CBD5E1", roofColor: "#334155", windowColor: "#FEF9C3" },
  { id: "b4_e2", minX: 62, maxX: 100, minZ: -76, maxZ: -38, height: 14, wallColor: "#F8FAFC", roofColor: "#B91C1C", windowColor: "#BAE6FD", landmarkTag: "shifoxona" },
  { id: "b4_e3", minX: 116, maxX: 150, minZ: -76, maxZ: -38, height: 19, wallColor: "#60A5FA", roofColor: "#1E3A8A", windowColor: "#FEF9C3" },

  // Perimeter City Backdrop Blocks (South z > 140, North-Flanks beside Airbase)
  { id: "perim_sw", minX: -96, maxX: -10, minZ: 140, maxZ: 158, height: 13, wallColor: "#CBD5E1", roofColor: "#334155", windowColor: "#FEF3C7" },
  { id: "perim_se", minX: 10, maxX: 96, minZ: 140, maxZ: 158, height: 15, wallColor: "#94A3B8", roofColor: "#1E293B", windowColor: "#FDE68A" },
  { id: "perim_nw", minX: -146, maxX: -62, minZ: -120, maxZ: -92, height: 18, wallColor: "#64748B", roofColor: "#1E293B", windowColor: "#FDBA74" },
  { id: "perim_ne", minX: 62, maxX: 146, minZ: -120, maxZ: -92, height: 18, wallColor: "#64748B", roofColor: "#1E293B", windowColor: "#BAE6FD" },
];

export const CH1_BURNING_CARS: BurningCarDef[] = [
  { x: -3.5, z: 108, rotY: 0.25, color: "#DC2626", burning: true },
  { x: 42, z: 130, rotY: Math.PI / 2.2, color: "#3B82F6", burning: false },
  { x: 51, z: 98, rotY: 0.15, color: "#EAB308", burning: true },
  { x: 25.5, z: 46, rotY: -0.2, color: "#991B1B", burning: true },
  { x: -20, z: 22, rotY: Math.PI / 2.1, color: "#EF4444", burning: true },
  { x: -51, z: -6, rotY: 0.12, color: "#64748B", burning: false },
  { x: 20, z: -32, rotY: Math.PI / 1.9, color: "#D97706", burning: true },
  { x: 28, z: -86, rotY: Math.PI / 2.2, color: "#DC2626", burning: true },
];

export const CH1_BUSES: BusDef[] = [
  // Bus + Roadblock physically seals x=0 central avenue ahead of Start -> forces Kapitan East detour!
  { x: 0.5, z: 104, rotY: Math.PI / 2.05 },
  // Bus roadblock sealing x=0 north of Ko'prik -> forces West Maktab detour!
  { x: -1.0, z: -2, rotY: Math.PI / 1.95 },
  { x: -108, z: 24, rotY: 0.15 },
];

export const CH1_BARRIERS: OpsBoxCollider[] = [
  // Central Avenue Roadblocks forcing Kapitan's multi-street detours
  { minX: -6.5, maxX: 6.5, minZ: 101.0, maxZ: 102.2 },
  { minX: -6.5, maxX: 6.5, minZ: -5.0, maxZ: -3.8 },
  // Tactical cover barricades at Ambush intersections & outer checkpoint
  { minX: -58.5, maxX: -54.5, minZ: 28.0, maxZ: 29.0 },
  { minX: -58.5, maxX: -54.5, minZ: -25.0, maxZ: -24.0 },
  { minX: 50.0, maxX: 54.0, minZ: -79.0, maxZ: -78.0 },
  { minX: -6.8, maxX: -2.4, minZ: -94.0, maxZ: -93.0 },
  { minX: 2.4, maxX: 6.8, minZ: -94.0, maxZ: -93.0 },
  // Interior FOB sandbag checkpoints just inside the blast gate
  { minX: -12.0, maxX: -6.5, minZ: -115.0, maxZ: -113.8 },
  { minX: 6.5, maxX: 12.0, minZ: -115.0, maxZ: -113.8 },
];

// MASSIVE 120x120m FORTIFIED MILITARY AIRBASE (x [-60, 60], z [-224, -104])
export const CH1_BASE_WALLS: OpsBoxCollider[] = [
  { minX: -60.5, maxX: -6.0, minZ: -104.8, maxZ: -103.2 },
  { minX: 6.0, maxX: 60.5, minZ: -104.8, maxZ: -103.2 },
  { minX: -58.0, maxX: -9.0, minZ: -108.0, maxZ: -106.8 },
  { minX: 9.0, maxX: 58.0, minZ: -108.0, maxZ: -106.8 },
  { minX: -60.5, maxX: -59.0, minZ: -224.0, maxZ: -104.0 },
  { minX: 59.0, maxX: 60.5, minZ: -224.0, maxZ: -104.0 },
  { minX: -60.5, maxX: 60.5, minZ: -224.8, maxZ: -223.2 },
];

export const CH1_JET_BAYS: { x: number; z: number }[] = [
  { x: -24, z: -138 },
  { x: -24, z: -164 },
  { x: -24, z: -190 },
];

export const CH1_TANKS: { x: number; z: number; rotY: number }[] = [
  { x: 28, z: -132, rotY: -0.18 },
  { x: 42, z: -132, rotY: -0.12 },
  { x: 28, z: -156, rotY: -0.15 },
  { x: 42, z: -156, rotY: -0.2 },
];

export const CH1_ARMOR_TRUCKS: {
  x: number;
  z: number;
  rotY: number;
  kind: "apc" | "cargo";
}[] = [
  { x: 26, z: -182, rotY: -0.25, kind: "apc" },
  { x: 38, z: -182, rotY: -0.15, kind: "apc" },
  { x: 50, z: -182, rotY: -0.3, kind: "apc" },
  { x: 28, z: -204, rotY: 0.1, kind: "cargo" },
  { x: 44, z: -204, rotY: -0.1, kind: "cargo" },
];

export const CH1_TENTS: {
  x: number;
  z: number;
  w: number;
  d: number;
  isMedical?: boolean;
  isBriefing?: boolean;
}[] = [
  { x: 0, z: -146, w: 9.0, d: 8.5, isBriefing: true },
  { x: -12, z: -128, w: 6.8, d: 6.0, isMedical: true },
  { x: 12, z: -128, w: 6.8, d: 6.0 },
  { x: 13, z: -158, w: 6.2, d: 7.4 },
];

export const CH1_BASE_GUARDS: BaseGuardDef[] = [
  { x: -7.5, z: -112.5, yaw: Math.PI, variant: "guard" },
  { x: 7.5, z: -112.5, yaw: Math.PI, variant: "guard" },
  { x: -11.0, z: -115.6, yaw: Math.PI * 0.9, variant: "guard" },
  { x: 11.0, z: -115.6, yaw: -Math.PI * 0.9, variant: "guard" },
  { x: -55.0, z: -108.5, yaw: Math.PI, variant: "guard" },
  { x: 55.0, z: -108.5, yaw: Math.PI, variant: "guard" },
  { x: -55.0, z: -219.5, yaw: 0, variant: "guard" },
  { x: 55.0, z: -219.5, yaw: 0, variant: "guard" },
  { x: -29.0, z: -141.0, yaw: Math.PI / 2, variant: "crew" },
  { x: -29.0, z: -167.0, yaw: Math.PI / 2, variant: "crew" },
  { x: -29.0, z: -193.0, yaw: Math.PI / 2, variant: "crew" },
  { x: -6.5, z: -178.0, yaw: -Math.PI / 2, variant: "crew" },
  { x: -3.2, z: -138.0, yaw: 0.4, variant: "briefing" },
  { x: 3.2, z: -138.0, yaw: -0.4, variant: "briefing" },
  { x: -2.6, z: -140.5, yaw: 0.25, variant: "briefing" },
  { x: 2.6, z: -140.5, yaw: -0.25, variant: "briefing" },
];

export const CH1_BASE_PATROLS: BasePatrolDef[] = [
  { points: [{ x: -8, z: -120 }, { x: 8, z: -120 }, { x: 8, z: -162 }, { x: -8, z: -162 }] },
  { points: [{ x: 8, z: -162 }, { x: -8, z: -162 }, { x: -8, z: -120 }, { x: 8, z: -120 }] },
  { points: [{ x: 20, z: -122 }, { x: 52, z: -122 }, { x: 52, z: -195 }, { x: 20, z: -195 }] },
  { points: [{ x: 52, z: -195 }, { x: 20, z: -195 }, { x: 20, z: -122 }, { x: 52, z: -122 }] },
  { points: [{ x: -33, z: -122 }, { x: -33, z: -206 }, { x: -16, z: -206 }, { x: -16, z: -122 }] },
  { points: [{ x: -16, z: -206 }, { x: -16, z: -122 }, { x: -33, z: -122 }, { x: -33, z: -206 }] },
];

export const CH1_POLICE_CARS: PoliceCarDef[] = [
  { x: 4.2, z: 122, rotY: -0.35 },
  { x: 49.5, z: 112, rotY: 0.25 },
  { x: -49.5, z: 42, rotY: -0.22 },
  { x: -4.2, z: -64, rotY: 0.3 },
];

export const CH1_BARRELS: BarrelDef[] = [
  { x: 3.6, z: 126 },
  { x: 49, z: 128 },
  { x: 26.5, z: 42 },
  { x: -48, z: 22 },
  { x: -51, z: -20 },
  { x: -32, z: -32 },
  { x: -12, z: -30 },
  { x: 48, z: -78 },
  { x: 22, z: -83 },
  { x: -3.2, z: -90 },
  // 2 Barrels up on Tower B rooftop for explosive sniper kills!
  { x: 21, z: -56, y: TOWER_HEIGHT },
  { x: 27, z: -48, y: TOWER_HEIGHT },
];

export const CH2_BARRELS: BarrelDef[] = [
  { x: -8.5, z: 2 },
  { x: 8.5, z: 2 },
  { x: -8.5, z: 10 },
  { x: 8.5, z: 10 },
];

export function buildCh1Colliders(): OpsBoxCollider[] {
  const list: OpsBoxCollider[] = [];
  CH1_BUILDINGS.forEach((b) =>
    list.push({ minX: b.minX, maxX: b.maxX, minZ: b.minZ, maxZ: b.maxZ })
  );
  // Hollow Tower A Ground Lobby walls (wide open South entrance x [-28.2, -15.8] at z = -38!)
  list.push({ minX: -30.2, maxX: -29.2, minZ: -66.0, maxZ: -38.0 });
  list.push({ minX: -14.8, maxX: -13.8, minZ: -66.0, maxZ: -38.0 });
  list.push({ minX: -30.2, maxX: -13.8, minZ: -66.2, maxZ: -65.2 });
  list.push({ minX: -30.2, maxX: -28.2, minZ: -38.6, maxZ: -37.6 });
  list.push({ minX: -15.8, maxX: -13.8, minZ: -38.6, maxZ: -37.6 });
  // Elevator rear/side shaft inside Tower A Lobby (open South front at z = -51.5)
  list.push({ minX: -24.4, maxX: -23.6, minZ: -56.0, maxZ: -51.5 });
  list.push({ minX: -20.4, maxX: -19.6, minZ: -56.0, maxZ: -51.5 });
  list.push({ minX: -24.4, maxX: -19.6, minZ: -56.4, maxZ: -55.4 });
  // Solid Tower B base walls (north exit portal at z=-66 opens onto rear street)
  list.push({ minX: 16.0, maxX: 32.0, minZ: -66.0, maxZ: -38.0 });
  CH1_BARRIERS.forEach((sb) => list.push(sb));
  CH1_BASE_WALLS.forEach((w) => list.push(w));

  CH1_JET_BAYS.forEach((bay) => {
    list.push({ minX: bay.x + 5.2, maxX: bay.x + 6.0, minZ: bay.z - 6.5, maxZ: bay.z + 6.5 });
    list.push({ minX: bay.x - 5.5, maxX: bay.x + 6.0, minZ: bay.z - 6.5, maxZ: bay.z - 5.7 });
    list.push({ minX: bay.x - 5.5, maxX: bay.x + 6.0, minZ: bay.z + 5.7, maxZ: bay.z + 6.5 });
  });

  CH1_TANKS.forEach((t) =>
    list.push({ minX: t.x - 1.8, maxX: t.x + 1.8, minZ: t.z - 2.3, maxZ: t.z + 2.3 })
  );
  CH1_ARMOR_TRUCKS.forEach((tr) =>
    list.push({ minX: tr.x - 1.5, maxX: tr.x + 1.5, minZ: tr.z - 2.5, maxZ: tr.z + 2.5 })
  );
  CH1_TENTS.forEach((tn) => {
    if (tn.isBriefing) {
      list.push({
        minX: tn.x - tn.w / 2,
        maxX: tn.x + tn.w / 2,
        minZ: tn.z - tn.d / 2,
        maxZ: tn.z - 0.5,
      });
    } else {
      list.push({
        minX: tn.x - tn.w / 2,
        maxX: tn.x + tn.w / 2,
        minZ: tn.z - tn.d / 2,
        maxZ: tn.z + tn.d / 2,
      });
    }
  });

  CH1_BURNING_CARS.forEach((c) => {
    const hw = Math.abs(Math.sin(c.rotY)) > 0.5 ? 1.7 : 0.95;
    const hd = Math.abs(Math.sin(c.rotY)) > 0.5 ? 0.95 : 1.7;
    list.push({ minX: c.x - hw, maxX: c.x + hw, minZ: c.z - hd, maxZ: c.z + hd });
  });
  CH1_BUSES.forEach((b) => {
    const hw = Math.abs(Math.sin(b.rotY)) > 0.5 ? 3.5 : 1.25;
    const hd = Math.abs(Math.sin(b.rotY)) > 0.5 ? 1.25 : 3.5;
    list.push({ minX: b.x - hw, maxX: b.x + hw, minZ: b.z - hd, maxZ: b.z + hd });
  });
  return list;
}

// ============================================================================
// CHAPTER 2: 130x130m MULTI-ROOM LABYRINTHINE DESERT RESEARCH LAB
// ============================================================================
export const CH2_BOUNDS = {
  minX: -60,
  maxX: 60,
  minZ: -66,
  maxZ: 74,
};

export const CH2_SPAWN = { x: 0, z: 57.0 };
export const CH2_HELI_POS = { x: 0, z: 66.0 };
export const CH2_HELI_RADIUS = 4.6;
export const CH2_ANTIVIRUS_POS = { x: 0, z: -53.5 };
export const CH2_C4_POS = { x: 0, z: -59.5 };
export const CH2_BOSS_SPAWN = { x: 0, z: 4.0 };

export interface Ch2Waypoint {
  x: number;
  z: number;
  waitForBoss?: boolean;
  waitForC4?: boolean;
  calloutKey?: "lobby" | "server" | "medical" | "virology" | "arena" | "morgue" | "vault" | "escape";
}

// Black-SWAT Kapitan room-by-room breach path through the labyrinth (loops East corridor on C4 escape!)
export const CH2_BREACH_ROUTE: Ch2Waypoint[] = [
  { x: 0, z: 37, calloutKey: "lobby" }, // Security Lobby (North door to Arena is sealed -> turn West!)
  { x: -22, z: 37, calloutKey: "server" }, // Server / Control Room
  { x: -22, z: 15, calloutKey: "medical" }, // Medical Ward
  { x: -22, z: -7, calloutKey: "virology" }, // Virology Bay A
  { x: 0, z: -7, waitForBoss: true, calloutKey: "arena" }, // Colossal Central Containment Arena -> Boss!
  { x: 0, z: -31, calloutKey: "morgue" }, // North T-Junction
  { x: 0, z: -50, waitForC4: true, calloutKey: "vault" }, // Antivirus Vault & C4 Core
];

// Fast 35s Escape Sprint route looping cleanly through East Evacuation Wing back to Helipad!
export const CH2_ESCAPE_ROUTE: Ch2Waypoint[] = [
  { x: 0, z: -31, calloutKey: "escape" },
  { x: 0, z: 15 },
  { x: 22, z: 15 }, // East Bio-Lab Wing
  { x: 22, z: 37 }, // East Evacuation Hallway
  { x: 0, z: 37 }, // Back into Security Lobby
  { x: 0, z: 62 }, // Out Blast Doors to Extraction Helicopter!
];

// Red pulsing emergency floor exit arrows pointing along escape path
export const CH2_EXIT_ARROWS: { x: number; z: number; yaw: number }[] = [
  { x: 0, z: -48, yaw: Math.PI }, // South out of Vault
  { x: 0, z: -31, yaw: Math.PI },
  { x: 0, z: -8, yaw: Math.PI },
  { x: 0, z: 15, yaw: -Math.PI / 2 }, // East into Bio-Lab
  { x: 22, z: 15, yaw: Math.PI }, // South down East Evac Hall
  { x: 22, z: 37, yaw: Math.PI / 2 }, // West into Lobby
  { x: 0, z: 37, yaw: Math.PI }, // South out Blast Doors
  { x: 0, z: 52, yaw: Math.PI }, // To Helicopter Pad!
];

export const CH2_FAST_ZOMBIES: { x: number; z: number }[] = [
  // Main Breach Path Zombies
  { x: -18, z: 34 },
  { x: -24, z: 42 },
  { x: -22, z: 18 },
  { x: -24, z: -4 },
  { x: -4, z: -28 },
  { x: 4, z: -34 },
  // Arena Flankers
  { x: -6, z: 8 },
  { x: 6, z: 8 },
  // Explorable Dead-Ends & Side Wings
  { x: -42, z: 37 },
  { x: -46, z: 15 },
  { x: -22, z: -31 },
  { x: 22, z: -31 },
  { x: 42, z: 15 },
  { x: 22, z: 32 },
];

export const CH2_BONUS_PICKUPS: BonusStashDef[] = [
  { kind: "ammo", x: -46, z: 37 }, // Storage dead-end
  { kind: "grenade", x: -42, z: 34 },
  { kind: "medkit", x: -46, z: 15 }, // Quarantine dead-end
  { kind: "ammo", x: -22, z: -36 }, // Cold Storage Morgue
  { kind: "medkit", x: 22, z: -34 }, // Virology B Cryo
  { kind: "grenade", x: 46, z: 15 }, // East Research dead-end
  { kind: "ammo", x: 42, z: 18 },
];

// Clean, non-overlapping 14-room Labyrinth Wall Rectangles
export interface Ch2WallDef extends OpsBoxCollider {
  kind: "sandstone" | "concrete" | "glass";
  height?: number;
}

export const CH2_WALLS: Ch2WallDef[] = [
  // Outer Sandstone Entry (z = 48, 6m Blast Door Opening at x [-3, 3])
  { minX: -55, maxX: -3, minZ: 47.6, maxZ: 48.4, kind: "sandstone" },
  { minX: 3, maxX: 55, minZ: 47.6, maxZ: 48.4, kind: "sandstone" },
  // Outer East/West Perimeter Wings
  { minX: -55.4, maxX: -54.6, minZ: 4, maxZ: 48, kind: "concrete" },
  { minX: -33.4, maxX: -32.6, minZ: -44, maxZ: 4, kind: "concrete" },
  { minX: 54.6, maxX: 55.4, minZ: 4, maxZ: 26, kind: "concrete" },
  { minX: 32.6, maxX: 33.4, minZ: 26, maxZ: 48, kind: "concrete" },
  { minX: 32.6, maxX: 33.4, minZ: -44, maxZ: 4, kind: "concrete" },
  // North Boundary (z = -44 around wings, Vault extends to z = -64)
  { minX: -33, maxX: -3, minZ: -44.4, maxZ: -43.6, kind: "concrete" },
  { minX: 3, maxX: 33, minZ: -44.4, maxZ: -43.6, kind: "concrete" },
  { minX: -11.4, maxX: -10.6, minZ: -64, maxZ: -44, kind: "concrete" },
  { minX: 10.6, maxX: 11.4, minZ: -64, maxZ: -44, kind: "concrete" },
  { minX: -11.4, maxX: 11.4, minZ: -64.4, maxZ: -63.6, kind: "concrete" },

  // Vertical Divider x = -11 (Wide Doorways at [-35,-27], [-11,-3], [33,41])
  { minX: -11.4, maxX: -10.6, minZ: -44, maxZ: -35, kind: "concrete" },
  { minX: -11.4, maxX: -10.6, minZ: -27, maxZ: -11, kind: "concrete" },
  { minX: -11.4, maxX: -10.6, minZ: -3, maxZ: 33, kind: "concrete" },
  { minX: -11.4, maxX: -10.6, minZ: 41, maxZ: 48, kind: "concrete" },

  // Vertical Divider x = -33 (Dead-end doors at [11,19] and [33,41])
  { minX: -33.4, maxX: -32.6, minZ: 4, maxZ: 11, kind: "concrete" },
  { minX: -33.4, maxX: -32.6, minZ: 19, maxZ: 33, kind: "concrete" },
  { minX: -33.4, maxX: -32.6, minZ: 41, maxZ: 48, kind: "concrete" },

  // Vertical Divider x = 11 (Wide Doorways at [-35,-27], [11,19], [33,41] + Glass window into Arena!)
  { minX: 10.6, maxX: 11.4, minZ: -44, maxZ: -35, kind: "concrete" },
  { minX: 10.6, maxX: 11.4, minZ: -27, maxZ: -12, kind: "concrete" },
  { minX: 10.6, maxX: 11.4, minZ: -12, maxZ: 0, kind: "glass" },
  { minX: 10.6, maxX: 11.4, minZ: 0, maxZ: 11, kind: "concrete" },
  { minX: 10.6, maxX: 11.4, minZ: 19, maxZ: 33, kind: "concrete" },
  { minX: 10.6, maxX: 11.4, minZ: 41, maxZ: 48, kind: "concrete" },

  // Vertical Divider x = 33 (East Research dead-end door at [11,19])
  { minX: 32.6, maxX: 33.4, minZ: 4, maxZ: 11, kind: "concrete" },
  { minX: 32.6, maxX: 33.4, minZ: 19, maxZ: 26, kind: "concrete" },

  // Horizontal Divider z = -18 (Wide Doors at x [-26,-18], [-4.5,4.5])
  { minX: -33, maxX: -26, minZ: -18.4, maxZ: -17.6, kind: "concrete" },
  { minX: -18, maxX: -4.5, minZ: -18.4, maxZ: -17.6, kind: "concrete" },
  { minX: 4.5, maxX: 33, minZ: -18.4, maxZ: -17.6, kind: "concrete" },

  // Horizontal Divider z = 4 (Wide Doors at x [-26,-18], [18,26]; OPEN in Center Arena x[-11,11]!)
  { minX: -55, maxX: -26, minZ: 3.6, maxZ: 4.4, kind: "concrete" },
  { minX: -18, maxX: -11, minZ: 3.6, maxZ: 4.4, kind: "concrete" },
  { minX: 11, maxX: 18, minZ: 3.6, maxZ: 4.4, kind: "concrete" },
  { minX: 26, maxX: 55, minZ: 3.6, maxZ: 4.4, kind: "concrete" },

  // Horizontal Divider z = 26 (Wide Doors at x [-26,-18], [18,26]; Center x[-11,11] SEALED!)
  { minX: -55, maxX: -26, minZ: 25.6, maxZ: 26.4, kind: "concrete" },
  { minX: -18, maxX: 18, minZ: 25.6, maxZ: 26.4, kind: "concrete" },
  { minX: 26, maxX: 55, minZ: 25.6, maxZ: 26.4, kind: "concrete" },

  // 4 Structural Pillars inside Colossal Central Containment Arena (positioned clear of z=-7 and z=15 doorways!)
  { minX: -8.3, maxX: -7.0, minZ: -13.4, maxZ: -12.1, kind: "concrete", height: 6.2 },
  { minX: 7.0, maxX: 8.3, minZ: -13.4, maxZ: -12.1, kind: "concrete", height: 6.2 },
  { minX: -8.3, maxX: -7.0, minZ: 18.8, maxZ: 20.1, kind: "concrete", height: 6.2 },
  { minX: 7.0, maxX: 8.3, minZ: 18.8, maxZ: 20.1, kind: "concrete", height: 6.2 },

  // Server Racks inside Server / Control Room (x[-33,-11], z[26,48]) — wide center corridor
  { minX: -30.2, maxX: -27.4, minZ: 31, maxZ: 35, kind: "concrete", height: 2.3 },
  { minX: -30.2, maxX: -27.4, minZ: 39, maxZ: 43, kind: "concrete", height: 2.3 },
  { minX: -16.6, maxX: -13.8, minZ: 31, maxZ: 34, kind: "concrete", height: 2.3 },
  { minX: -16.6, maxX: -13.8, minZ: 40, maxZ: 43, kind: "concrete", height: 2.3 },
];

export function buildCh2Colliders(): OpsBoxCollider[] {
  return CH2_WALLS.map((w) => ({
    minX: w.minX,
    maxX: w.maxX,
    minZ: w.minZ,
    maxZ: w.maxZ,
  }));
}

export function resolveOpsCollision(
  x: number,
  z: number,
  radius: number,
  colliders: OpsBoxCollider[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
): { x: number; z: number } {
  let px = Math.max(bounds.minX + radius, Math.min(bounds.maxX - radius, x));
  let pz = Math.max(bounds.minZ + radius, Math.min(bounds.maxZ - radius, z));

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      const cx = Math.max(b.minX, Math.min(b.maxX, px));
      const cz = Math.max(b.minZ, Math.min(b.maxZ, pz));
      const dx = px - cx;
      const dz = pz - cz;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          px += (dx / dist) * push;
          pz += (dz / dist) * push;
        } else {
          const dl = Math.abs(px - b.minX);
          const dr = Math.abs(b.maxX - px);
          const dt = Math.abs(pz - b.minZ);
          const db = Math.abs(b.maxZ - pz);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) px = b.minX - radius;
          else if (m === dr) px = b.maxX + radius;
          else if (m === dt) pz = b.minZ - radius;
          else pz = b.maxZ + radius;
        }
      }
    }
  }
  return { x: px, z: pz };
}

const STEER_FEELER_ANGLES = [
  0,
  Math.PI / 4,
  -Math.PI / 4,
  Math.PI / 2,
  -Math.PI / 2,
  Math.PI * 0.72,
  -Math.PI * 0.72,
];

/**
 * Wall-sliding + angled feeler steering so NPCs smoothly skirt pillars and doorways
 * instead of wedging against flat collider faces.
 */
export function steerNpcStep(
  curX: number,
  curZ: number,
  targetX: number,
  targetZ: number,
  speed: number,
  dt: number,
  radius: number,
  colliders: OpsBoxCollider[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
): { x: number; z: number; moved: number; stepDx: number; stepDz: number } {
  const dx = targetX - curX;
  const dz = targetZ - curZ;
  const d = Math.hypot(dx, dz);
  if (d < 0.001 || speed <= 0 || dt <= 0) {
    return { x: curX, z: curZ, moved: 0, stepDx: 0, stepDz: 0 };
  }

  const desiredDirX = dx / d;
  const desiredDirZ = dz / d;
  const stepDist = Math.min(d, speed * dt);
  const baseAng = Math.atan2(dz, dx);

  let bestScore = -Infinity;
  let bestRes = { x: curX, z: curZ };
  let bestMoved = 0;

  for (let i = 0; i < STEER_FEELER_ANGLES.length; i++) {
    const ang = baseAng + STEER_FEELER_ANGLES[i];
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);

    const res = resolveOpsCollision(
      curX + dirX * stepDist,
      curZ + dirZ * stepDist,
      radius,
      colliders,
      bounds
    );
    const movedX = res.x - curX;
    const movedZ = res.z - curZ;
    const moved = Math.hypot(movedX, movedZ);

    const lookDist = Math.min(1.25, Math.max(stepDist * 2, 0.9));
    const probe = resolveOpsCollision(
      curX + dirX * lookDist,
      curZ + dirZ * lookDist,
      radius,
      colliders,
      bounds
    );
    const probeMoved = Math.hypot(probe.x - curX, probe.z - curZ);

    // Fast path: straight ahead is clear
    if (i === 0 && moved >= stepDist * 0.85 && probeMoved >= lookDist * 0.72) {
      return {
        x: res.x,
        z: res.z,
        moved,
        stepDx: movedX,
        stepDz: movedZ,
      };
    }

    if (moved < stepDist * 0.2) continue;
    const progress = (movedX * desiredDirX + movedZ * desiredDirZ) / Math.max(0.0001, stepDist);
    const probeBonus = probeMoved / Math.max(0.01, lookDist);
    const anglePenalty = Math.abs(STEER_FEELER_ANGLES[i]) * 0.18;
    const score = progress * 1.8 + probeBonus * 0.65 - anglePenalty;

    if (score > bestScore) {
      bestScore = score;
      bestRes = res;
      bestMoved = moved;
    }
  }

  return {
    x: bestRes.x,
    z: bestRes.z,
    moved: bestMoved,
    stepDx: bestRes.x - curX,
    stepDz: bestRes.z - curZ,
  };
}

/**
 * Finds a nearby collision-free corridor point toward `(targetX, targetZ)`
 * used by the 1.5s unstuck watchdog if an NPC still stalls on a corner.
 */
export function findClearCorridorPoint(
  curX: number,
  curZ: number,
  targetX: number,
  targetZ: number,
  radius: number,
  colliders: OpsBoxCollider[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
): { x: number; z: number } {
  const dx = targetX - curX;
  const dz = targetZ - curZ;
  const d = Math.hypot(dx, dz) || 1;
  const fx = dx / d;
  const fz = dz / d;
  const rx = -fz;
  const rz = fx;

  const offsets: [number, number][] = [
    [fx * 1.4, fz * 1.4],
    [rx * 1.4 + fx * 0.8, rz * 1.4 + fz * 0.8],
    [-rx * 1.4 + fx * 0.8, -rz * 1.4 + fz * 0.8],
    [rx * 2.4, rz * 2.4],
    [-rx * 2.4, -rz * 2.4],
    [fx * 2.6, fz * 2.6],
  ];

  for (const [ox, oz] of offsets) {
    const cx = curX + ox;
    const cz = curZ + oz;
    const res = resolveOpsCollision(cx, cz, radius, colliders, bounds);
    if (Math.hypot(res.x - cx, res.z - cz) < 0.08) {
      return res;
    }
  }

  return resolveOpsCollision(
    curX + fx * Math.min(2.0, d),
    curZ + fz * Math.min(2.0, d),
    radius,
    colliders,
    bounds
  );
}

export function hasOpsWallBetween(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  colliders: OpsBoxCollider[]
): boolean {
  const steps = 8;
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const sx = x1 + (x2 - x1) * t;
    const sz = z1 + (z2 - z1) * t;
    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      if (sx >= b.minX && sx <= b.maxX && sz >= b.minZ && sz <= b.maxZ) {
        return true;
      }
    }
  }
  return false;
}
