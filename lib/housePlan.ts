export interface FloorRect {
  x1: number;
  x2: number;
  z1: number;
  z2: number;
}

export interface RoomSpec {
  id: string;
  lines: string[];
  rects: FloorRect[];
  labelPos: { x: number; z: number; maxW: number };
  floorColor: string;
  floorY?: number;
  floorKind?:
    | "solid"
    | "mosaic"
    | "linoleum"
    | "hammom_tile"
    | "red_carpet"
    | "abstract_carpet"
    | "geo_beige"
    | "wood_laminate"
    | "room3_carpet"
    | "warm_wood_border";
}

export type OpeningKind =
  | "door"
  | "arch"
  | "window"
  | "wood_door"
  | "metal_gate";

export interface WallOpening {
  kind: OpeningKind;
  from: number;
  to: number;
  sillY: number;
  headY: number;
  frameColor?: string;
}

export interface WallSpec {
  id: string;
  axis: "x" | "z";
  fixed: number;
  start: number;
  end: number;
  openings: WallOpening[];
}

export const WALL_THICKNESS = 0.14;
export const HOUSE_WIDTH = 21.6;
export const HOUSE_DEPTH = 11.2;
const BROWN_FRAME = "#4A2B13";
const AMBER_FRAME = "#F59E0B";
const WHITE_PVC = "#FFFFFF";
const GRAPHITE_GATE = "#27272A";

export const HOUSE_ROOMS: RoomSpec[] = [
  // === WEST COLUMN: x [0.0, 6.4] (flush at +0.45m level with Daliz tapchan) ===
  {
    id: "room-1",
    lines: ["room 1"],
    rects: [{ x1: 0.0, x2: 6.4, z1: 0.0, z2: 4.4 }],
    labelPos: { x: 3.2, z: 2.2, maxW: 1.8 },
    floorColor: "#E8DFD1",
    floorY: 0.45,
    floorKind: "geo_beige",
  },
  {
    id: "karidor",
    lines: ["karidor"],
    rects: [{ x1: 0.0, x2: 6.4, z1: 4.4, z2: 6.5 }],
    labelPos: { x: 3.0, z: 5.45, maxW: 1.65 },
    floorColor: "#D6D8DC",
    floorY: 0.45,
    floorKind: "abstract_carpet",
  },
  {
    id: "room-2",
    lines: ["room 2"],
    rects: [{ x1: 0.0, x2: 6.4, z1: 6.5, z2: 11.2 }],
    labelPos: { x: 3.2, z: 8.85, maxW: 1.8 },
    floorColor: "#E7DFD3",
    floorY: 0.45,
    floorKind: "wood_laminate",
  },

  // === CENTER COLUMN: x [6.4, 12.2] ===
  {
    id: "oshxona",
    lines: ["oshxona"],
    rects: [
      { x1: 6.4, x2: 9.7, z1: 0.0, z2: 4.4 },
      { x1: 9.7, x2: 12.2, z1: 2.3, z2: 4.4 },
    ],
    labelPos: { x: 8.2, z: 2.4, maxW: 1.75 },
    floorColor: "#B7926E",
    floorKind: "linoleum",
  },
  {
    id: "hammom",
    lines: ["hammom"],
    rects: [{ x1: 9.7, x2: 12.2, z1: 0.0, z2: 2.3 }],
    labelPos: { x: 10.95, z: 1.15, maxW: 1.5 },
    floorColor: "#EFE6DC",
    floorKind: "hammom_tile",
  },
  {
    id: "daliz",
    lines: ["Daliz"],
    rects: [{ x1: 6.4, x2: 12.2, z1: 4.4, z2: 11.2 }],
    labelPos: { x: 9.3, z: 9.1, maxW: 1.8 },
    floorColor: "#FAF3E0",
    floorKind: "mosaic",
  },

  // === EAST WING: x [12.2, 21.6] ===
  // L-shaped red carpet walkway in Shay zona + south corridor z [5.4, 6.7] to room 3
  {
    id: "shay-zona",
    lines: ["Shay zona"],
    rects: [
      { x1: 12.2, x2: 14.0, z1: 0.0, z2: 6.7 },
      { x1: 14.0, x2: 17.2, z1: 5.4, z2: 6.7 },
    ],
    labelPos: { x: 13.1, z: 3.3, maxW: 1.5 },
    floorColor: "#881B1E",
    floorKind: "red_carpet",
  },
  {
    id: "shay-zona-base",
    lines: [],
    rects: [{ x1: 14.0, x2: 17.2, z1: 0.0, z2: 5.4 }],
    labelPos: { x: 15.6, z: 2.7, maxW: 1.5 },
    floorColor: "#EFE5D8",
  },
  {
    id: "room-3",
    lines: ["room 3"],
    rects: [{ x1: 17.2, x2: 21.6, z1: 0.0, z2: 6.7 }],
    labelPos: { x: 19.4, z: 3.35, maxW: 1.8 },
    floorColor: "#E6DFD3",
    floorKind: "room3_carpet",
  },
  {
    id: "zal",
    lines: ["zal"],
    rects: [{ x1: 12.2, x2: 21.6, z1: 6.7, z2: 11.2 }],
    labelPos: { x: 16.9, z: 8.95, maxW: 1.8 },
    floorColor: "#B98350",
    floorKind: "warm_wood_border",
  },
];

// Flush 21.6m x 11.2m perimeter + single shared interior walls
export const HOUSE_WALLS: WallSpec[] = [
  // 1. North Exterior Wall (z = 0.0, x [0.0, 21.6])
  {
    id: "ext-north",
    axis: "x",
    fixed: 0.0,
    start: 0.0,
    end: 21.6,
    openings: [
      { kind: "window", from: 2.0, to: 4.4, sillY: 1.35, headY: 2.65, frameColor: WHITE_PVC }, // room 1
      { kind: "window", from: 7.2, to: 8.9, sillY: 0.9, headY: 2.2, frameColor: WHITE_PVC }, // oshxona
      { kind: "window", from: 10.5, to: 11.4, sillY: 1.6, headY: 2.25, frameColor: WHITE_PVC }, // hammom vent
      {
        kind: "wood_door",
        from: 12.5,
        to: 13.5,
        sillY: 0,
        headY: 2.25,
        frameColor: BROWN_FRAME,
      }, // Shay zona north wood door
      {
        kind: "window",
        from: 14.6,
        to: 16.5,
        sillY: 0.9,
        headY: 2.25,
        frameColor: WHITE_PVC,
      }, // Shay zona white PVC window
      { kind: "window", from: 18.3, to: 20.4, sillY: 0.9, headY: 2.2, frameColor: WHITE_PVC }, // room 3
    ],
  },

  // 2. Completely Flush South Exterior Wall (z = 11.2, x [0.0, 21.6])
  {
    id: "ext-south",
    axis: "x",
    fixed: 11.2,
    start: 0.0,
    end: 21.6,
    openings: [
      { kind: "window", from: 2.0, to: 4.4, sillY: 1.35, headY: 2.65, frameColor: WHITE_PVC }, // room 2
      {
        kind: "metal_gate",
        from: 7.6,
        to: 11.0,
        sillY: 0,
        headY: 2.95,
        frameColor: GRAPHITE_GATE,
      }, // Daliz main gate
      { kind: "window", from: 13.7, to: 15.7, sillY: 0.85, headY: 2.35, frameColor: WHITE_PVC }, // zal window 1
      { kind: "window", from: 18.0, to: 20.0, sillY: 0.85, headY: 2.35, frameColor: WHITE_PVC }, // zal window 2
    ],
  },

  // 3. West Exterior Wall (x = 0.0, z [0.0, 11.2])
  {
    id: "ext-west",
    axis: "z",
    fixed: 0.0,
    start: 0.0,
    end: 11.2,
    openings: [],
  },

  // 4. East Exterior Wall (x = 21.6, z [0.0, 11.2])
  {
    id: "ext-east",
    axis: "z",
    fixed: 21.6,
    start: 0.0,
    end: 11.2,
    openings: [],
  },

  // 5. West / Center Column Divider (x = 6.4, z [0.0, 11.2])
  {
    id: "div-x64",
    axis: "z",
    fixed: 6.4,
    start: 0.0,
    end: 11.2,
    openings: [{ kind: "arch", from: 4.4, to: 6.5, sillY: 0.45, headY: 2.85 }],
  },

  // 6. Center / East Divider (x = 12.2, z [0.0, 11.2]) — zal wall z [6.7, 11.2] is SOLID
  {
    id: "div-x122",
    axis: "z",
    fixed: 12.2,
    start: 0.0,
    end: 11.2,
    openings: [
      {
        kind: "door",
        from: 5.0,
        to: 6.1,
        sillY: 0,
        headY: 2.25,
        frameColor: BROWN_FRAME,
      },
    ],
  },

  // 7. Hammom West Wall (x = 9.7, z [0.0, 2.3])
  {
    id: "hammom-west",
    axis: "z",
    fixed: 9.7,
    start: 0.0,
    end: 2.3,
    openings: [],
  },

  // 8. Hammom South Wall (z = 2.3, x [9.7, 12.2])
  {
    id: "hammom-south",
    axis: "x",
    fixed: 2.3,
    start: 9.7,
    end: 12.2,
    openings: [
      {
        kind: "door",
        from: 10.45,
        to: 11.35,
        sillY: 0,
        headY: 2.2,
        frameColor: AMBER_FRAME,
      },
    ],
  },

  // 9. West Wing room 1 / karidor (z = 4.4, x [0.0, 6.4])
  {
    id: "div-west-z44",
    axis: "x",
    fixed: 4.4,
    start: 0.0,
    end: 6.4,
    openings: [
      {
        kind: "door",
        from: 3.5,
        to: 4.5,
        sillY: 0.45,
        headY: 2.65,
        frameColor: BROWN_FRAME,
      },
    ],
  },

  // 10. West Wing karidor / room 2 (z = 6.5, x [0.0, 6.4])
  {
    id: "div-west-z65",
    axis: "x",
    fixed: 6.5,
    start: 0.0,
    end: 6.4,
    openings: [
      {
        kind: "door",
        from: 3.6,
        to: 4.6,
        sillY: 0.45,
        headY: 2.65,
        frameColor: BROWN_FRAME,
      },
    ],
  },

  // 11. Center Wing oshxona / Daliz (z = 4.4, x [6.4, 12.2])
  {
    id: "div-center-z44",
    axis: "x",
    fixed: 4.4,
    start: 6.4,
    end: 12.2,
    openings: [
      {
        kind: "door",
        from: 10.5,
        to: 11.55,
        sillY: 0,
        headY: 2.25,
        frameColor: BROWN_FRAME,
      },
    ],
  },

  // 12. East Wing Shay zona / room 3 Divider (x = 17.2, z [0.0, 6.7])
  {
    id: "div-east-x172",
    axis: "z",
    fixed: 17.2,
    start: 0.0,
    end: 6.7,
    openings: [
      {
        kind: "door",
        from: 5.48,
        to: 6.50,
        sillY: 0,
        headY: 2.2,
        frameColor: BROWN_FRAME,
      },
    ],
  },

  // 13. East Wing (Shay zona + room 3) / zal Divider (z = 6.7, x [12.2, 21.6])
  {
    id: "div-east-z67",
    axis: "x",
    fixed: 6.7,
    start: 12.2,
    end: 21.6,
    openings: [
      {
        kind: "door",
        from: 12.6,
        to: 13.6,
        sillY: 0,
        headY: 2.2,
        frameColor: BROWN_FRAME,
      },
    ],
  },
];
