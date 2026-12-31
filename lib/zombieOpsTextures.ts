import * as THREE from "three";

export interface OpsTextureSet {
  asphalt: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  grassNight: THREE.CanvasTexture;
  hazard: THREE.CanvasTexture;
  concreteWall: THREE.CanvasTexture;
  sandbag: THREE.CanvasTexture;
  woodCrate: THREE.CanvasTexture;
  carMetal: THREE.CanvasTexture;
  sandstone: THREE.CanvasTexture;
  labFloor: THREE.CanvasTexture;
  labWall: THREE.CanvasTexture;
  crosswalk: THREE.CanvasTexture;
  facades: Map<string, THREE.CanvasTexture>;
  roofConcrete: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function wrapTex(
  canvas: HTMLCanvasElement,
  repX = 1,
  repY = 1,
  srgb = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repX, repY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createAsphaltTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rand = seededRand(101);
  ctx.fillStyle = "#22242b";
  ctx.fillRect(0, 0, 256, 256);

  // Gritty asphalt grain
  for (let i = 0; i < 3400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = 24 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2);
  }

  // Subtle dark oil stains
  for (let i = 0; i < 5; i++) {
    const gx = 30 + rand() * 196;
    const gy = 30 + rand() * 196;
    const gr = 14 + rand() * 22;
    const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
    grad.addColorStop(0, "rgba(10,10,14,0.45)");
    grad.addColorStop(1, "rgba(10,10,14,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hairline road cracks
  ctx.strokeStyle = "rgba(12,13,18,0.65)";
  ctx.lineWidth = 1.3;
  for (let k = 0; k < 4; k++) {
    let cx = rand() * 256;
    let cy = rand() * 256;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 7; s++) {
      cx += (rand() - 0.5) * 26;
      cy += (rand() - 0.5) * 26;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  return wrapTex(c, 2, 2);
}

function createCrosswalkTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const rand = seededRand(202);
  ctx.fillStyle = "#262830";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "rgba(241,245,249,0.72)";
  for (let x = 8; x < 120; x += 24) {
    ctx.fillRect(x, 12, 13, 104);
  }
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = `rgba(25,25,30,${0.12 + rand() * 0.25})`;
    ctx.fillRect(rand() * 128, rand() * 128, 2, 2);
  }
  return wrapTex(c, 1, 1);
}

function createSidewalkTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rand = seededRand(303);
  ctx.fillStyle = "#767a82";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const v = 96 + Math.floor(rand() * 44);
    ctx.fillStyle = `rgb(${v},${v},${v + 4})`;
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }

  // Concrete slab grid lines
  ctx.strokeStyle = "rgba(38,42,50,0.55)";
  ctx.lineWidth = 2;
  for (let g = 0; g <= 256; g += 64) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(256, g);
    ctx.stroke();
  }
  return wrapTex(c, 3, 3);
}

function createNightGrassTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rand = seededRand(404);
  ctx.fillStyle = "#1c2a22";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const g = 34 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${Math.floor(g * 0.68)},${g},${Math.floor(g * 0.72)})`;
    ctx.fillRect(rand() * 256, rand() * 256, 2, 3);
  }
  return wrapTex(c, 22, 32);
}

function createHazardTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#18181B";
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i + 16 + 128, 128);
    ctx.lineTo(i + 128, 128);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(0, 96, 128, 32);
  return wrapTex(c, 2, 1);
}

function createConcreteWallTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rand = seededRand(505);
  ctx.fillStyle = "#525d6d";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    const v = 64 + Math.floor(rand() * 40);
    ctx.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }
  // Vertical panel seams + rivets
  ctx.strokeStyle = "rgba(25,30,38,0.5)";
  ctx.lineWidth = 2;
  for (let x = 64; x < 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  // Bottom grime
  const grad = ctx.createLinearGradient(0, 180, 0, 256);
  grad.addColorStop(0, "rgba(15,18,24,0)");
  grad.addColorStop(1, "rgba(15,18,24,0.55)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 180, 256, 76);
  return wrapTex(c, 2, 1);
}

function createSandbagTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const rand = seededRand(606);
  ctx.fillStyle = "#8a795d";
  ctx.fillRect(0, 0, 128, 128);
  // Staggered sandbag rows
  for (let row = 0; row < 4; row++) {
    const y = row * 32;
    const offset = (row % 2) * 32;
    for (let x = -32; x < 128; x += 64) {
      const shade = 122 + Math.floor(rand() * 24);
      ctx.fillStyle = `rgb(${shade},${shade - 16},${shade - 40})`;
      ctx.fillRect(x + offset + 2, y + 2, 60, 28);
      ctx.strokeStyle = "rgba(38,30,20,0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + offset + 2, y + 2, 60, 28);
    }
  }
  return wrapTex(c, 2, 1);
}

function createWoodCrateTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = "#6e5033";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#3f2b19";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(120, 120);
  ctx.moveTo(120, 8);
  ctx.lineTo(8, 120);
  ctx.stroke();
  ctx.strokeStyle = "rgba(25,18,10,0.45)";
  ctx.lineWidth = 2;
  for (let y = 24; y < 110; y += 22) {
    ctx.beginPath();
    ctx.moveTo(8, y);
    ctx.lineTo(120, y);
    ctx.stroke();
  }
  return wrapTex(c, 1, 1);
}

function createCarMetalTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const rand = seededRand(707);
  ctx.fillStyle = "#c8c8cc";
  ctx.fillRect(0, 0, 128, 128);
  // Rust / scorch mottling
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(92,45,22,${0.12 + rand() * 0.25})`;
    ctx.beginPath();
    ctx.arc(rand() * 128, rand() * 128, 4 + rand() * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  return wrapTex(c, 1, 1);
}

function createRoofTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const rand = seededRand(808);
  ctx.fillStyle = "#333742";
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const v = 35 + Math.floor(rand() * 32);
    ctx.fillStyle = `rgb(${v},${v},${v + 5})`;
    ctx.fillRect(rand() * 128, rand() * 128, 2, 2);
  }
  return wrapTex(c, 2, 2);
}

function createFacadeTex(wallHex: string, windowHex: string, seed: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rand = seededRand(seed);

  // Darken daylight wall color for atmospheric night-ops facade
  const col = new THREE.Color(wallHex);
  col.multiplyScalar(0.58);
  ctx.fillStyle = `#${col.getHexString()}`;
  ctx.fillRect(0, 0, 256, 256);

  // Concrete/brick panel lines & subtle texture noise
  for (let i = 0; i < 1500; i++) {
    const alpha = 0.04 + rand() * 0.08;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(rand() * 256, rand() * 256, 3, 2);
  }

  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Multi-story windows: mix of dark shattered and faintly lit amber/cool interior
  const cols = 4;
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    for (let cl = 0; cl < cols; cl++) {
      const wx = 18 + cl * 58;
      const wy = 18 + r * 66;
      const ww = 34;
      const wh = 42;

      // Window frame
      ctx.fillStyle = "#18181b";
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      const roll = rand();
      if (roll < 0.24) {
        // Warm dimly lit apartment window
        ctx.fillStyle = windowHex;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(wx, wy, ww, wh);
        ctx.globalAlpha = 1;
      } else if (roll < 0.42) {
        // Faint cool TV/moonlight reflection
        ctx.fillStyle = "#334155";
        ctx.fillRect(wx, wy, ww, wh);
      } else {
        // Dark or shattered window
        ctx.fillStyle = "#090b10";
        ctx.fillRect(wx, wy, ww, wh);
        if (roll > 0.78) {
          // Shattered diagonal glint
          ctx.strokeStyle = "rgba(148,163,184,0.35)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(wx + 3, wy + 5);
          ctx.lineTo(wx + ww - 6, wy + wh - 8);
          ctx.stroke();
        }
      }
      // Mullion crossbars
      ctx.fillStyle = "#111318";
      ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
      ctx.fillRect(wx, wy + wh / 2 - 1, ww, 2);
    }
  }

  // Bottom street dirt darkening
  const grime = ctx.createLinearGradient(0, 175, 0, 256);
  grime.addColorStop(0, "rgba(8,10,14,0)");
  grime.addColorStop(1, "rgba(8,10,14,0.68)");
  ctx.fillStyle = grime;
  ctx.fillRect(0, 175, 256, 81);

  return wrapTex(c, 1, 1);
}

function createSandstoneTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rand = seededRand(909);
  ctx.fillStyle = "#9e774e";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,232,198,0.12)" : "rgba(45,28,12,0.15)";
    ctx.fillRect(rand() * 256, rand() * 256, 3, 2);
  }
  return wrapTex(c, 4, 4);
}

function createLabFloorTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#263140";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(15,23,42,0.65)";
  ctx.lineWidth = 2;
  for (let g = 0; g <= 256; g += 32) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, g);
    ctx.lineTo(256, g);
    ctx.stroke();
  }
  return wrapTex(c, 4, 6);
}

function createLabWallTex(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#3c4a5e";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 210, 256, 46);
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, 206, 256, 4);
  ctx.strokeStyle = "rgba(15,23,42,0.45)";
  ctx.lineWidth = 2;
  for (let x = 64; x < 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  return wrapTex(c, 2, 1);
}

export function createOpsTextureSet(): OpsTextureSet {
  const asphalt = createAsphaltTex();
  const sidewalk = createSidewalkTex();
  const grassNight = createNightGrassTex();
  const hazard = createHazardTex();
  const concreteWall = createConcreteWallTex();
  const sandbag = createSandbagTex();
  const woodCrate = createWoodCrateTex();
  const carMetal = createCarMetalTex();
  const sandstone = createSandstoneTex();
  const labFloor = createLabFloorTex();
  const labWall = createLabWallTex();
  const crosswalk = createCrosswalkTex();
  const roofConcrete = createRoofTex();
  const facades = new Map<string, THREE.CanvasTexture>();

  return {
    asphalt,
    sidewalk,
    grassNight,
    hazard,
    concreteWall,
    sandbag,
    woodCrate,
    carMetal,
    sandstone,
    labFloor,
    labWall,
    crosswalk,
    facades,
    roofConcrete,
    dispose() {
      asphalt.dispose();
      sidewalk.dispose();
      grassNight.dispose();
      hazard.dispose();
      concreteWall.dispose();
      sandbag.dispose();
      woodCrate.dispose();
      carMetal.dispose();
      sandstone.dispose();
      labFloor.dispose();
      labWall.dispose();
      crosswalk.dispose();
      roofConcrete.dispose();
      facades.forEach((t) => t.dispose());
      facades.clear();
    },
  };
}

export function getOrMakeFacadeTex(
  set: OpsTextureSet,
  wallHex: string,
  windowHex: string,
  seed: number
): THREE.CanvasTexture {
  const key = `${wallHex}_${windowHex}_${seed}`;
  let tex = set.facades.get(key);
  if (!tex) {
    tex = createFacadeTex(wallHex, windowHex, seed);
    set.facades.set(key, tex);
  }
  return tex;
}
