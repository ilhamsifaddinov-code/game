import type { Lang } from "./i18n";

export interface Point {
  x: number;
  y: number;
  t?: number;
}

export type Stroke = Point[];

export interface DoodlePrompt {
  id: string;
  emoji: string;
  labels: Record<Lang, string>;
}

export const DOODLE_PROMPTS: DoodlePrompt[] = [
  { id: "sun", emoji: "☀️", labels: { uz: "Quyosh", kaa: "Quyash" } },
  { id: "heart", emoji: "❤️", labels: { uz: "Yurak", kaa: "Júrek" } },
  { id: "house", emoji: "🏠", labels: { uz: "Uy", kaa: "Úy" } },
  { id: "star", emoji: "⭐", labels: { uz: "Yulduz", kaa: "Juldız" } },
  { id: "tree", emoji: "🌳", labels: { uz: "Daraxt", kaa: "Terek" } },
  { id: "fish", emoji: "🐟", labels: { uz: "Baliq", kaa: "Balıq" } },
  { id: "boat", emoji: "⛵", labels: { uz: "Qayiq", kaa: "Qayıq" } },
  { id: "cloud", emoji: "☁️", labels: { uz: "Bulut", kaa: "Bult" } },
  { id: "stairs", emoji: "🪜", labels: { uz: "Zina", kaa: "Baspaldaq" } },
  { id: "clock", emoji: "🕒", labels: { uz: "Soat", kaa: "Saat" } },
  { id: "umbrella", emoji: "☂️", labels: { uz: "Soyabon", kaa: "Sayaban" } },
  { id: "cup", emoji: "☕", labels: { uz: "Chashka", kaa: "Keshe" } },
  { id: "icecream", emoji: "🍦", labels: { uz: "Muzqaymoq", kaa: "Muzqaymaq" } },
  { id: "eye", emoji: "👁️", labels: { uz: "Ko‘z", kaa: "Kóz" } },
  { id: "car", emoji: "🚗", labels: { uz: "Mashina", kaa: "Mashina" } },
  { id: "flower", emoji: "🌸", labels: { uz: "Gul", kaa: "Gúl" } },
  { id: "key", emoji: "🔑", labels: { uz: "Kalit", kaa: "Gilt" } },
  { id: "arrow", emoji: "➡️", labels: { uz: "Strelka", kaa: "Baǵdar" } },
  { id: "pencil", emoji: "✏️", labels: { uz: "Qalam", kaa: "Qálem" } },
  { id: "cat", emoji: "🐱", labels: { uz: "Mushuk", kaa: "Pıshıq" } },
];

export interface DoodleGuess {
  id: string;
  confidence: number; // 0..100
}

const GRID = 28;
const GRID_LEN = GRID * GRID;

function drawSegment(
  grid: Float32Array,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * (GRID * 1.4)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const gx = Math.round((x0 + dx * t) * (GRID - 1));
    const gy = Math.round((y0 + dy * t) * (GRID - 1));
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const nx = gx + ox;
        const ny = gy + oy;
        if (nx >= 0 && nx < GRID && ny >= 0 && ny < GRID) {
          const dist = Math.abs(ox) + Math.abs(oy);
          const w = dist === 0 ? 1.0 : dist === 1 ? 0.48 : 0.22;
          const idx = ny * GRID + nx;
          if (w > grid[idx]) grid[idx] = w;
        }
      }
    }
  }
}

interface ExtractedFeatures {
  grid: Float32Array;
  aspect: number;
  closedCount: number;
  corners: number;
  curveRatio: number;
  diagonalEnergy: number;
  hSymmetry: number;
  totalLen: number;
  centerInk: number;
  topInk: number;
  bottomInk: number;
}

function rasterizeAndExtract(strokes: Stroke[]): ExtractedFeatures {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let totalLen = 0;

  for (const s of strokes) {
    for (let i = 0; i < s.length; i++) {
      const p = s[i];
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
      if (i > 0) {
        totalLen += Math.hypot(p.x - s[i - 1].x, p.y - s[i - 1].y);
      }
    }
  }

  const w = Math.max(maxX - minX, 8);
  const h = Math.max(maxY - minY, 8);
  const aspect = w / h;
  const scale = Math.max(w, h);
  const padX = (scale - w) / 2;
  const padY = (scale - h) / 2;

  const norm = (p: Point): Point => ({
    x: 0.08 + ((p.x - minX + padX) / scale) * 0.84,
    y: 0.08 + ((p.y - minY + padY) / scale) * 0.84,
  });

  const grid = new Float32Array(GRID_LEN);
  let corners = 0;
  let closedCount = 0;
  let smoothSteps = 0;
  let totalAngles = 0;
  let diagSteps = 0;
  let totalSteps = 0;

  for (const s of strokes) {
    if (s.length === 1) {
      const np = norm(s[0]);
      drawSegment(grid, np.x, np.y, np.x, np.y);
      continue;
    }

    for (let i = 1; i < s.length; i++) {
      const a = norm(s[i - 1]);
      const b = norm(s[i]);
      drawSegment(grid, a.x, a.y, b.x, b.y);

      const dx = Math.abs(b.x - a.x);
      const dy = Math.abs(b.y - a.y);
      const len = Math.hypot(dx, dy);
      if (len > 0.005) {
        totalSteps += len;
        const ratio = Math.min(dx, dy) / Math.max(dx, dy, 1e-5);
        if (ratio > 0.42) diagSteps += len;
      }
    }

    // Closed-loop check
    const sFirst = s[0];
    const sLast = s[s.length - 1];
    if (s.length >= 6) {
      let sLen = 0;
      for (let i = 1; i < s.length; i++) {
        sLen += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y);
      }
      const gap = Math.hypot(sFirst.x - sLast.x, sFirst.y - sLast.y);
      if (sLen > 30 && gap < Math.max(scale * 0.24, sLen * 0.16)) {
        closedCount++;
      }
    }

    // Resample every ~12px to measure corners vs smooth curvature
    const sampled: Point[] = [s[0]];
    let acc = 0;
    for (let i = 1; i < s.length; i++) {
      acc += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y);
      if (acc >= 12) {
        sampled.push(s[i]);
        acc = 0;
      }
    }

    for (let i = 1; i < sampled.length - 1; i++) {
      const v1x = sampled[i].x - sampled[i - 1].x;
      const v1y = sampled[i].y - sampled[i - 1].y;
      const v2x = sampled[i + 1].x - sampled[i].x;
      const v2y = sampled[i + 1].y - sampled[i].y;
      const m1 = Math.hypot(v1x, v1y);
      const m2 = Math.hypot(v2x, v2y);
      if (m1 > 2 && m2 > 2) {
        const dot = (v1x * v2x + v1y * v2y) / (m1 * m2);
        totalAngles++;
        if (dot < 0.5) corners++;
        else if (dot < 0.96) smoothSteps++;
      }
    }
  }

  let centerInk = 0;
  let topInk = 0;
  let bottomInk = 0;
  let sumAll = 0;
  let symDot = 0;
  let symMag = 0;

  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const v = grid[y * GRID + x];
      const vMirror = grid[y * GRID + (GRID - 1 - x)];
      sumAll += v;
      symDot += v * vMirror;
      symMag += v * v;
      if (x >= 9 && x <= 18 && y >= 9 && y <= 18) centerInk += v;
      if (y < 9) topInk += v;
      if (y >= 19) bottomInk += v;
    }
  }

  const safeSum = Math.max(sumAll, 1);

  return {
    grid,
    aspect,
    closedCount,
    corners,
    curveRatio: totalAngles > 0 ? smoothSteps / totalAngles : 0,
    diagonalEnergy: totalSteps > 0 ? diagSteps / totalSteps : 0,
    hSymmetry: symMag > 0 ? symDot / symMag : 0,
    totalLen,
    centerInk: centerInk / safeSum,
    topInk: topInk / safeSum,
    bottomInk: bottomInk / safeSum,
  };
}

function makeTemplate(strokesList: Stroke[]): Float32Array {
  const g = new Float32Array(GRID_LEN);
  for (const s of strokesList) {
    for (let i = 1; i < s.length; i++) {
      drawSegment(g, s[i - 1].x, s[i - 1].y, s[i].x, s[i].y);
    }
  }
  return g;
}

function arcPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number,
  steps = 28
): Stroke {
  const pts: Stroke = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((startDeg + ((endDeg - startDeg) * i) / steps) * Math.PI) / 180;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}

function buildPrototypeStrokes(): Record<string, Stroke[][]> {
  const p: Record<string, Stroke[][]> = {};

  // 1. Sun
  const sunRays: Stroke[] = [arcPoints(0.5, 0.5, 0.21, 0.21, 0, 360, 28)];
  for (let i = 0; i < 8; i++) {
    const ang = (i * 45 * Math.PI) / 180;
    sunRays.push([
      { x: 0.5 + Math.cos(ang) * 0.28, y: 0.5 + Math.sin(ang) * 0.28 },
      { x: 0.5 + Math.cos(ang) * 0.43, y: 0.5 + Math.sin(ang) * 0.43 },
    ]);
  }
  p.sun = [sunRays];

  // 2. Heart
  const heartPts: Stroke = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(a), 3);
    const y = -(
      13 * Math.cos(a) -
      5 * Math.cos(2 * a) -
      2 * Math.cos(3 * a) -
      Math.cos(4 * a)
    );
    heartPts.push({ x: 0.5 + x / 40, y: 0.46 + y / 40 });
  }
  p.heart = [[heartPts]];

  // 3. House
  const houseBase: Stroke[] = [
    [
      { x: 0.14, y: 0.45 },
      { x: 0.5, y: 0.14 },
      { x: 0.86, y: 0.45 },
      { x: 0.14, y: 0.45 },
    ],
    [
      { x: 0.22, y: 0.45 },
      { x: 0.22, y: 0.88 },
      { x: 0.78, y: 0.88 },
      { x: 0.78, y: 0.45 },
    ],
  ];
  p.house = [
    houseBase,
    [
      ...houseBase,
      [
        { x: 0.43, y: 0.88 },
        { x: 0.43, y: 0.62 },
        { x: 0.57, y: 0.62 },
        { x: 0.57, y: 0.88 },
      ],
    ],
  ];

  // 4. Star
  const starPts: Stroke = [];
  for (const idx of [0, 2, 4, 1, 3, 0]) {
    const ang = (-90 + idx * 72) * (Math.PI / 180);
    starPts.push({
      x: 0.5 + Math.cos(ang) * 0.4,
      y: 0.52 + Math.sin(ang) * 0.4,
    });
  }
  const starOutline: Stroke = [];
  for (let i = 0; i <= 10; i++) {
    const ang = (-90 + i * 36) * (Math.PI / 180);
    const r = i % 2 === 0 ? 0.4 : 0.17;
    starOutline.push({
      x: 0.5 + Math.cos(ang) * r,
      y: 0.52 + Math.sin(ang) * r,
    });
  }
  p.star = [[starPts], [starOutline]];

  // 5. Tree
  p.tree = [
    [
      arcPoints(0.5, 0.36, 0.25, 0.23, 0, 360, 28),
      [
        { x: 0.5, y: 0.59 },
        { x: 0.5, y: 0.88 },
      ],
    ],
    [
      [
        { x: 0.5, y: 0.12 },
        { x: 0.78, y: 0.62 },
        { x: 0.22, y: 0.62 },
        { x: 0.5, y: 0.12 },
      ],
      [
        { x: 0.5, y: 0.62 },
        { x: 0.5, y: 0.88 },
      ],
    ],
  ];

  // 6. Fish
  p.fish = [
    [
      arcPoints(0.4, 0.5, 0.26, 0.18, 0, 360, 28),
      [
        { x: 0.66, y: 0.5 },
        { x: 0.88, y: 0.32 },
        { x: 0.88, y: 0.68 },
        { x: 0.66, y: 0.5 },
      ],
    ],
    [
      arcPoints(0.6, 0.5, 0.26, 0.18, 0, 360, 28),
      [
        { x: 0.34, y: 0.5 },
        { x: 0.12, y: 0.32 },
        { x: 0.12, y: 0.68 },
        { x: 0.34, y: 0.5 },
      ],
    ],
  ];

  // 7. Boat (hull + mast + sail)
  p.boat = [
    [
      [
        { x: 0.14, y: 0.62 },
        { x: 0.86, y: 0.62 },
        { x: 0.74, y: 0.84 },
        { x: 0.26, y: 0.84 },
        { x: 0.14, y: 0.62 },
      ],
      [
        { x: 0.5, y: 0.62 },
        { x: 0.5, y: 0.16 },
        { x: 0.8, y: 0.54 },
        { x: 0.5, y: 0.54 },
      ],
    ],
    [
      [
        { x: 0.14, y: 0.62 },
        { x: 0.86, y: 0.62 },
        { x: 0.74, y: 0.84 },
        { x: 0.26, y: 0.84 },
        { x: 0.14, y: 0.62 },
      ],
      [
        { x: 0.5, y: 0.62 },
        { x: 0.5, y: 0.16 },
        { x: 0.2, y: 0.54 },
        { x: 0.5, y: 0.54 },
      ],
    ],
  ];

  // 8. Cloud
  p.cloud = [
    [
      [
        ...arcPoints(0.3, 0.54, 0.16, 0.16, 110, 270, 14),
        ...arcPoints(0.5, 0.42, 0.18, 0.18, 195, 350, 14),
        ...arcPoints(0.72, 0.54, 0.16, 0.16, 260, 65, 14),
        { x: 0.26, y: 0.68 },
      ],
    ],
  ];

  // 9. Stairs
  p.stairs = [
    [
      [
        { x: 0.14, y: 0.84 },
        { x: 0.32, y: 0.84 },
        { x: 0.32, y: 0.64 },
        { x: 0.52, y: 0.64 },
        { x: 0.52, y: 0.44 },
        { x: 0.72, y: 0.44 },
        { x: 0.72, y: 0.24 },
        { x: 0.88, y: 0.24 },
      ],
    ],
    [
      [
        { x: 0.86, y: 0.84 },
        { x: 0.68, y: 0.84 },
        { x: 0.68, y: 0.64 },
        { x: 0.48, y: 0.64 },
        { x: 0.48, y: 0.44 },
        { x: 0.28, y: 0.44 },
        { x: 0.28, y: 0.24 },
        { x: 0.12, y: 0.24 },
      ],
    ],
  ];

  // 10. Clock
  p.clock = [
    [
      arcPoints(0.5, 0.5, 0.38, 0.38, 0, 360, 32),
      [
        { x: 0.5, y: 0.26 },
        { x: 0.5, y: 0.5 },
        { x: 0.68, y: 0.5 },
      ],
    ],
    [
      arcPoints(0.5, 0.5, 0.38, 0.38, 0, 360, 32),
      [
        { x: 0.5, y: 0.25 },
        { x: 0.5, y: 0.5 },
        { x: 0.64, y: 0.64 },
      ],
    ],
  ];

  // 11. Umbrella
  p.umbrella = [
    [
      [
        ...arcPoints(0.5, 0.48, 0.38, 0.32, 180, 360, 26),
        { x: 0.12, y: 0.48 },
      ],
      [
        { x: 0.5, y: 0.48 },
        { x: 0.5, y: 0.82 },
        ...arcPoints(0.58, 0.82, 0.08, 0.08, 180, 0, 12),
      ],
    ],
  ];

  // 12. Cup
  p.cup = [
    [
      [
        { x: 0.24, y: 0.36 },
        { x: 0.68, y: 0.36 },
        { x: 0.64, y: 0.82 },
        { x: 0.28, y: 0.82 },
        { x: 0.24, y: 0.36 },
      ],
      arcPoints(0.68, 0.54, 0.14, 0.14, -85, 85, 16),
    ],
  ];

  // 13. Ice cream
  p.icecream = [
    [
      [
        { x: 0.32, y: 0.46 },
        { x: 0.68, y: 0.46 },
        { x: 0.5, y: 0.9 },
        { x: 0.32, y: 0.46 },
      ],
      arcPoints(0.5, 0.32, 0.18, 0.17, 165, 375, 22),
    ],
  ];

  // 14. Eye
  p.eye = [
    [
      arcPoints(0.5, 0.72, 0.44, 0.34, 210, 330, 20),
      arcPoints(0.5, 0.28, 0.44, 0.34, 30, 150, 20),
      arcPoints(0.5, 0.5, 0.13, 0.13, 0, 360, 20),
    ],
  ];

  // 15. Car
  p.car = [
    [
      [
        { x: 0.12, y: 0.66 },
        { x: 0.14, y: 0.48 },
        { x: 0.28, y: 0.48 },
        { x: 0.36, y: 0.3 },
        { x: 0.66, y: 0.3 },
        { x: 0.74, y: 0.48 },
        { x: 0.88, y: 0.52 },
        { x: 0.88, y: 0.66 },
        { x: 0.12, y: 0.66 },
      ],
      arcPoints(0.3, 0.72, 0.09, 0.09, 0, 360, 16),
      arcPoints(0.7, 0.72, 0.09, 0.09, 0, 360, 16),
    ],
  ];

  // 16. Flower
  const flowerStrokes: Stroke[] = [
    arcPoints(0.5, 0.36, 0.09, 0.09, 0, 360, 16),
    [
      { x: 0.5, y: 0.56 },
      { x: 0.5, y: 0.88 },
    ],
  ];
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 90) * Math.PI) / 180;
    flowerStrokes.push(
      arcPoints(
        0.5 + Math.cos(a) * 0.17,
        0.36 + Math.sin(a) * 0.17,
        0.09,
        0.09,
        0,
        360,
        14
      )
    );
  }
  p.flower = [flowerStrokes];

  // 17. Key
  p.key = [
    [
      arcPoints(0.26, 0.5, 0.14, 0.14, 0, 360, 20),
      [
        { x: 0.4, y: 0.5 },
        { x: 0.86, y: 0.5 },
      ],
      [
        { x: 0.72, y: 0.5 },
        { x: 0.72, y: 0.66 },
      ],
      [
        { x: 0.84, y: 0.5 },
        { x: 0.84, y: 0.66 },
      ],
    ],
  ];

  // 18. Arrow (right and up)
  p.arrow = [
    [
      [
        { x: 0.14, y: 0.5 },
        { x: 0.84, y: 0.5 },
      ],
      [
        { x: 0.6, y: 0.26 },
        { x: 0.86, y: 0.5 },
        { x: 0.6, y: 0.74 },
      ],
    ],
    [
      [
        { x: 0.5, y: 0.86 },
        { x: 0.5, y: 0.16 },
      ],
      [
        { x: 0.26, y: 0.4 },
        { x: 0.5, y: 0.14 },
        { x: 0.74, y: 0.4 },
      ],
    ],
  ];

  // 19. Pencil (diagonal & vertical)
  p.pencil = [
    [
      [
        { x: 0.22, y: 0.78 },
        { x: 0.72, y: 0.28 },
        { x: 0.82, y: 0.18 },
        { x: 0.84, y: 0.3 },
        { x: 0.34, y: 0.8 },
        { x: 0.16, y: 0.84 },
        { x: 0.22, y: 0.78 },
      ],
    ],
    [
      [
        { x: 0.4, y: 0.72 },
        { x: 0.4, y: 0.24 },
        { x: 0.5, y: 0.12 },
        { x: 0.6, y: 0.24 },
        { x: 0.6, y: 0.72 },
        { x: 0.4, y: 0.72 },
      ],
    ],
  ];

  // 20. Cat (round face + 2 pointed ears + whiskers/eyes)
  p.cat = [
    [
      arcPoints(0.5, 0.56, 0.28, 0.26, 0, 360, 28),
      [
        { x: 0.26, y: 0.42 },
        { x: 0.26, y: 0.16 },
        { x: 0.42, y: 0.32 },
      ],
      [
        { x: 0.74, y: 0.42 },
        { x: 0.74, y: 0.16 },
        { x: 0.58, y: 0.32 },
      ],
      arcPoints(0.4, 0.52, 0.03, 0.03, 0, 360, 8),
      arcPoints(0.6, 0.52, 0.03, 0.03, 0, 360, 8),
    ],
  ];

  return p;
}

const PROTOTYPE_STROKES = buildPrototypeStrokes();

const TEMPLATES: Record<string, Float32Array[]> = (() => {
  const out: Record<string, Float32Array[]> = {};
  for (const [id, variants] of Object.entries(PROTOTYPE_STROKES)) {
    out[id] = variants.map((v) => makeTemplate(v));
  }
  return out;
})();

export function getGhostTemplate(id: string): Stroke[] {
  return PROTOTYPE_STROKES[id]?.[0] ?? [];
}

function cosineSim(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom > 0 ? dot / denom : 0;
}

export function classifyDoodle(strokes: Stroke[]): DoodleGuess[] {
  const validStrokes = strokes.filter((s) => s.length > 0);
  if (validStrokes.length === 0) return [];

  const f = rasterizeAndExtract(validStrokes);
  if (f.totalLen < 25) return [];

  const strokeCount = validStrokes.length;
  const scores: Record<string, number> = {};

  for (const prompt of DOODLE_PROMPTS) {
    const variants = TEMPLATES[prompt.id] ?? [];
    let bestSim = 0;
    for (const tpl of variants) {
      const sim = cosineSim(f.grid, tpl);
      if (sim > bestSim) bestSim = sim;
    }

    let s = bestSim * 4.6;

    switch (prompt.id) {
      case "sun":
        if (strokeCount >= 5) s += 0.58;
        if (f.hSymmetry > 0.6) s += 0.2;
        if (strokeCount <= 2) s -= 0.5;
        break;
      case "heart":
        if (f.closedCount >= 1 && f.hSymmetry > 0.65 && f.topInk > f.bottomInk) s += 0.4;
        break;
      case "house":
        if (strokeCount >= 2 && f.corners >= 4) s += 0.4;
        if (f.hSymmetry > 0.6) s += 0.18;
        break;
      case "star":
        if (f.corners >= 5 && f.diagonalEnergy > 0.35) s += 0.52;
        break;
      case "tree":
        if (strokeCount >= 2 && f.topInk > f.bottomInk) s += 0.32;
        break;
      case "fish":
        if (f.aspect > 1.2 && f.closedCount >= 1) s += 0.38;
        break;
      case "boat":
        if (strokeCount >= 2 && f.bottomInk > f.topInk * 0.85) s += 0.34;
        break;
      case "cloud":
        if (f.aspect > 1.15 && f.curveRatio > 0.45 && f.centerInk < 0.06) s += 0.38;
        break;
      case "stairs":
        if (f.closedCount === 0 && f.corners >= 4) s += 0.55;
        break;
      case "clock":
        if (f.closedCount >= 1 && f.centerInk > 0.055 && strokeCount >= 2) s += 0.58;
        if (strokeCount === 1 && f.centerInk < 0.04) s -= 0.5;
        break;
      case "umbrella":
        if (strokeCount >= 2 && f.topInk > f.bottomInk * 1.2) s += 0.42;
        break;
      case "cup":
        if (strokeCount >= 2 && f.closedCount >= 1) s += 0.25;
        break;
      case "icecream":
        if (f.aspect < 0.95 && f.topInk > f.bottomInk) s += 0.42;
        break;
      case "eye":
        if (f.aspect > 1.2 && f.centerInk > 0.06 && f.hSymmetry > 0.6) s += 0.5;
        break;
      case "car":
        if (f.aspect > 1.25 && strokeCount >= 2 && f.bottomInk > f.topInk) s += 0.46;
        break;
      case "flower":
        if (strokeCount >= 4 && f.topInk > f.bottomInk) s += 0.45;
        break;
      case "key":
        if (f.aspect > 1.2 && strokeCount >= 2 && f.closedCount >= 1) s += 0.42;
        break;
      case "arrow":
        if (f.closedCount === 0 && strokeCount <= 3 && f.corners >= 2) s += 0.45;
        break;
      case "pencil":
        if (f.diagonalEnergy > 0.35 && f.closedCount >= 1) s += 0.36;
        break;
      case "cat":
        if (strokeCount >= 3 && f.hSymmetry > 0.6 && f.topInk >= 0.2) s += 0.42;
        break;
      default:
        break;
    }

    scores[prompt.id] = s;
  }

  const values = Object.values(scores);
  const maxS = Math.max(...values);
  const temp = 2.6;
  const exps: Array<{ id: string; exp: number }> = [];
  let sumExp = 0;

  for (const prompt of DOODLE_PROMPTS) {
    const e = Math.exp((scores[prompt.id] - maxS) * temp);
    exps.push({ id: prompt.id, exp: e });
    sumExp += e;
  }

  exps.sort((a, b) => b.exp - a.exp);

  return exps.slice(0, 3).map((item) => ({
    id: item.id,
    confidence: Math.round((item.exp / Math.max(sumExp, 1e-6)) * 100),
  }));
}
