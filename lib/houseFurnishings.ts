import * as THREE from "three";
import type { AABB } from "./housePhysics";
import {
  makeAbstractMarbleCarpetTexture,
  makeBedspreadTexture,
  makeBlueStripedRugTexture,
  makeBlueTapchanCarpetTexture,
  makeCheckeredBagTexture,
  makeGrayBeigeTapchanCarpetTexture,
  makeGrayMarbleMatTexture,
  makeGrayOverlayRugTexture,
  makeHorseCalendarTexture,
  makeOrnateAmberDoorTexture,
  makeRedCarpetTexture,
} from "./houseTextures";

export interface RoomLightControl {
  light: THREE.PointLight;
  bulbMat?: THREE.MeshStandardMaterial;
  dayIntensity: number;
  nightIntensity: number;
  role?: "daliz" | "hammom" | "zal";
}

export interface InteractiveDoor {
  id: string;
  label: string;
  centerX: number;
  centerZ: number;
  baseY: number;
  pivot: THREE.Group;
  closedAngle: number;
  openAngle: number;
  isOpen: boolean;
  progress: number;
  closedCollider: AABB;
}

export interface FurnishingsResult {
  lights: RoomLightControl[];
  doors: InteractiveDoor[];
}

function addMesh(
  group: THREE.Group,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function buildAllFurnishings(group: THREE.Group): FurnishingsResult {
  const lights: RoomLightControl[] = [];
  const doors: InteractiveDoor[] = [];

  const registerLight = (
    x: number,
    y: number,
    z: number,
    color: string,
    distance: number,
    dayIntensity: number,
    nightIntensity: number,
    bulbMat?: THREE.MeshStandardMaterial,
    role?: "daliz" | "hammom" | "zal"
  ) => {
    const pt = new THREE.PointLight(color, dayIntensity, distance);
    pt.position.set(x, y, z);
    group.add(pt);
    lights.push({ light: pt, bulbMat, dayIntensity, nightIntensity, role });
  };

  const darkWood = new THREE.MeshStandardMaterial({ color: "#4A2B13", roughness: 0.78 });
  const honeyWood = new THREE.MeshStandardMaterial({ color: "#B87A44", roughness: 0.65 });
  const warmWood = new THREE.MeshStandardMaterial({ color: "#8C522B", roughness: 0.7 });
  const beigeWood = new THREE.MeshStandardMaterial({ color: "#C49A6C", roughness: 0.65 });
  const glossyBlack = new THREE.MeshStandardMaterial({
    color: "#18181B",
    roughness: 0.18,
    metalness: 0.15,
  });
  const glossyWhite = new THREE.MeshStandardMaterial({
    color: "#F8FAFC",
    roughness: 0.22,
    metalness: 0.05,
  });
  const pureWhite = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.35 });
  const silverMetal = new THREE.MeshStandardMaterial({
    color: "#CBD5E1",
    roughness: 0.28,
    metalness: 0.65,
  });
  const chromeMetal = new THREE.MeshStandardMaterial({
    color: "#E2E8F0",
    roughness: 0.15,
    metalness: 0.85,
  });
  const goldMetal = new THREE.MeshStandardMaterial({
    color: "#F59E0B",
    roughness: 0.25,
    metalness: 0.8,
  });
  const blueWaterMat = new THREE.MeshPhysicalMaterial({
    color: "#38BDF8",
    transparent: true,
    opacity: 0.68,
    roughness: 0.15,
  });
  const frostedGlassMat = new THREE.MeshPhysicalMaterial({
    color: "#E2E8F0",
    transparent: true,
    opacity: 0.65,
    roughness: 0.45,
  });

  const redCarpetMat = new THREE.MeshStandardMaterial({
    map: makeRedCarpetTexture(),
    roughness: 0.92,
  });
  const blueCarpetMat = new THREE.MeshStandardMaterial({
    map: makeBlueTapchanCarpetTexture(),
    roughness: 0.92,
  });
  const grayBeigeCarpetMat = new THREE.MeshStandardMaterial({
    map: makeGrayBeigeTapchanCarpetTexture(),
    roughness: 0.92,
  });
  const grayRugMat = new THREE.MeshStandardMaterial({
    map: makeGrayOverlayRugTexture(),
    roughness: 0.92,
  });
  const abstractCarpetMat = new THREE.MeshStandardMaterial({
    map: makeAbstractMarbleCarpetTexture(),
    roughness: 0.92,
  });
  const grayMarbleMat = new THREE.MeshStandardMaterial({
    map: makeGrayMarbleMatTexture(),
    roughness: 0.88,
  });
  const bedspreadMat = new THREE.MeshStandardMaterial({
    map: makeBedspreadTexture(),
    roughness: 0.85,
  });
  const checkeredBagMat = new THREE.MeshStandardMaterial({
    map: makeCheckeredBagTexture(),
    roughness: 0.65,
  });
  const blueStripedRugMat = new THREE.MeshStandardMaterial({
    map: makeBlueStripedRugTexture(),
    roughness: 0.9,
  });
  const horseCalendarMat = new THREE.MeshStandardMaterial({
    map: makeHorseCalendarTexture(),
    roughness: 0.5,
  });
  const burgundyMat = new THREE.MeshStandardMaterial({
    color: "#6B1D26",
    roughness: 0.92,
  });

  // =========================================================================
  // 1. DALIZ (x [6.4, 12.2], z [4.4, 11.2])
  // =========================================================================
  // Raised tapchan: x [6.4, 11.05], z [4.4, 6.95], height 0.45m
  addMesh(group, new THREE.BoxGeometry(4.56, 0.43, 2.46), darkWood, 8.76, 0.215, 5.71);
  addMesh(group, new THREE.BoxGeometry(3.8, 0.02, 0.02), glossyBlack, 8.76, 0.39, 6.95, false);
  addMesh(group, new THREE.BoxGeometry(4.46, 0.028, 2.38), blueCarpetMat, 8.76, 0.444, 5.71);

  // Flat seamless carpet threshold across Karidor archway (x=6.4, z [4.4, 6.5]) — NO stairs, completely level!
  addMesh(group, new THREE.BoxGeometry(0.28, 0.012, 1.98), abstractCarpetMat, 6.40, 0.456, 5.45, false);

  // Folded white sheet & iron near tapchan corner beside Karidor archway (Photo 6 & 7)
  addMesh(group, new THREE.BoxGeometry(0.46, 0.04, 0.56), pureWhite, 6.82, 0.478, 6.46, false);
  addMesh(group, new THREE.BoxGeometry(0.22, 0.11, 0.12), pureWhite, 6.72, 0.53, 6.08);

  // Front wooden baluster railing along z=6.92 (leaving West Karidor archway completely open!)
  addMesh(group, new THREE.BoxGeometry(4.56, 0.05, 0.06), warmWood, 8.76, 0.80, 6.91);
  for (let x = 6.56; x <= 10.96; x += 0.35) {
    addMesh(group, new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), warmWood, x, 0.62, 6.91);
    addMesh(group, new THREE.BoxGeometry(0.06, 0.05, 0.06), warmWood, x, 0.62, 6.91);
  }
  addMesh(group, new THREE.BoxGeometry(0.06, 0.05, 0.78), warmWood, 11.02, 0.80, 6.54);
  addMesh(group, new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), warmWood, 11.02, 0.62, 6.32);

  // East step-up wooden landing (x [11.05, 12.2], z [4.4, 6.95]) to Oshxona & Shay zona
  addMesh(group, new THREE.BoxGeometry(1.06, 0.30, 1.72), warmWood, 11.58, 0.15, 5.33);
  addMesh(group, new THREE.BoxGeometry(1.02, 0.02, 1.66), redCarpetMat, 11.58, 0.31, 5.33, false);
  addMesh(group, new THREE.BoxGeometry(1.06, 0.15, 0.68), darkWood, 11.58, 0.075, 6.56);
  addMesh(group, new THREE.BoxGeometry(1.02, 0.02, 0.64), redCarpetMat, 11.58, 0.16, 6.56, false);

  // Rolled red runner in Daliz
  const rolledRunner = addMesh(
    group,
    new THREE.CylinderGeometry(0.085, 0.085, 2.2, 14),
    redCarpetMat,
    9.2,
    0.085,
    7.85
  );
  rolledRunner.rotation.z = Math.PI / 2;

  // Black water cooler + 19L bottle on back-right of Daliz tapchan (Photo 6!)
  addMesh(group, new THREE.BoxGeometry(0.36, 0.92, 0.36), glossyBlack, 10.02, 0.45 + 0.46, 4.78);
  addMesh(group, new THREE.BoxGeometry(0.24, 0.22, 0.04), silverMetal, 10.02, 0.45 + 0.66, 4.97);
  addMesh(
    group,
    new THREE.CylinderGeometry(0.032, 0.026, 0.075, 10),
    new THREE.MeshStandardMaterial({ color: "#16A34A", roughness: 0.4 }),
    10.02,
    0.45 + 0.62,
    5.0
  );
  addMesh(group, new THREE.CylinderGeometry(0.14, 0.14, 0.36, 14), blueWaterMat, 10.02, 0.45 + 1.12, 4.78);
  addMesh(group, new THREE.CylinderGeometry(0.04, 0.08, 0.08, 12), blueWaterMat, 10.02, 0.45 + 0.93, 4.78);

  // Coat rack & blue water jug near south-west Daliz wall
  addMesh(group, new THREE.CylinderGeometry(0.22, 0.26, 0.04, 12), glossyBlack, 6.76, 0.02, 7.55);
  addMesh(group, new THREE.CylinderGeometry(0.025, 0.03, 1.72, 10), warmWood, 6.76, 0.86, 7.55);
  addMesh(
    group,
    new THREE.BoxGeometry(0.28, 0.86, 0.32),
    new THREE.MeshStandardMaterial({ color: "#A6937C", roughness: 0.85 }),
    6.80,
    1.22,
    7.42
  );
  addMesh(
    group,
    new THREE.BoxGeometry(0.26, 0.72, 0.30),
    new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.85 }),
    6.82,
    1.26,
    7.68
  );
  addMesh(group, new THREE.CylinderGeometry(0.15, 0.15, 0.36, 14), blueWaterMat, 6.82, 0.18, 8.15);

  // Pedestal sink + mirror + drying bar + shoe rack along East Daliz wall (x=12.12)
  addMesh(group, new THREE.BoxGeometry(0.02, 1.2, 0.96), pureWhite, 12.115, 1.30, 7.65, false);
  addMesh(group, new THREE.CylinderGeometry(0.11, 0.14, 0.68, 12), pureWhite, 11.86, 0.34, 7.65);
  addMesh(group, new THREE.BoxGeometry(0.46, 0.15, 0.56), pureWhite, 11.84, 0.74, 7.65);
  addMesh(group, new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8), chromeMetal, 12.01, 0.86, 7.65);
  addMesh(group, new THREE.BoxGeometry(0.03, 0.64, 0.46), glossyBlack, 12.10, 1.50, 7.65);
  addMesh(
    group,
    new THREE.BoxGeometry(0.035, 0.56, 0.38),
    new THREE.MeshStandardMaterial({ color: "#BAE6FD", roughness: 0.1, metalness: 0.55 }),
    12.09,
    1.50,
    7.65
  );
  addMesh(group, new THREE.BoxGeometry(0.11, 0.02, 0.44), frostedGlassMat, 12.04, 1.15, 7.65);

  addMesh(group, new THREE.BoxGeometry(0.08, 0.07, 1.05), pureWhite, 12.07, 1.12, 9.25);
  addMesh(group, new THREE.BoxGeometry(0.08, 0.07, 1.05), pureWhite, 12.07, 0.95, 9.25);
  addMesh(group, new THREE.BoxGeometry(0.36, 0.52, 1.05), darkWood, 11.90, 0.26, 9.25);
  addMesh(group, new THREE.BoxGeometry(0.38, 0.04, 1.07), warmWood, 11.90, 0.52, 9.25);
  for (const sz of [8.92, 9.25, 9.58]) {
    addMesh(group, new THREE.BoxGeometry(0.22, 0.11, 0.12), glossyBlack, 11.88, 0.59, sz - 0.04);
    addMesh(group, new THREE.BoxGeometry(0.22, 0.11, 0.12), glossyBlack, 11.88, 0.59, sz + 0.09);
  }

  // Hanging light bulb in Daliz
  addMesh(group, new THREE.CylinderGeometry(0.012, 0.012, 0.52, 6), pureWhite, 9.3, 2.79, 8.5, false);
  const dalizBulbMat = new THREE.MeshStandardMaterial({
    color: "#FFFBEB",
    emissive: "#FEF08A",
    emissiveIntensity: 0.7,
  });
  addMesh(group, new THREE.SphereGeometry(0.095, 12, 12), dalizBulbMat, 9.3, 2.50, 8.5, false);
  registerLight(9.3, 2.40, 8.5, "#FFF3D6", 11, 0.85, 3.6, dalizBulbMat, "daliz");

  // =========================================================================
  // 2. OSHXONA (x [6.4, 9.7], z [0.0, 4.4] + x [9.7, 12.2], z [2.3, 4.4])
  // =========================================================================
  addMesh(group, new THREE.BoxGeometry(2.05, 0.012, 2.85), redCarpetMat, 8.38, 0.012, 2.32, false);
  addMesh(group, new THREE.BoxGeometry(1.52, 0.014, 2.10), grayRugMat, 8.34, 0.02, 2.36, false);

  // Refrigerator + upper cabinet near front-left corner
  addMesh(group, new THREE.BoxGeometry(0.68, 1.90, 0.68), silverMetal, 6.84, 0.95, 3.88);
  addMesh(group, new THREE.BoxGeometry(0.70, 0.02, 0.69), glossyBlack, 6.84, 1.20, 3.88, false);
  addMesh(group, new THREE.BoxGeometry(0.64, 0.44, 0.64), glossyWhite, 6.82, 2.14, 3.88);

  // Long kitchen counter along West wall (x=6.48..7.10, z=0.92..3.04 leaving z=3.36 clear for vent!)
  addMesh(group, new THREE.BoxGeometry(0.62, 0.85, 2.12), beigeWood, 6.81, 0.425, 1.98);
  addMesh(group, new THREE.BoxGeometry(0.66, 0.05, 2.16), glossyBlack, 6.82, 0.875, 1.98);
  addMesh(group, new THREE.BoxGeometry(0.03, 0.64, 2.16), glossyBlack, 6.50, 1.22, 1.98);
  for (const hz of [1.12, 1.56, 2.00, 2.44, 2.88]) {
    addMesh(group, new THREE.BoxGeometry(0.03, 0.18, 0.022), glossyBlack, 7.13, 0.68, hz, false);
  }
  addMesh(group, new THREE.BoxGeometry(0.45, 0.02, 0.56), silverMetal, 6.84, 0.905, 1.98, false);
  addMesh(
    group,
    new THREE.CylinderGeometry(0.014, 0.014, 0.18, 8),
    new THREE.MeshStandardMaterial({ color: "#15803D", roughness: 0.35 }),
    6.64,
    0.99,
    1.98
  );

  // Upper wall cabinets
  addMesh(group, new THREE.BoxGeometry(0.38, 0.76, 1.66), glossyWhite, 6.69, 1.92, 2.22);
  addMesh(group, new THREE.BoxGeometry(0.38, 0.76, 0.52), frostedGlassMat, 6.69, 1.92, 1.08);
  for (const hz of [1.52, 1.98, 2.44, 2.90]) {
    addMesh(group, new THREE.BoxGeometry(0.03, 0.16, 0.022), glossyBlack, 6.89, 1.72, hz, false);
  }
  addMesh(group, new THREE.BoxGeometry(0.46, 0.68, 0.36), glossyWhite, 7.36, 1.90, 0.28);

  // Gas stove + kettle
  addMesh(group, new THREE.BoxGeometry(0.65, 0.88, 0.64), silverMetal, 6.82, 0.44, 0.44);
  addMesh(group, new THREE.BoxGeometry(0.03, 0.44, 0.48), glossyBlack, 7.155, 0.42, 0.44, false);
  addMesh(
    group,
    new THREE.CylinderGeometry(0.095, 0.115, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: "#7DD3FC", roughness: 0.35 }),
    6.86,
    0.96,
    0.42
  );

  // North radiator under window
  for (let rx = 7.62; rx <= 8.48; rx += 0.105) {
    addMesh(group, new THREE.BoxGeometry(0.06, 0.56, 0.14), pureWhite, rx, 0.44, 0.18);
  }
  addMesh(group, new THREE.BoxGeometry(0.96, 0.04, 0.12), pureWhite, 8.05, 0.68, 0.18);

  // Low traditional dining table ("xontaxta")
  addMesh(group, new THREE.BoxGeometry(0.94, 0.05, 1.06), warmWood, 8.65, 0.32, 1.48);
  for (const [lx, lz] of [
    [8.25, 1.02],
    [9.05, 1.02],
    [8.25, 1.94],
    [9.05, 1.94],
  ]) {
    addMesh(group, new THREE.BoxGeometry(0.06, 0.3, 0.06), darkWood, lx, 0.15, lz);
  }

  // Boiler & washing machine in East alcove (x=12.1)
  addMesh(group, new THREE.CylinderGeometry(0.22, 0.22, 0.68, 16), pureWhite, 11.86, 1.82, 3.12);
  addMesh(group, new THREE.BoxGeometry(0.58, 0.85, 0.60), pureWhite, 11.80, 0.425, 3.12);
  addMesh(group, new THREE.BoxGeometry(0.59, 0.06, 0.60), silverMetal, 11.80, 0.86, 3.12, false);

  const oshxonaBulbMat = new THREE.MeshStandardMaterial({
    color: "#FFFBEB",
    emissive: "#FEF08A",
    emissiveIntensity: 0.7,
  });
  addMesh(group, new THREE.SphereGeometry(0.085, 10, 10), oshxonaBulbMat, 8.4, 2.66, 2.2, false);
  registerLight(8.4, 2.52, 2.2, "#FFF3D6", 10, 0.75, 3.2, oshxonaBulbMat);

  // =========================================================================
  // 3. HAMMOM (x [9.7, 12.2], z [0.0, 2.3])
  // =========================================================================
  const doorPivot = new THREE.Group();
  doorPivot.position.set(10.48, 0, 2.30);
  doorPivot.rotation.y = 1.42;
  const doorLeafMat = new THREE.MeshStandardMaterial({
    map: makeOrnateAmberDoorTexture(),
    roughness: 0.6,
  });
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.12, 0.045), doorLeafMat);
  doorLeaf.position.set(0.42, 1.06, 0);
  doorLeaf.castShadow = true;
  doorPivot.add(doorLeaf);
  const hammomHandle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.08), goldMetal);
  hammomHandle.position.set(0.74, 1.04, 0);
  doorPivot.add(hammomHandle);
  group.add(doorPivot);
  doors.push({
    id: "hammom-door",
    label: "Hammom eshigi",
    centerX: 10.9,
    centerZ: 2.3,
    baseY: 0,
    pivot: doorPivot,
    closedAngle: 0,
    openAngle: 1.42,
    isOpen: true,
    progress: 1,
    closedCollider: { minX: 10.45, maxX: 11.35, minZ: 2.23, maxZ: 2.37 },
  });

  // Mats
  addMesh(group, new THREE.BoxGeometry(0.78, 0.012, 1.10), grayMarbleMat, 10.35, 0.012, 1.48, false);
  addMesh(group, new THREE.BoxGeometry(0.58, 0.012, 0.84), burgundyMat, 11.20, 0.012, 1.50, false);

  // Corner bathtub (z=0.06..1.04 leaving z=1.30 clear for Hammom<->Shay vent!)
  addMesh(group, new THREE.BoxGeometry(1.34, 0.56, 0.98), pureWhite, 11.42, 0.28, 0.56);
  addMesh(group, new THREE.BoxGeometry(1.06, 0.04, 0.74), blueWaterMat, 11.40, 0.555, 0.57, false);
  addMesh(group, new THREE.BoxGeometry(0.18, 0.08, 0.08), chromeMetal, 10.92, 0.88, 0.14);
  addMesh(group, new THREE.BoxGeometry(0.22, 0.02, 0.22), chromeMetal, 11.98, 1.04, 0.20);
  addMesh(group, new THREE.BoxGeometry(0.22, 0.02, 0.22), chromeMetal, 11.98, 1.28, 0.20);

  // Sink + blue oval mirror + toilet along East wall (x=12.1)
  addMesh(group, new THREE.CylinderGeometry(0.10, 0.13, 0.66, 12), pureWhite, 11.86, 0.33, 1.66);
  addMesh(group, new THREE.BoxGeometry(0.44, 0.14, 0.48), pureWhite, 11.83, 0.72, 1.66);
  addMesh(group, new THREE.CylinderGeometry(0.015, 0.015, 0.11, 8), chromeMetal, 11.98, 0.83, 1.66);

  const mirrorFrame = addMesh(
    group,
    new THREE.CylinderGeometry(0.24, 0.24, 0.03, 18),
    new THREE.MeshStandardMaterial({ color: "#1D4ED8", roughness: 0.4 }),
    12.09,
    1.50,
    1.66
  );
  mirrorFrame.rotation.z = Math.PI / 2;
  mirrorFrame.scale.set(1.3, 1, 0.9);
  const mirrorGlass = addMesh(
    group,
    new THREE.CylinderGeometry(0.20, 0.20, 0.035, 18),
    new THREE.MeshStandardMaterial({ color: "#BAE6FD", roughness: 0.1, metalness: 0.6 }),
    12.08,
    1.50,
    1.66,
    false
  );
  mirrorGlass.rotation.z = Math.PI / 2;
  mirrorGlass.scale.set(1.25, 1, 0.85);
  addMesh(group, new THREE.BoxGeometry(0.11, 0.02, 0.38), frostedGlassMat, 12.02, 1.14, 1.66);

  addMesh(group, new THREE.BoxGeometry(0.20, 0.72, 0.36), pureWhite, 11.98, 0.36, 2.06);
  addMesh(group, new THREE.CylinderGeometry(0.18, 0.15, 0.40, 14), pureWhite, 11.75, 0.20, 2.06);

  const hammomLedMat = new THREE.MeshStandardMaterial({
    color: "#FFFFFF",
    emissive: "#E0F2FE",
    emissiveIntensity: 0.9,
  });
  addMesh(group, new THREE.BoxGeometry(0.46, 0.04, 0.46), hammomLedMat, 10.95, 2.86, 1.15, false);
  registerLight(10.95, 2.70, 1.15, "#F0F9FF", 8, 0.75, 3.0, hammomLedMat, "hammom");

  // =========================================================================
  // 4. SHAY ZONA (x [12.2, 17.2], z [0.0, 6.7])
  // Tapchan: x [14.0, 17.2], z [0.0, 5.4] -> wide z [5.4, 6.7] corridor to room 3!
  // =========================================================================
  addMesh(group, new THREE.BoxGeometry(3.12, 0.43, 5.32), darkWood, 15.56, 0.215, 2.72);
  addMesh(group, new THREE.BoxGeometry(3.04, 0.028, 5.22), grayBeigeCarpetMat, 15.56, 0.444, 2.72);

  const shayRailY = 0.45;
  // West railing (x=14.04) split by central step-in gap z [2.1, 3.3]
  addMesh(group, new THREE.BoxGeometry(0.06, 0.05, 2.02), honeyWood, 14.04, shayRailY + 0.34, 1.07);
  for (let z = 0.18; z <= 2.04; z += 0.32) {
    addMesh(group, new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), honeyWood, 14.04, shayRailY + 0.17, z);
  }
  addMesh(group, new THREE.BoxGeometry(0.06, 0.05, 2.02), honeyWood, 14.04, shayRailY + 0.34, 4.35);
  for (let z = 3.36; z <= 5.28; z += 0.32) {
    addMesh(group, new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), honeyWood, 14.04, shayRailY + 0.17, z);
  }
  // South railing (z=5.36)
  addMesh(group, new THREE.BoxGeometry(3.06, 0.05, 0.06), honeyWood, 15.58, shayRailY + 0.34, 5.36);
  for (let x = 14.26; x <= 17.02; x += 0.34) {
    addMesh(group, new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), honeyWood, x, shayRailY + 0.17, 5.36);
  }
  // Step-in wooden tread in central gap (z [2.1, 3.3])
  addMesh(group, new THREE.BoxGeometry(0.40, 0.24, 1.16), honeyWood, 13.82, 0.12, 2.70);

  // Festive tinsel garland
  const tinselGreen = new THREE.MeshStandardMaterial({ color: "#15803D", roughness: 0.45 });
  const tinselSilver = new THREE.MeshStandardMaterial({
    color: "#E2E8F0",
    roughness: 0.25,
    metalness: 0.7,
  });
  for (const zSpan of [
    [0.2, 2.0],
    [3.38, 5.28],
  ]) {
    for (let z = zSpan[0]; z <= zSpan[1]; z += 0.24) {
      addMesh(
        group,
        new THREE.SphereGeometry(0.045, 8, 8),
        Math.round(z * 10) % 2 === 0 ? tinselGreen : tinselSilver,
        14.04,
        shayRailY + 0.37,
        z,
        false
      );
    }
  }
  for (let x = 14.18; x <= 17.0; x += 0.26) {
    addMesh(
      group,
      new THREE.SphereGeometry(0.045, 8, 8),
      Math.round(x * 10) % 2 === 0 ? tinselGreen : tinselSilver,
      x,
      shayRailY + 0.37,
      5.36,
      false
    );
  }

  // Blue-gray plush sofa + 2 armchairs + dasturxon table on spacious Shay zona tapchan
  const plushBlueGray = new THREE.MeshStandardMaterial({ color: "#64748B", roughness: 0.82 });
  addMesh(group, new THREE.BoxGeometry(0.84, 0.36, 2.04), plushBlueGray, 16.52, 0.45 + 0.18, 2.05);
  addMesh(group, new THREE.BoxGeometry(0.20, 0.48, 2.04), plushBlueGray, 16.86, 0.45 + 0.54, 2.05);
  addMesh(group, new THREE.BoxGeometry(0.84, 0.30, 0.13), warmWood, 16.52, 0.45 + 0.38, 1.06);
  addMesh(group, new THREE.BoxGeometry(0.84, 0.30, 0.13), warmWood, 16.52, 0.45 + 0.38, 3.04);

  for (const [ax, az, rot] of [
    [15.22, 0.82, 0],
    [15.22, 3.28, Math.PI],
  ] as const) {
    const chairGrp = new THREE.Group();
    chairGrp.position.set(ax, 0.45, az);
    chairGrp.rotation.y = rot;
    addMesh(chairGrp, new THREE.BoxGeometry(0.72, 0.34, 0.72), plushBlueGray, 0, 0.17, 0);
    addMesh(chairGrp, new THREE.BoxGeometry(0.72, 0.44, 0.16), plushBlueGray, 0, 0.48, -0.28);
    addMesh(chairGrp, new THREE.BoxGeometry(0.11, 0.28, 0.68), warmWood, -0.34, 0.36, 0);
    addMesh(chairGrp, new THREE.BoxGeometry(0.11, 0.28, 0.68), warmWood, 0.34, 0.36, 0);
    group.add(chairGrp);
  }

  // Draped white tablecloth dining table ("dasturxon")
  addMesh(group, new THREE.BoxGeometry(0.82, 0.38, 1.32), warmWood, 15.22, 0.45 + 0.19, 2.05);
  addMesh(group, new THREE.BoxGeometry(0.88, 0.12, 1.38), pureWhite, 15.22, 0.45 + 0.36, 2.05);
  addMesh(group, new THREE.CylinderGeometry(0.065, 0.085, 0.12, 10), pureWhite, 15.22, 0.45 + 0.48, 1.88);
  addMesh(group, new THREE.CylinderGeometry(0.13, 0.11, 0.03, 12), goldMetal, 15.22, 0.45 + 0.43, 2.24);

  // Christmas tree ("archa"), gift boxes & metallic balloons on tapchan SE corner (x=16.52, z=4.68)
  const treeX = 16.52;
  const treeZ = 4.68;
  const treeBaseY = 0.46;
  const treeMat = new THREE.MeshStandardMaterial({ color: "#166534", roughness: 0.8 });
  addMesh(group, new THREE.CylinderGeometry(0.08, 0.09, 0.24, 8), darkWood, treeX, treeBaseY + 0.12, treeZ);
  addMesh(group, new THREE.ConeGeometry(0.46, 0.64, 8), treeMat, treeX, treeBaseY + 0.48, treeZ);
  addMesh(group, new THREE.ConeGeometry(0.35, 0.54, 8), treeMat, treeX, treeBaseY + 0.86, treeZ);
  addMesh(group, new THREE.ConeGeometry(0.24, 0.46, 8), treeMat, treeX, treeBaseY + 1.20, treeZ);
  const starMat = new THREE.MeshStandardMaterial({
    color: "#FACC15",
    emissive: "#F59E0B",
    emissiveIntensity: 0.75,
  });
  addMesh(group, new THREE.OctahedronGeometry(0.095, 0), starMat, treeX, treeBaseY + 1.50, treeZ);
  const ornColors = ["#EF4444", "#FACC15", "#38BDF8", "#EC4899"];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const tierR = i < 4 ? 0.34 : 0.22;
    const tierY = i < 4 ? treeBaseY + 0.44 : treeBaseY + 0.82;
    addMesh(
      group,
      new THREE.SphereGeometry(0.038, 8, 8),
      new THREE.MeshStandardMaterial({
        color: ornColors[i % ornColors.length],
        emissive: ornColors[i % ornColors.length],
        emissiveIntensity: 0.35,
      }),
      treeX + Math.cos(a) * tierR,
      tierY,
      treeZ + Math.sin(a) * tierR,
      false
    );
  }

  addMesh(
    group,
    new THREE.BoxGeometry(0.24, 0.20, 0.24),
    new THREE.MeshStandardMaterial({ color: "#DC2626", roughness: 0.5 }),
    15.72,
    treeBaseY + 0.10,
    4.86
  );
  addMesh(
    group,
    new THREE.BoxGeometry(0.20, 0.16, 0.20),
    new THREE.MeshStandardMaterial({ color: "#2563EB", roughness: 0.5 }),
    15.86,
    treeBaseY + 0.08,
    4.42
  );
  addMesh(
    group,
    new THREE.BoxGeometry(0.20, 0.24, 0.20),
    new THREE.MeshStandardMaterial({ color: "#F59E0B", roughness: 0.5 }),
    16.74,
    treeBaseY + 0.12,
    4.02
  );

  // Floating metallic balloons + chandelier bulb in Shay zona
  const balloonGold = new THREE.MeshStandardMaterial({
    color: "#FBBF24",
    metalness: 0.72,
    roughness: 0.2,
  });
  const balloonRed = new THREE.MeshStandardMaterial({
    color: "#EF4444",
    metalness: 0.65,
    roughness: 0.2,
  });
  addMesh(group, new THREE.SphereGeometry(0.14, 12, 12), balloonGold, 16.65, 2.02, 4.02);
  addMesh(group, new THREE.SphereGeometry(0.13, 12, 12), balloonRed, 16.38, 2.20, 3.82);

  const shayBulbMat = new THREE.MeshStandardMaterial({
    color: "#FFFBEB",
    emissive: "#FEF08A",
    emissiveIntensity: 0.8,
  });
  addMesh(group, new THREE.CylinderGeometry(0.24, 0.28, 0.06, 12), pureWhite, 14.7, 2.82, 3.3, false);
  addMesh(group, new THREE.SphereGeometry(0.115, 12, 12), shayBulbMat, 14.7, 2.68, 3.3, false);
  registerLight(14.7, 2.52, 3.3, "#FFF3D6", 11, 0.85, 3.6, shayBulbMat);

  // Interactive hinged interior doors helper
  const addHingedWoodDoor = (
    id: string,
    label: string,
    axis: "x" | "z",
    hingeX: number,
    hingeZ: number,
    width: number,
    openAngle: number,
    centerX: number,
    centerZ: number,
    closedCollider: AABB,
    withSantaSticker = false,
    baseY = 0
  ) => {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, baseY, hingeZ);
    const leafGeo =
      axis === "x"
        ? new THREE.BoxGeometry(width, 2.12, 0.05)
        : new THREE.BoxGeometry(0.05, 2.12, width);
    const leaf = new THREE.Mesh(leafGeo, darkWood);
    leaf.position.set(axis === "x" ? width / 2 : 0, 1.06, axis === "z" ? width / 2 : 0);
    leaf.castShadow = true;
    pivot.add(leaf);

    const handleGeo =
      axis === "x"
        ? new THREE.BoxGeometry(0.08, 0.026, 0.085)
        : new THREE.BoxGeometry(0.085, 0.026, 0.08);
    const handle = new THREE.Mesh(handleGeo, goldMetal);
    handle.position.set(axis === "x" ? width - 0.12 : 0, 1.04, axis === "z" ? width - 0.12 : 0);
    pivot.add(handle);

    if (withSantaSticker) {
      const santaSticker = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.34, 0.25),
        new THREE.MeshStandardMaterial({ color: "#DC2626", roughness: 0.5 })
      );
      santaSticker.position.set(-0.032, 1.56, width / 2);
      pivot.add(santaSticker);
      const santaBeard = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.15, 0.17), pureWhite);
      santaBeard.position.set(-0.035, 1.48, width / 2);
      pivot.add(santaBeard);
    }

    group.add(pivot);
    doors.push({
      id,
      label,
      centerX,
      centerZ,
      baseY,
      pivot,
      closedAngle: 0,
      openAngle,
      isOpen: false,
      progress: 0,
      closedCollider,
    });
  };

  // Room 3 door (x=17.2, z [5.48, 6.50])
  addHingedWoodDoor(
    "room3-door",
    "Room 3 eshigi",
    "z",
    17.20,
    5.52,
    0.94,
    1.42,
    17.2,
    5.99,
    { minX: 17.13, maxX: 17.27, minZ: 5.48, maxZ: 6.50 },
    true
  );

  // Shay zona door (Daliz <-> Shay zona, x=12.2, z [5.0, 6.1])
  addHingedWoodDoor(
    "shay-door",
    "Shay zona eshigi",
    "z",
    12.20,
    5.05,
    1.00,
    1.42,
    12.2,
    5.55,
    { minX: 12.13, maxX: 12.27, minZ: 5.0, maxZ: 6.1 }
  );

  // Zal door (Shay zona <-> Zal, z=6.7, x [12.6, 13.6])
  addHingedWoodDoor(
    "zal-door",
    "Zal eshigi",
    "x",
    12.63,
    6.70,
    0.94,
    -1.42,
    13.1,
    6.7,
    { minX: 12.6, maxX: 13.6, minZ: 6.63, maxZ: 6.77 }
  );

  // Room 1 door (Karidor <-> Room 1, z=4.4, x [3.5, 4.5], flush on y=0.45m)
  addHingedWoodDoor(
    "room1-door",
    "Room 1 eshigi",
    "x",
    3.53,
    4.40,
    0.94,
    1.42,
    4.0,
    4.4,
    { minX: 3.5, maxX: 4.5, minZ: 4.33, maxZ: 4.47 },
    false,
    0.45
  );

  // Room 2 door (Karidor <-> Room 2, z=6.5, x [3.6, 4.6], flush on y=0.45m)
  addHingedWoodDoor(
    "room2-door",
    "Room 2 eshigi",
    "x",
    3.63,
    6.50,
    0.94,
    -1.42,
    4.1,
    6.5,
    { minX: 3.6, maxX: 4.6, minZ: 6.43, maxZ: 6.57 },
    false,
    0.45
  );

  // West Wing (Karidor, Room 1, Room 2) rests at exact y = +0.45m level with Daliz tapchan!
  const westWingGroup = new THREE.Group();
  westWingGroup.position.y = 0.45;
  group.add(westWingGroup);
  ((group: THREE.Group) => {
  // =========================================================================
  // 5. KARIDOR (x [0.0, 6.4], z [4.4, 6.5])
  // =========================================================================
  for (let rz = 5.0; rz <= 5.85; rz += 0.105) {
    addMesh(group, new THREE.BoxGeometry(0.14, 0.58, 0.06), pureWhite, 0.18, 0.44, rz);
  }
  addMesh(group, new THREE.BoxGeometry(0.12, 0.04, 0.94), pureWhite, 0.18, 0.70, 5.42);
  addMesh(group, new THREE.CylinderGeometry(0.018, 0.018, 1.85, 8), pureWhite, 0.11, 0.16, 5.45, false);
  const pipeNorth1 = addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 3.0, 8),
    pureWhite,
    1.6,
    0.16,
    4.52,
    false
  );
  pipeNorth1.rotation.z = Math.PI / 2;
  const pipeNorth2 = addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 3.0, 8),
    pureWhite,
    1.6,
    0.72,
    4.52,
    false
  );
  pipeNorth2.rotation.z = Math.PI / 2;

  addMesh(group, new THREE.CylinderGeometry(0.06, 0.06, 0.065, 10), glossyBlack, 0.96, 0.06, 4.74);
  addMesh(group, new THREE.CylinderGeometry(0.06, 0.06, 0.065, 10), glossyBlack, 1.15, 0.06, 4.74);
  const dbBar = addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 0.17, 8),
    glossyBlack,
    1.055,
    0.06,
    4.74
  );
  dbBar.rotation.z = Math.PI / 2;

  // =========================================================================
  // 6. ROOM 1 — Kichik yotoqli divan (x [0.0, 6.4], z [0.0, 4.4] — Photo 3!)
  // =========================================================================
  // Spacious red ornate carpet in center
  addMesh(group, new THREE.BoxGeometry(4.45, 0.012, 3.05), redCarpetMat, 3.25, 0.012, 2.25, false);

  // North window blind + radiator + horizontal heating pipes
  const beigeBlindMat = new THREE.MeshStandardMaterial({ color: "#E5DEC9", roughness: 0.78 });
  addMesh(group, new THREE.BoxGeometry(2.45, 0.18, 0.08), beigeBlindMat, 3.2, 2.22, 0.13);
  addMesh(group, new THREE.BoxGeometry(2.38, 1.25, 0.03), beigeBlindMat, 3.2, 1.56, 0.11, false);
  for (let rx = 2.6; rx <= 3.8; rx += 0.11) {
    addMesh(group, new THREE.BoxGeometry(0.06, 0.56, 0.14), pureWhite, rx, 0.44, 0.18);
  }
  addMesh(group, new THREE.BoxGeometry(1.32, 0.04, 0.12), pureWhite, 3.2, 0.68, 0.18);
  const r1Pipe1 = addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 5.9, 8),
    pureWhite,
    3.2,
    0.16,
    0.11,
    false
  );
  r1Pipe1.rotation.z = Math.PI / 2;
  const r1Pipe2 = addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 5.9, 8),
    pureWhite,
    3.2,
    0.72,
    0.11,
    false
  );
  r1Pipe2.rotation.z = Math.PI / 2;

  // West wall (x=0.52): TWO dark wood sandiq chests + folded ko‘rpa quilts
  addMesh(group, new THREE.BoxGeometry(0.76, 0.52, 0.94), darkWood, 0.48, 0.26, 2.48);
  addMesh(
    group,
    new THREE.BoxGeometry(0.70, 0.22, 0.86),
    new THREE.MeshStandardMaterial({ color: "#86EFAC", roughness: 0.85 }),
    0.48,
    0.64,
    2.48
  );
  addMesh(
    group,
    new THREE.BoxGeometry(0.72, 0.26, 0.88),
    new THREE.MeshStandardMaterial({ color: "#38BDF8", roughness: 0.82 }),
    0.48,
    0.88,
    2.48
  );

  addMesh(group, new THREE.BoxGeometry(0.76, 0.54, 0.96), darkWood, 0.48, 0.27, 3.62);
  addMesh(
    group,
    new THREE.BoxGeometry(0.70, 0.48, 0.88),
    new THREE.MeshStandardMaterial({ color: "#F472B6", roughness: 0.85 }),
    0.48,
    0.78,
    3.62
  );
  addMesh(
    group,
    new THREE.BoxGeometry(0.72, 0.24, 0.90),
    new THREE.MeshStandardMaterial({ color: "#60A5FA", roughness: 0.82 }),
    0.48,
    1.14,
    3.62
  );

  // Dark emerald/teal tufted sofa-bed in north-west corner (x=1.42, z=0.88) + cushions
  const tealVelvet = new THREE.MeshStandardMaterial({ color: "#0F4C5C", roughness: 0.8 });
  addMesh(group, new THREE.BoxGeometry(1.75, 0.36, 0.96), tealVelvet, 1.38, 0.18, 0.72);
  addMesh(group, new THREE.BoxGeometry(1.75, 0.46, 0.20), tealVelvet, 1.38, 0.56, 0.30);
  addMesh(group, new THREE.BoxGeometry(0.32, 0.26, 0.14), pureWhite, 0.95, 0.46, 0.55);
  addMesh(group, new THREE.BoxGeometry(0.32, 0.26, 0.14), beigeWood, 1.40, 0.46, 0.55);
  for (let i = 0; i < 4; i++) {
    addMesh(
      group,
      new THREE.BoxGeometry(0.38, 0.38, 0.11),
      i % 2 === 0 ? burgundyMat : glossyBlack,
      0.32,
      0.20,
      1.38 + i * 0.15
    );
  }

  // East wall (x=6.30, Photo 3): Wall-mounted TV + outlet socket + Blazer chair + Red-trimmed study desk
  // Spaced so z=3.36 stays open for the Room 1 <-> Oshxona vent hatch!
  addMesh(group, new THREE.BoxGeometry(0.05, 0.62, 1.02), glossyBlack, 6.28, 1.56, 0.92);
  addMesh(group, new THREE.BoxGeometry(0.02, 0.10, 0.16), pureWhite, 6.31, 1.54, 1.56, false); // wall socket

  // Chair draped with slate-blue blazer + gray shirt directly under/right of TV (Photo 3)
  addMesh(group, new THREE.BoxGeometry(0.46, 0.05, 0.46), pureWhite, 5.90, 0.46, 1.25);
  for (const [cx, cz] of [
    [5.72, 1.07],
    [6.08, 1.07],
    [5.72, 1.43],
    [6.08, 1.43],
  ]) {
    addMesh(group, new THREE.BoxGeometry(0.05, 0.46, 0.05), pureWhite, cx, 0.23, cz);
  }
  addMesh(
    group,
    new THREE.BoxGeometry(0.18, 0.68, 0.52),
    new THREE.MeshStandardMaterial({ color: "#64748B", roughness: 0.8 }),
    6.12,
    0.72,
    1.25
  );
  addMesh(
    group,
    new THREE.BoxGeometry(0.20, 0.38, 0.28),
    new THREE.MeshStandardMaterial({ color: "#94A3B8", roughness: 0.8 }),
    6.08,
    0.88,
    1.25
  );

  // Red-trimmed white study desk + upper bookcase hutch (x=5.96, z=2.36) — leaves z=3.36 vent clear!
  const deskRed = new THREE.MeshStandardMaterial({ color: "#DC2626", roughness: 0.45 });
  addMesh(group, new THREE.BoxGeometry(0.66, 0.78, 1.32), pureWhite, 5.96, 0.39, 2.36);
  addMesh(group, new THREE.BoxGeometry(0.68, 0.04, 1.34), deskRed, 5.96, 0.79, 2.36);
  addMesh(group, new THREE.BoxGeometry(0.04, 0.48, 0.44), deskRed, 5.62, 0.28, 2.78);
  // Upper bookshelf hutch
  addMesh(group, new THREE.BoxGeometry(0.36, 0.86, 0.98), pureWhite, 6.10, 1.24, 2.20);
  addMesh(group, new THREE.BoxGeometry(0.38, 0.34, 0.38), deskRed, 6.08, 1.42, 1.94);
  for (let b = 0; b < 5; b++) {
    addMesh(
      group,
      new THREE.BoxGeometry(0.24, 0.22, 0.06),
      b % 2 === 0 ? deskRed : glossyBlack,
      6.06,
      0.98,
      1.95 + b * 0.14
    );
  }
  // Red-topped stool tucked cleanly
  addMesh(group, new THREE.BoxGeometry(0.36, 0.44, 0.38), pureWhite, 5.62, 0.22, 2.28);
  addMesh(group, new THREE.BoxGeometry(0.38, 0.04, 0.40), deskRed, 5.62, 0.44, 2.28);

  const r1BulbMat = new THREE.MeshStandardMaterial({
    color: "#FFFBEB",
    emissive: "#FEF08A",
    emissiveIntensity: 0.75,
  });
  addMesh(group, new THREE.SphereGeometry(0.09, 10, 10), r1BulbMat, 3.2, 2.48, 2.2, false);
  registerLight(3.2, 2.80, 2.2, "#FFF3D6", 10, 0.75, 3.4, r1BulbMat);

  // =========================================================================
  // 7. ROOM 2 — Katta spalniy (x [0.0, 6.4], z [6.5, 11.2] — Photos 1 & 2!)
  // =========================================================================
  // Large burgundy/red ornate carpet in center
  addMesh(group, new THREE.BoxGeometry(4.25, 0.012, 3.45), redCarpetMat, 3.25, 0.012, 8.95, false);

  // South window blind + radiator + black speaker on windowsill
  addMesh(group, new THREE.BoxGeometry(2.45, 0.18, 0.08), beigeBlindMat, 3.2, 2.22, 11.06);
  addMesh(group, new THREE.BoxGeometry(2.38, 1.25, 0.03), beigeBlindMat, 3.2, 1.56, 11.08, false);
  for (let rx = 2.6; rx <= 3.8; rx += 0.11) {
    addMesh(group, new THREE.BoxGeometry(0.06, 0.56, 0.14), pureWhite, rx, 0.44, 11.0);
  }
  addMesh(group, new THREE.BoxGeometry(1.32, 0.04, 0.12), pureWhite, 3.2, 0.68, 11.0);
  addMesh(group, new THREE.BoxGeometry(0.24, 0.30, 0.20), glossyBlack, 2.26, 1.08, 11.06);

  // Bed against WEST wall (x=0.14, z=9.05) facing East (+X), 3x4 light-gray padded headboard
  addMesh(group, new THREE.BoxGeometry(2.10, 0.38, 1.78), pureWhite, 1.18, 0.19, 9.05);
  addMesh(group, new THREE.BoxGeometry(2.04, 0.16, 1.72), bedspreadMat, 1.20, 0.46, 9.05);
  // Folded dark-navy jacket resting on foot of bed (Photo 1)
  addMesh(
    group,
    new THREE.BoxGeometry(0.36, 0.06, 1.05),
    new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.85 }),
    1.88,
    0.56,
    9.08
  );

  // Framed 3x4 tufted light-gray quilted headboard against West wall
  addMesh(group, new THREE.BoxGeometry(0.11, 1.14, 1.88), pureWhite, 0.14, 0.72, 9.05);
  const paddedGray = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.78 });
  const seamGray = new THREE.MeshStandardMaterial({ color: "#94A3B8", roughness: 0.8 });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      addMesh(
        group,
        new THREE.BoxGeometry(0.04, 0.26, 0.42),
        paddedGray,
        0.21,
        0.54 + row * 0.285,
        8.39 + col * 0.44,
        false
      );
      addMesh(
        group,
        new THREE.BoxGeometry(0.02, 0.014, 0.44),
        seamGray,
        0.20,
        0.40 + row * 0.285,
        8.39 + col * 0.44,
        false
      );
    }
  }
  addMesh(group, new THREE.BoxGeometry(0.42, 0.16, 0.66), pureWhite, 0.48, 0.61, 8.60);
  addMesh(group, new THREE.BoxGeometry(0.42, 0.16, 0.66), pureWhite, 0.48, 0.61, 9.50);

  // Tall modern white wardrobe ("shkaf") flush along North wall (x=1.82, z=6.92), clear of doorway
  addMesh(group, new THREE.BoxGeometry(2.10, 2.30, 0.62), glossyWhite, 1.82, 1.15, 6.90);
  for (const hx of [1.18, 1.56, 2.08, 2.46]) {
    addMesh(group, new THREE.BoxGeometry(0.025, 1.10, 0.03), glossyBlack, hx, 1.24, 7.22, false);
  }

  // White ornate dressing table ("tryumo") along EAST wall (x=6.04, z=8.05 — Photo 2!)
  addMesh(group, new THREE.BoxGeometry(0.50, 0.84, 1.56), glossyWhite, 6.06, 0.42, 8.05);
  // Subtle drawer/cabinet silver trim lines
  for (const dy of [0.22, 0.44, 0.66]) {
    addMesh(group, new THREE.BoxGeometry(0.02, 0.03, 0.46), silverMetal, 5.80, dy, 8.05, false);
  }
  // Ornate carved white mirror frame & glass
  addMesh(group, new THREE.BoxGeometry(0.07, 1.10, 1.44), glossyWhite, 6.26, 1.40, 8.05);
  addMesh(
    group,
    new THREE.BoxGeometry(0.075, 0.94, 1.26),
    new THREE.MeshStandardMaterial({ color: "#BAE6FD", roughness: 0.08, metalness: 0.62 }),
    6.25,
    1.38,
    8.05,
    false
  );
  // Top crown ornament on mirror
  addMesh(group, new THREE.CylinderGeometry(0.16, 0.22, 0.06, 10), glossyWhite, 6.26, 1.98, 8.05);

  // "tryumo oldini biroz toldir" — Photo 2 countertop clutter + small stool in front!
  // Left side: checkered handbag + strap + patterned scarf
  addMesh(group, new THREE.BoxGeometry(0.16, 0.17, 0.24), checkeredBagMat, 6.02, 0.93, 7.56);
  addMesh(
    group,
    new THREE.BoxGeometry(0.02, 0.34, 0.03),
    warmWood,
    5.82,
    0.72,
    7.56,
    false
  ); // hanging strap
  addMesh(
    group,
    new THREE.BoxGeometry(0.18, 0.10, 0.22),
    new THREE.MeshStandardMaterial({ color: "#F97316", roughness: 0.85 }),
    6.08,
    0.89,
    7.36
  );
  // Center: two clear plastic cups
  addMesh(group, new THREE.CylinderGeometry(0.04, 0.03, 0.11, 10), frostedGlassMat, 6.02, 0.90, 7.98);
  addMesh(group, new THREE.CylinderGeometry(0.04, 0.03, 0.11, 10), frostedGlassMat, 6.08, 0.90, 8.10);
  // Right side: green brush cup + blue spray bottle + cosmetic jars/bottles
  addMesh(
    group,
    new THREE.CylinderGeometry(0.055, 0.045, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: "#22C55E", roughness: 0.5 }),
    6.02,
    0.90,
    8.36
  );
  addMesh(
    group,
    new THREE.CylinderGeometry(0.035, 0.035, 0.19, 10),
    new THREE.MeshStandardMaterial({ color: "#0284C7", roughness: 0.3 }),
    6.04,
    0.94,
    8.56
  );
  addMesh(
    group,
    new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10),
    pureWhite,
    5.98,
    0.87,
    8.68
  );
  addMesh(
    group,
    new THREE.BoxGeometry(0.12, 0.06, 0.14),
    new THREE.MeshStandardMaterial({ color: "#F472B6", roughness: 0.6 }),
    6.06,
    0.87,
    8.48
  );
  // Cozy round vanity stool right in front of tryumo
  addMesh(group, new THREE.CylinderGeometry(0.22, 0.22, 0.42, 14), glossyWhite, 5.42, 0.21, 8.05);
  addMesh(group, new THREE.CylinderGeometry(0.23, 0.23, 0.07, 14), paddedGray, 5.42, 0.44, 8.05);

  // "room 2 ga truma yoniga biroz yuklarni qoy" — Photo 1: dark sandiq + tall stack of gray ko‘rpa & clothes beside tryumo!
  addMesh(group, new THREE.BoxGeometry(0.68, 0.54, 1.08), darkWood, 5.95, 0.27, 10.18);
  const darkQuiltMat = new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.88 });
  const altQuiltMat = new THREE.MeshStandardMaterial({ color: "#64748B", roughness: 0.88 });
  for (let q = 0; q < 6; q++) {
    addMesh(
      group,
      new THREE.BoxGeometry(0.62, 0.10, 0.98),
      q % 2 === 0 ? darkQuiltMat : altQuiltMat,
      5.95,
      0.59 + q * 0.105,
      10.18
    );
  }
  // Folded orange/white/dark clothes draped neatly on top of the stack (Photo 1)
  addMesh(
    group,
    new THREE.BoxGeometry(0.48, 0.08, 0.54),
    new THREE.MeshStandardMaterial({ color: "#EA580C", roughness: 0.85 }),
    5.92,
    1.25,
    10.12
  );
  addMesh(group, new THREE.BoxGeometry(0.40, 0.07, 0.36), pureWhite, 5.88, 1.31, 10.30);
  addMesh(group, new THREE.BoxGeometry(0.32, 0.24, 0.22), glossyBlack, 5.96, 0.66, 9.52);

  const r2BulbMat = new THREE.MeshStandardMaterial({
    color: "#FFFBEB",
    emissive: "#FEF08A",
    emissiveIntensity: 0.75,
  });
  addMesh(group, new THREE.SphereGeometry(0.09, 10, 10), r2BulbMat, 3.2, 2.48, 8.85, false);
  registerLight(3.2, 2.80, 8.85, "#FFF3D6", 10, 0.75, 3.4, r2BulbMat);
  })(westWingGroup);

  // =========================================================================
  // 8. ROOM 3 — Qorbobo xona (x [17.2, 21.6], z [0.0, 6.7] — Photos 4 & 5!)
  // =========================================================================
  // Two large ornate beige/black/white patterned carpets covering center
  addMesh(group, new THREE.BoxGeometry(3.65, 0.012, 2.75), abstractCarpetMat, 19.4, 0.012, 2.15, false);
  addMesh(group, new THREE.BoxGeometry(3.65, 0.012, 2.25), abstractCarpetMat, 19.4, 0.012, 4.95, false);

  // Light-blue striped rug + brown welcome doormat near West door (Photo 5!)
  addMesh(group, new THREE.BoxGeometry(1.75, 0.016, 1.45), blueStripedRugMat, 18.25, 0.018, 4.28, false);
  addMesh(group, new THREE.BoxGeometry(0.48, 0.014, 0.74), beigeWood, 17.56, 0.016, 5.98, false);

  // North wall (z=0.0): dark gold/brown patterned curtains + radiator + top wall heating pipe (Photo 4)
  const r3CurtainMat = new THREE.MeshStandardMaterial({ color: "#92724B", roughness: 0.85 });
  addMesh(group, new THREE.BoxGeometry(0.32, 2.18, 0.06), r3CurtainMat, 18.32, 1.24, 0.14);
  addMesh(group, new THREE.BoxGeometry(0.32, 2.18, 0.06), r3CurtainMat, 20.38, 1.24, 0.14);
  addMesh(group, new THREE.BoxGeometry(1.55, 1.65, 0.04), curtainSheerMatSafe(), 19.35, 1.52, 0.12, false);
  for (let rx = 18.92; rx <= 19.78; rx += 0.105) {
    addMesh(group, new THREE.BoxGeometry(0.06, 0.56, 0.14), pureWhite, rx, 0.44, 0.18);
  }
  addMesh(group, new THREE.BoxGeometry(0.96, 0.04, 0.12), pureWhite, 19.35, 0.68, 0.18);
  // High white horizontal heating pipe along East wall (Photo 4)
  const r3TopPipe = addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 6.2, 8),
    pureWhite,
    21.48,
    2.58,
    3.35,
    false
  );
  r3TopPipe.rotation.x = Math.PI / 2;

  // White 2-drawer nightstand ("tumbochka") + draped beige patterned winter jacket (Photo 4!)
  addMesh(group, new THREE.BoxGeometry(0.52, 0.60, 0.46), glossyWhite, 21.18, 0.30, 0.62);
  addMesh(group, new THREE.BoxGeometry(0.025, 0.025, 0.24), glossyBlack, 20.91, 0.44, 0.62, false);
  addMesh(group, new THREE.BoxGeometry(0.025, 0.025, 0.24), glossyBlack, 20.91, 0.22, 0.62, false);
  addMesh(
    group,
    new THREE.BoxGeometry(0.32, 0.48, 0.28),
    new THREE.MeshStandardMaterial({ color: "#D6C5B3", roughness: 0.85 }),
    21.16,
    0.26,
    1.04
  );

  // Low single bed along East wall (x=20.72, z=2.18) with slate-blue heart bedding & plaid pillows (Photo 4!)
  addMesh(group, new THREE.BoxGeometry(1.18, 0.36, 1.98), darkWood, 20.88, 0.18, 2.22);
  addMesh(
    group,
    new THREE.BoxGeometry(1.16, 0.14, 1.96),
    new THREE.MeshStandardMaterial({ color: "#93C5FD", roughness: 0.85 }),
    20.88,
    0.43,
    2.22
  );
  // Red heart/square accents on duvet
  for (const [hx, hz] of [
    [20.68, 1.88],
    [21.02, 2.15],
    [20.74, 2.62],
  ]) {
    addMesh(
      group,
      new THREE.BoxGeometry(0.11, 0.02, 0.11),
      new THREE.MeshStandardMaterial({ color: "#DC2626", roughness: 0.6 }),
      hx,
      0.505,
      hz,
      false
    );
  }
  addMesh(
    group,
    new THREE.BoxGeometry(0.56, 0.16, 0.42),
    new THREE.MeshStandardMaterial({ color: "#64748B", roughness: 0.85 }),
    20.92,
    0.58,
    1.52
  );
  addMesh(group, new THREE.BoxGeometry(0.46, 0.14, 0.38), pureWhite, 20.74, 0.57, 1.85);

  // Near West doorway wall (x=17.56, z=4.15 — Photo 5!):
  // 2026 Horse Calendar + wall switch/outlet
  addMesh(group, new THREE.BoxGeometry(0.02, 0.64, 0.46), horseCalendarMat, 17.29, 1.66, 4.78, false);
  addMesh(group, new THREE.BoxGeometry(0.02, 0.09, 0.14), pureWhite, 17.29, 1.16, 4.82, false);

  // Small white table draped with green leaf tablecloth + backpacks on top
  addMesh(group, new THREE.BoxGeometry(0.66, 0.72, 0.96), pureWhite, 17.64, 0.36, 3.98);
  addMesh(
    group,
    new THREE.BoxGeometry(0.72, 0.18, 1.02),
    new THREE.MeshStandardMaterial({ color: "#6EE7B7", roughness: 0.8 }),
    17.64,
    0.66,
    3.98
  );
  addMesh(group, new THREE.BoxGeometry(0.30, 0.18, 0.42), glossyBlack, 17.66, 0.84, 3.96);
  addMesh(group, new THREE.BoxGeometry(0.24, 0.12, 0.28), plushBlueGray, 17.68, 0.96, 4.02);

  // Red-and-black vacuum cleaner ("pilesos") neatly under the table (Photo 5)
  addMesh(
    group,
    new THREE.CylinderGeometry(0.14, 0.16, 0.32, 12),
    new THREE.MeshStandardMaterial({ color: "#DC2626", roughness: 0.45 }),
    17.62,
    0.16,
    3.94
  );

  // White ribbed plastic chair sitting on the blue striped rug in front of the table
  addMesh(group, new THREE.BoxGeometry(0.46, 0.05, 0.46), pureWhite, 18.38, 0.45, 4.02);
  addMesh(group, new THREE.BoxGeometry(0.05, 0.48, 0.46), pureWhite, 18.60, 0.69, 4.02);
  for (const [cx, cz] of [
    [18.18, 3.82],
    [18.58, 3.82],
    [18.18, 4.22],
    [18.58, 4.22],
  ]) {
    addMesh(group, new THREE.BoxGeometry(0.05, 0.45, 0.05), pureWhite, cx, 0.225, cz);
  }

  // Low wooden shelf + folded dark ko‘rpacha stack in Room 3 East corner (hiding anchor!)
  addMesh(group, new THREE.BoxGeometry(0.56, 0.92, 1.16), warmWood, 21.18, 0.46, 4.65);
  addMesh(
    group,
    new THREE.BoxGeometry(0.48, 0.18, 0.92),
    new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.88 }),
    20.75,
    0.10,
    4.65
  );
  addMesh(
    group,
    new THREE.BoxGeometry(0.46, 0.16, 0.86),
    new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.88 }),
    20.75,
    0.27,
    4.65
  );

  const r3BulbMat = new THREE.MeshStandardMaterial({
    color: "#FFFBEB",
    emissive: "#FEF08A",
    emissiveIntensity: 0.75,
  });
  addMesh(group, new THREE.SphereGeometry(0.09, 10, 10), r3BulbMat, 19.4, 2.66, 3.35, false);
  registerLight(19.4, 2.52, 3.35, "#FFF3D6", 11, 0.75, 3.4, r3BulbMat);

  // =========================================================================
  // 9. ZAL — Katta mehmonxona (x [12.2, 21.6], z [6.7, 11.2])
  // =========================================================================
  // Huge rich burgundy/red ornate carpet
  addMesh(group, new THREE.BoxGeometry(8.6, 0.014, 3.76), redCarpetMat, 16.9, 0.012, 8.95, false);

  // South wall (z=11.12): TWO large white PVC windows with slate-gray curtains + tulle + radiators
  const slateCurtainMat = new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.85 });
  for (const wx of [14.7, 19.0]) {
    addMesh(group, new THREE.BoxGeometry(1.45, 1.78, 0.04), curtainSheerMatSafe(), wx, 1.56, 11.04, false);
    addMesh(group, new THREE.BoxGeometry(0.38, 2.38, 0.07), slateCurtainMat, wx - 0.96, 1.22, 11.02);
    addMesh(group, new THREE.BoxGeometry(0.38, 2.38, 0.07), slateCurtainMat, wx + 0.96, 1.22, 11.02);
    for (let rx = wx - 0.48; rx <= wx + 0.48; rx += 0.105) {
      addMesh(group, new THREE.BoxGeometry(0.06, 0.56, 0.14), pureWhite, rx, 0.44, 10.98);
    }
    addMesh(group, new THREE.BoxGeometry(1.06, 0.04, 0.12), pureWhite, wx, 0.68, 10.98);
  }
  const zalPipe = addMesh(
    group,
    new THREE.CylinderGeometry(0.018, 0.018, 8.8, 8),
    pureWhite,
    16.9,
    0.16,
    11.06,
    false
  );
  zalPipe.rotation.z = Math.PI / 2;

  // Two low white banquet tables ("xontaxta") on opposite walls facing each other and touching the walls
  // West table touching West wall (x=12.28..13.18, z=8.15..9.75)
  addMesh(group, new THREE.BoxGeometry(0.90, 0.05, 1.60), pureWhite, 12.73, 0.32, 8.95);
  for (const [lx, lz] of [
    [12.36, 8.24],
    [13.10, 8.24],
    [12.36, 9.66],
    [13.10, 9.66],
  ]) {
    addMesh(group, new THREE.BoxGeometry(0.06, 0.3, 0.06), warmWood, lx, 0.15, lz);
  }
  // Open black laptop facing East (+X) + teapot + floor mat
  addMesh(group, new THREE.BoxGeometry(0.26, 0.02, 0.36), glossyBlack, 12.78, 0.355, 8.72);
  const laptopLid = addMesh(group, new THREE.BoxGeometry(0.018, 0.24, 0.36), glossyBlack, 12.65, 0.47, 8.72);
  laptopLid.rotation.z = 0.2;
  addMesh(group, new THREE.CylinderGeometry(0.065, 0.085, 0.11, 10), pureWhite, 12.72, 0.395, 9.32);
  addMesh(
    group,
    new THREE.BoxGeometry(0.62, 0.06, 0.82),
    new THREE.MeshStandardMaterial({ color: "#7C2D12", roughness: 0.85 }),
    13.56,
    0.045,
    8.95
  );

  // East table touching East wall (x=20.61..21.51, z=8.15..9.75)
  addMesh(group, new THREE.BoxGeometry(0.90, 0.05, 1.60), pureWhite, 21.06, 0.32, 8.95);
  for (const [lx, lz] of [
    [20.69, 8.24],
    [21.43, 8.24],
    [20.69, 9.66],
    [21.43, 9.66],
  ]) {
    addMesh(group, new THREE.BoxGeometry(0.06, 0.3, 0.06), warmWood, lx, 0.15, lz);
  }
  for (const gz of [8.55, 8.82, 9.08, 9.35]) {
    addMesh(group, new THREE.CylinderGeometry(0.058, 0.048, 0.015, 10), goldMetal, 21.04, 0.35, gz, false);
    addMesh(group, new THREE.CylinderGeometry(0.034, 0.026, 0.06, 10), goldMetal, 21.04, 0.385, gz, false);
  }

  // Folded colorful blankets/pillows ("yostiq / ko‘rpacha") lined along south window wall between the tables
  const cushionColors = ["#7C2D12", "#334155", "#991B1B", "#475569"];
  for (let i = 0; i < 4; i++) {
    addMesh(
      group,
      new THREE.BoxGeometry(0.88, 0.16, 0.62),
      new THREE.MeshStandardMaterial({ color: cushionColors[i % cushionColors.length], roughness: 0.85 }),
      14.85 + i * 1.35,
      0.09,
      10.48
    );
  }

  // 2 glowing multi-bulb crystal chandeliers in Zal
  const chandelierMat = new THREE.MeshStandardMaterial({
    color: "#FFFBEB",
    emissive: "#FDE68A",
    emissiveIntensity: 0.9,
  });
  for (const cx of [14.7, 19.0]) {
    addMesh(group, new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), goldMetal, cx, 2.76, 8.95, false);
    addMesh(group, new THREE.CylinderGeometry(0.32, 0.20, 0.24, 12), chandelierMat, cx, 2.50, 8.95, false);
    registerLight(cx, 2.35, 8.95, "#FFF3D6", 11, 0.75, 3.8, chandelierMat, "zal");
  }

  return { lights, doors };
}

function curtainSheerMatSafe() {
  return new THREE.MeshPhysicalMaterial({
    color: "#FFFFFF",
    transparent: true,
    opacity: 0.55,
    roughness: 0.8,
  });
}
