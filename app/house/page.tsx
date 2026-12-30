"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  ArrowLeft,
  Box,
  Compass,
  DoorOpen,
  Eye,
  EyeOff,
  Footprints,
  Layers,
  Lock,
  Moon,
  RotateCcw,
  Skull,
  Sun,
  Tag,
  User,
  Users,
} from "lucide-react";
import {
  HOUSE_DEPTH,
  HOUSE_ROOMS,
  HOUSE_WALLS,
  HOUSE_WIDTH,
  WALL_THICKNESS,
  type RoomSpec,
  type WallOpening,
  type WallSpec,
} from "@/lib/housePlan";
import {
  makeAbstractMarbleCarpetTexture,
  makeBeigeBlackGeoTexture,
  makeCreamGoldDamaskTexture,
  makeDamaskWallpaperTexture,
  makeHammomFloorTexture,
  makeLightWoodLaminateTexture,
  makeLinoleumTexture,
  makeMarbleTileTexture,
  makeMosaicTileTexture,
  makeRedCarpetTexture,
  makeRoom3OrnateCarpetTexture,
  makeSilverPlasterTexture,
  makeWroughtIronTransomTexture,
} from "@/lib/houseTextures";
import {
  buildAllFurnishings,
  type InteractiveDoor,
  type RoomLightControl,
} from "@/lib/houseFurnishings";
import {
  createBlockyCharacter,
  type BlockyCharacterController,
} from "@/lib/houseCharacter";
import {
  clampCameraPoint,
  detectRoomInfo,
  getTapchanSurfaceY,
  PLAYER_RADIUS,
  resolvePlayerCollision,
} from "@/lib/housePhysics";
import { playClick, playDoorSwing, playFootstep } from "@/lib/sound";

const HOUSE_CENTER = new THREE.Vector3(HOUSE_WIDTH / 2, 0.25, HOUSE_DEPTH / 2);
const CAM_3D_POS = new THREE.Vector3(10.8, 17.8, 24.0);
const CAM_2D_POS = new THREE.Vector3(10.8, 27.5, HOUSE_DEPTH / 2 + 0.001);
const SPAWN_POS = { x: 9.3, y: 0.0, z: 10.1 };
const FULL_WALL_HEIGHT = 3.15;

type AppMode = "selector" | "tour" | "orbit";
type TourCamMode = "first" | "third" | "plan";

interface CameraPreset {
  id: string;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: "umumiy", label: "Umumiy", pos: [10.8, 17.8, 24.0], target: [10.8, 0.25, 5.6] },
  { id: "daliz", label: "Daliz", pos: [9.3, 5.6, 14.5], target: [9.3, 0.6, 7.6] },
  { id: "oshxona", label: "Oshxona", pos: [9.2, 5.4, 7.8], target: [8.6, 0.7, 2.2] },
  { id: "hammom", label: "Hammom", pos: [10.8, 4.8, 5.2], target: [10.95, 0.7, 1.15] },
  { id: "karidor", label: "Karidor", pos: [6.8, 5.4, 9.2], target: [3.2, 0.9, 5.45] },
  { id: "room1", label: "Room 1", pos: [3.5, 6.0, 8.0], target: [3.2, 1.0, 2.2] },
  { id: "room2", label: "Room 2", pos: [3.5, 6.2, 14.8], target: [3.2, 1.0, 8.8] },
  { id: "shay", label: "Shay zona", pos: [14.7, 6.2, 10.4], target: [14.8, 0.7, 3.2] },
  { id: "room3", label: "Room 3", pos: [19.4, 6.0, 10.2], target: [19.4, 0.6, 3.3] },
  { id: "zal", label: "Zal", pos: [16.9, 6.4, 15.6], target: [16.9, 0.6, 8.95] },
];

function makeLabelTexture(
  lines: string[],
  accentColor = "#18181B"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 170;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.strokeStyle = "rgba(24, 24, 27, 0.16)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(14, 14, canvas.width - 28, canvas.height - 28, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (lines.length === 1) {
      ctx.font = "bold 46px system-ui, -apple-system, sans-serif";
      ctx.fillText(lines[0], canvas.width / 2, 85, canvas.width - 48);
    } else {
      ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
      ctx.fillText(lines[0], canvas.width / 2, 62, canvas.width - 48);
      ctx.fillStyle = "#52525B";
      ctx.font = "600 28px system-ui, -apple-system, sans-serif";
      ctx.fillText(lines[1], canvas.width / 2, 114, canvas.width - 48);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
  group.clear();
}

type LiningKind =
  | "daliz"
  | "oshxona"
  | "hammom"
  | "shay"
  | "karidor"
  | "room1"
  | "room2"
  | "room3"
  | "zal";

interface WallLiningZone {
  wallId: string;
  sideOffset: number;
  from: number;
  to: number;
  kind: LiningKind;
  floorY?: number;
}

const INTERIOR_LINING_ZONES: WallLiningZone[] = [
  // Daliz
  { wallId: "div-x64", sideOffset: 0.073, from: 4.4, to: 11.2, kind: "daliz" },
  { wallId: "div-x122", sideOffset: -0.073, from: 4.4, to: 11.2, kind: "daliz" },
  { wallId: "div-center-z44", sideOffset: 0.073, from: 6.4, to: 12.2, kind: "daliz" },
  { wallId: "ext-south", sideOffset: -0.073, from: 6.4, to: 12.2, kind: "daliz" },

  // Oshxona
  { wallId: "div-x64", sideOffset: 0.073, from: 0.0, to: 4.4, kind: "oshxona" },
  { wallId: "ext-north", sideOffset: 0.073, from: 6.4, to: 9.7, kind: "oshxona" },
  { wallId: "hammom-west", sideOffset: -0.073, from: 0.0, to: 2.3, kind: "oshxona" },
  { wallId: "hammom-south", sideOffset: 0.073, from: 9.7, to: 12.2, kind: "oshxona" },
  { wallId: "div-x122", sideOffset: -0.073, from: 2.3, to: 4.4, kind: "oshxona" },
  { wallId: "div-center-z44", sideOffset: -0.073, from: 6.4, to: 12.2, kind: "oshxona" },

  // Hammom
  { wallId: "hammom-west", sideOffset: 0.073, from: 0.0, to: 2.3, kind: "hammom" },
  { wallId: "div-x122", sideOffset: -0.073, from: 0.0, to: 2.3, kind: "hammom" },
  { wallId: "ext-north", sideOffset: 0.073, from: 9.7, to: 12.2, kind: "hammom" },
  { wallId: "hammom-south", sideOffset: -0.073, from: 9.7, to: 12.2, kind: "hammom" },

  // Shay zona
  { wallId: "div-x122", sideOffset: 0.073, from: 0.0, to: 6.7, kind: "shay" },
  { wallId: "div-east-x172", sideOffset: -0.073, from: 0.0, to: 6.7, kind: "shay" },
  { wallId: "ext-north", sideOffset: 0.073, from: 12.2, to: 17.2, kind: "shay" },
  { wallId: "div-east-z67", sideOffset: -0.073, from: 12.2, to: 17.2, kind: "shay" },

  // Karidor
  { wallId: "ext-west", sideOffset: 0.073, from: 4.4, to: 6.5, kind: "karidor", floorY: 0.45 },
  { wallId: "div-west-z44", sideOffset: 0.073, from: 0.0, to: 6.4, kind: "karidor", floorY: 0.45 },
  { wallId: "div-west-z65", sideOffset: -0.073, from: 0.0, to: 6.4, kind: "karidor", floorY: 0.45 },

  // Room 1
  { wallId: "ext-west", sideOffset: 0.073, from: 0.0, to: 4.4, kind: "room1", floorY: 0.45 },
  { wallId: "div-x64", sideOffset: -0.073, from: 0.0, to: 4.4, kind: "room1", floorY: 0.45 },
  { wallId: "ext-north", sideOffset: 0.073, from: 0.0, to: 6.4, kind: "room1", floorY: 0.45 },
  { wallId: "div-west-z44", sideOffset: -0.073, from: 0.0, to: 6.4, kind: "room1", floorY: 0.45 },

  // Room 2
  { wallId: "ext-west", sideOffset: 0.073, from: 6.5, to: 11.2, kind: "room2", floorY: 0.45 },
  { wallId: "div-x64", sideOffset: -0.073, from: 6.5, to: 11.2, kind: "room2", floorY: 0.45 },
  { wallId: "div-west-z65", sideOffset: 0.073, from: 0.0, to: 6.4, kind: "room2", floorY: 0.45 },
  { wallId: "ext-south", sideOffset: -0.073, from: 0.0, to: 6.4, kind: "room2", floorY: 0.45 },

  // Room 3
  { wallId: "div-east-x172", sideOffset: 0.073, from: 0.0, to: 6.7, kind: "room3" },
  { wallId: "ext-east", sideOffset: -0.073, from: 0.0, to: 6.7, kind: "room3" },
  { wallId: "ext-north", sideOffset: 0.073, from: 17.2, to: 21.6, kind: "room3" },
  { wallId: "div-east-z67", sideOffset: -0.073, from: 17.2, to: 21.6, kind: "room3" },

  // Zal
  { wallId: "div-x122", sideOffset: 0.073, from: 6.7, to: 11.2, kind: "zal" },
  { wallId: "ext-east", sideOffset: -0.073, from: 6.7, to: 11.2, kind: "zal" },
  { wallId: "div-east-z67", sideOffset: 0.073, from: 12.2, to: 21.6, kind: "zal" },
  { wallId: "ext-south", sideOffset: -0.073, from: 12.2, to: 21.6, kind: "zal" },
];

function buildWallsGroup(targetGroup: THREE.Group, wallHeight: number) {
  disposeGroup(targetGroup);

  const wallMat = new THREE.MeshStandardMaterial({
    color: "#F7F4EE",
    roughness: 0.85,
    metalness: 0.02,
  });
  const wallTopMat = new THREE.MeshStandardMaterial({
    color: "#DFD7C9",
    roughness: 0.9,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#7DD3FC",
    transparent: true,
    opacity: 0.44,
    roughness: 0.15,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const windowFrameMat = new THREE.MeshStandardMaterial({
    color: "#475569",
    roughness: 0.6,
  });
  const woodLeafMat = new THREE.MeshStandardMaterial({
    color: "#6B3E21",
    roughness: 0.72,
  });
  const gateLeafMat = new THREE.MeshStandardMaterial({
    color: "#2B2F33",
    roughness: 0.45,
    metalness: 0.45,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: "#D97706",
    roughness: 0.25,
    metalness: 0.8,
  });
  const silverMetal = new THREE.MeshStandardMaterial({
    color: "#CBD5E1",
    roughness: 0.3,
    metalness: 0.6,
  });
  const transomMat = new THREE.MeshStandardMaterial({
    map: makeWroughtIronTransomTexture(),
    transparent: true,
    roughness: 0.35,
  });

  const dalizWallMat = new THREE.MeshStandardMaterial({
    map: makeSilverPlasterTexture(),
    roughness: 0.82,
  });
  const dalizPlinthMat = new THREE.MeshStandardMaterial({
    color: "#1E2022",
    roughness: 0.7,
  });
  const oshxonaWallMat = new THREE.MeshStandardMaterial({
    color: "#FBE8D3",
    roughness: 0.85,
  });
  const hammomMarbleMat = new THREE.MeshStandardMaterial({
    map: makeMarbleTileTexture(),
    roughness: 0.42,
  });
  const shayWallMat = new THREE.MeshStandardMaterial({
    map: makeDamaskWallpaperTexture(),
    roughness: 0.84,
  });
  const karidorWallMat = new THREE.MeshStandardMaterial({
    color: "#F5EFE2",
    roughness: 0.86,
  });
  const room1WallMat = new THREE.MeshStandardMaterial({
    color: "#F5EEE3",
    roughness: 0.86,
  });
  const room2WallMat = new THREE.MeshStandardMaterial({
    map: makeSilverPlasterTexture(),
    color: "#EBEEF2",
    roughness: 0.84,
  });
  const room3WallMat = new THREE.MeshStandardMaterial({
    color: "#F6F0E6",
    roughness: 0.86,
  });
  const zalWallMat = new THREE.MeshStandardMaterial({
    map: makeCreamGoldDamaskTexture(),
    roughness: 0.82,
  });

  const frameMaterialCache = new Map<string, THREE.MeshStandardMaterial>();
  const getFrameMat = (hex: string) => {
    let mat = frameMaterialCache.get(hex);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.65 });
      frameMaterialCache.set(hex, mat);
    }
    return mat;
  };

  const addBox = (
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    mat: THREE.Material,
    castShadow = true
  ) => {
    if (sx <= 0.002 || sy <= 0.002 || sz <= 0.002) return;
    const geo = new THREE.BoxGeometry(sx, sy, sz);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    targetGroup.add(mesh);
  };

  const addWallSpan = (
    wall: WallSpec,
    from: number,
    to: number,
    yBottom: number,
    yTop: number
  ) => {
    const len = to - from;
    const hAdj =
      wall.axis === "z"
        ? Math.max(0.01, yTop - yBottom - 0.001)
        : yTop - yBottom;
    if (len <= 0.002 || hAdj <= 0.002) return;
    const mid = (from + to) / 2;
    const cy = yBottom + hAdj / 2;

    if (wall.axis === "x") {
      addBox(mid, cy, wall.fixed, len + WALL_THICKNESS, hAdj, WALL_THICKNESS, wallMat);
    } else {
      addBox(wall.fixed, cy, mid, WALL_THICKNESS, hAdj, len + WALL_THICKNESS, wallMat);
    }
  };

  const addLiningRect = (
    wall: WallSpec,
    sideOffset: number,
    from: number,
    to: number,
    yBottom: number,
    yTop: number,
    mat: THREE.Material
  ) => {
    const len = to - from;
    const h = yTop - yBottom;
    if (len <= 0.01 || h <= 0.01) return;
    const mid = (from + to) / 2;
    const cy = yBottom + h / 2;
    if (wall.axis === "x") {
      addBox(mid, cy, wall.fixed + sideOffset, len, h, 0.008, mat, false);
    } else {
      addBox(wall.fixed + sideOffset, cy, mid, 0.008, h, len, mat, false);
    }
  };

  const addFrameJamb = (
    wall: WallSpec,
    coord: number,
    yBottom: number,
    h: number,
    mat: THREE.Material,
    thickness = 0.06
  ) => {
    if (h <= 0.02) return;
    const depth = WALL_THICKNESS + 0.05;
    const cy = yBottom + h / 2;
    if (wall.axis === "x") {
      addBox(coord, cy, wall.fixed, thickness, h, depth, mat);
    } else {
      addBox(wall.fixed, cy, coord, depth, h, thickness, mat);
    }
  };

  const addOpeningFrame = (
    wall: WallSpec,
    op: WallOpening,
    hWall: number
  ) => {
    const frameMat = getFrameMat(op.frameColor ?? "#4A2B13");
    const frameH = Math.min(hWall, op.headY);

    if (
      op.kind === "door" ||
      op.kind === "wood_door" ||
      op.kind === "metal_gate"
    ) {
      const jambH = Math.max(0, frameH - op.sillY);
      if (jambH > 0.02) {
        addFrameJamb(wall, op.from + 0.03, op.sillY, jambH, frameMat, 0.06);
        addFrameJamb(wall, op.to - 0.03, op.sillY, jambH, frameMat, 0.06);
      }

      if (hWall >= op.headY - 0.02) {
        const mid = (op.from + op.to) / 2;
        const len = op.to - op.from;
        const depth = WALL_THICKNESS + 0.05;
        if (wall.axis === "x") {
          addBox(mid, op.headY - 0.03, wall.fixed, len, 0.06, depth, frameMat);
        } else {
          addBox(wall.fixed, op.headY - 0.03, mid, depth, 0.06, len, frameMat);
        }
      }

      if (op.kind === "wood_door" && frameH > 0.1) {
        const mid = (op.from + op.to) / 2;
        const len = op.to - op.from - 0.08;
        if (wall.axis === "x") {
          addBox(mid, frameH / 2, wall.fixed, len, frameH - 0.02, 0.05, woodLeafMat);
        } else {
          addBox(wall.fixed, frameH / 2, mid, 0.05, frameH - 0.02, len, woodLeafMat);
        }
      }

      if (op.kind === "metal_gate" && frameH > 0.1) {
        const transomBaseY = 2.28;
        const leafTop = Math.min(frameH, transomBaseY);
        const midGate = (op.from + op.to) / 2;
        const gateW = op.to - op.from - 0.12;
        const leafW = gateW / 2 - 0.03;

        if (leafTop > 0.05) {
          addBox(op.from + 0.06 + leafW / 2, leafTop / 2, wall.fixed, leafW, leafTop - 0.02, 0.055, gateLeafMat);
          addBox(op.to - 0.06 - leafW / 2, leafTop / 2, wall.fixed, leafW, leafTop - 0.02, 0.055, gateLeafMat);
          addBox(midGate, leafTop / 2, wall.fixed, 0.035, leafTop, 0.08, frameMat);

          const kalitkaW = 0.92;
          const kalitkaCX = op.from + 0.06 + leafW * 0.5;
          const kalitkaH = Math.min(leafTop - 0.04, 2.08);
          if (kalitkaH > 0.2) {
            addBox(kalitkaCX, kalitkaH / 2, wall.fixed, kalitkaW, kalitkaH, 0.068, gateLeafMat);
            addBox(kalitkaCX - kalitkaW / 2, kalitkaH / 2, wall.fixed, 0.02, kalitkaH, 0.085, frameMat, false);
            addBox(kalitkaCX + kalitkaW / 2, kalitkaH / 2, wall.fixed, 0.02, kalitkaH, 0.085, frameMat, false);
            if (leafTop >= 2.08) {
              addBox(kalitkaCX, 2.08, wall.fixed, kalitkaW + 0.02, 0.025, 0.085, frameMat, false);
            }
            if (leafTop > 1.08) {
              const handleX = kalitkaCX + kalitkaW / 2 - 0.09;
              addBox(handleX, 1.02, wall.fixed - 0.055, 0.09, 0.025, 0.04, brassMat, false);
              addBox(handleX, 1.02, wall.fixed + 0.055, 0.09, 0.025, 0.04, brassMat, false);
              addBox(handleX + 0.03, 0.90, wall.fixed - 0.05, 0.11, 0.022, 0.03, silverMetal, false);
            }
          }
        }

        if (frameH > transomBaseY + 0.08) {
          const tTop = Math.min(frameH, op.headY - 0.06);
          const tH = tTop - transomBaseY;
          const tMidY = transomBaseY + tH / 2;
          const panelW = (gateW - 0.12) / 3;
          addBox(midGate, transomBaseY, wall.fixed, gateW, 0.05, 0.09, frameMat);
          for (let ti = 0; ti < 3; ti++) {
            const tx = op.from + 0.10 + panelW / 2 + ti * (panelW + 0.04);
            addBox(tx, tMidY, wall.fixed, panelW, tH - 0.04, 0.045, transomMat, false);
          }
        }
      }

      const mid = (op.from + op.to) / 2;
      const len = op.to - op.from;
      if (hWall > op.sillY + 0.01) {
        if (wall.axis === "x") {
          addBox(mid, op.sillY + 0.012, wall.fixed, len, 0.02, WALL_THICKNESS + 0.03, frameMat, false);
        } else {
          addBox(wall.fixed, op.sillY + 0.012, mid, WALL_THICKNESS + 0.03, 0.02, len, frameMat, false);
        }
      }
    }

    if (op.kind === "window" && hWall > op.sillY + 0.05) {
      const topGlass = Math.min(hWall, op.headY);
      const glassH = topGlass - op.sillY;
      const glassMidY = (op.sillY + topGlass) / 2;
      const mid = (op.from + op.to) / 2;
      const len = op.to - op.from;
      const wFrame = op.frameColor ? getFrameMat(op.frameColor) : windowFrameMat;

      if (wall.axis === "x") {
        addBox(mid, glassMidY, wall.fixed, len - 0.06, glassH, 0.035, glassMat, false);
        addBox(mid, op.sillY + 0.025, wall.fixed, len, 0.05, WALL_THICKNESS + 0.04, wFrame, false);
        addBox(op.from + 0.025, glassMidY, wall.fixed, 0.05, glassH, WALL_THICKNESS + 0.03, wFrame, false);
        addBox(op.to - 0.025, glassMidY, wall.fixed, 0.05, glassH, WALL_THICKNESS + 0.03, wFrame, false);
      } else {
        addBox(wall.fixed, glassMidY, mid, 0.035, glassH, len - 0.06, glassMat, false);
        addBox(wall.fixed, op.sillY + 0.025, mid, WALL_THICKNESS + 0.04, 0.05, len, wFrame, false);
        addBox(wall.fixed, glassMidY, op.from + 0.025, WALL_THICKNESS + 0.03, glassH, 0.05, wFrame, false);
        addBox(wall.fixed, glassMidY, op.to - 0.025, WALL_THICKNESS + 0.03, glassH, 0.05, wFrame, false);
      }
    }
  };

  for (const wall of HOUSE_WALLS) {
    const sorted = [...wall.openings].sort((a, b) => a.from - b.from);
    let cursor = wall.start;

    for (const op of sorted) {
      if (op.from > cursor) {
        addWallSpan(wall, cursor, op.from, 0, wallHeight);
      }

      if (op.sillY > 0) {
        addWallSpan(wall, op.from, op.to, 0, Math.min(wallHeight, op.sillY));
      }
      if (wallHeight > op.headY + 0.02) {
        addWallSpan(wall, op.from, op.to, op.headY, wallHeight);
      }
      addOpeningFrame(wall, op, wallHeight);

      cursor = Math.max(cursor, op.to);
    }

    if (cursor < wall.end) {
      addWallSpan(wall, cursor, wall.end, 0, wallHeight);
    }

    const getLiningMat = (kind: LiningKind) => {
      switch (kind) {
        case "daliz":
          return dalizWallMat;
        case "oshxona":
          return oshxonaWallMat;
        case "hammom":
          return hammomMarbleMat;
        case "shay":
          return shayWallMat;
        case "karidor":
          return karidorWallMat;
        case "room1":
          return room1WallMat;
        case "room2":
          return room2WallMat;
        case "room3":
          return room3WallMat;
        case "zal":
          return zalWallMat;
      }
    };

    const zones = INTERIOR_LINING_ZONES.filter((z) => z.wallId === wall.id);
    for (const zone of zones) {
      const mat = getLiningMat(zone.kind);
      const yBase = zone.floorY ?? 0;
      let zCursor = zone.from;
      for (const op of sorted) {
        if (op.to <= zone.from || op.from >= zone.to) continue;
        const segStart = Math.max(zCursor, zone.from);
        const segEnd = Math.min(op.from, zone.to);
        if (segEnd > segStart && wallHeight > yBase) {
          addLiningRect(wall, zone.sideOffset, segStart, segEnd, yBase, wallHeight, mat);
          if (zone.kind === "daliz") {
            addLiningRect(
              wall,
              zone.sideOffset * 1.04,
              segStart,
              segEnd,
              0,
              Math.min(wallHeight, 0.12),
              dalizPlinthMat
            );
          }
        }
        const opClampedFrom = Math.max(op.from, zone.from);
        const opClampedTo = Math.min(op.to, zone.to);
        if (op.sillY > yBase && opClampedTo > opClampedFrom && wallHeight > yBase) {
          addLiningRect(
            wall,
            zone.sideOffset,
            opClampedFrom,
            opClampedTo,
            yBase,
            Math.min(wallHeight, op.sillY),
            mat
          );
        }
        if (wallHeight > op.headY + 0.02 && opClampedTo > opClampedFrom) {
          addLiningRect(
            wall,
            zone.sideOffset,
            opClampedFrom,
            opClampedTo,
            Math.max(yBase, op.headY),
            wallHeight,
            mat
          );
        }
        zCursor = Math.max(zCursor, opClampedTo);
      }
      if (zCursor < zone.to && wallHeight > yBase) {
        addLiningRect(wall, zone.sideOffset, zCursor, zone.to, yBase, wallHeight, mat);
        if (zone.kind === "daliz") {
          addLiningRect(
            wall,
            zone.sideOffset * 1.04,
            zCursor,
            zone.to,
            0,
            Math.min(wallHeight, 0.12),
            dalizPlinthMat
          );
        }
      }
    }

    if (wallHeight <= 0.6) {
      const mid = (wall.start + wall.end) / 2;
      const len = wall.end - wall.start;
      const capY = wall.axis === "z" ? wallHeight + 0.004 : wallHeight + 0.005;
      if (wall.axis === "x") {
        addBox(mid, capY, wall.fixed, len + WALL_THICKNESS, 0.01, WALL_THICKNESS, wallTopMat, false);
      } else {
        addBox(wall.fixed, capY, mid, WALL_THICKNESS, 0.01, len + WALL_THICKNESS, wallTopMat, false);
      }
    }
  }
}

export default function HouseFloorPlanPage() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const dirRef = useRef<THREE.DirectionalLight | null>(null);
  const roomLightsRef = useRef<RoomLightControl[]>([]);
  const doorsRef = useRef<InteractiveDoor[]>([]);
  const wallsGroupRef = useRef<THREE.Group | null>(null);
  const ceilingGroupRef = useRef<THREE.Group | null>(null);
  const labelsGroupRef = useRef<THREE.Group | null>(null);
  const characterRef = useRef<BlockyCharacterController | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const camTargetAnimRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: CAM_3D_POS.clone(),
    target: HOUSE_CENTER.clone(),
    active: false,
  });

  // React UI state
  const [appMode, setAppMode] = useState<AppMode>("selector");
  const [tourCam, setTourCam] = useState<TourCamMode>("first");
  const [wallHeight, setWallHeight] = useState(2.4);
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [activePreset, setActivePreset] = useState<string>("umumiy");
  const [showLabels, setShowLabels] = useState(true);
  const [isNight, setIsNight] = useState(false);
  const [currentRoomName, setCurrentRoomName] = useState("Dahliz");
  const [nearbyDoor, setNearbyDoor] = useState<{
    id: string;
    label: string;
    isOpen: boolean;
  } | null>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [joystickThumb, setJoystickThumb] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  // High-frequency refs synced with React state for 60fps simulation loop
  const modeStateRef = useRef<{ appMode: AppMode; tourCam: TourCamMode }>({
    appMode: "selector",
    tourCam: "first",
  });
  const simRef = useRef({
    px: SPAWN_POS.x,
    py: SPAWN_POS.y,
    pz: SPAWN_POS.z,
    yaw: 0,
    pitch: -0.04,
    keys: new Set<string>(),
    joyX: 0,
    joyY: 0,
    stepAccum: 0,
    orbitPreviewAngle: 0.45,
    lastRoomId: "daliz",
    lastDoorKey: "",
    isMouseDragging: false,
    lookTouchId: null as number | null,
    lastTouchX: 0,
    lastTouchY: 0,
  });
  const joyPointerIdRef = useRef<number | null>(null);
  const joyOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const toggleNearestDoor = useCallback(() => {
    const { px, pz } = simRef.current;
    let bestDoor: InteractiveDoor | null = null;
    let bestDist = 1.55;
    for (const d of doorsRef.current) {
      const dist = Math.hypot(px - d.centerX, pz - d.centerZ);
      if (dist < bestDist) {
        bestDist = dist;
        bestDoor = d;
      }
    }
    if (!bestDoor) return;
    bestDoor.isOpen = !bestDoor.isOpen;
    playDoorSwing(bestDoor.isOpen);
    simRef.current.lastDoorKey = `${bestDoor.id}:${bestDoor.isOpen ? 1 : 0}`;
    setNearbyDoor({
      id: bestDoor.id,
      label: bestDoor.label,
      isOpen: bestDoor.isOpen,
    });
  }, []);

  const cycleTourCamera = useCallback(() => {
    setTourCam((prev) => {
      const next: TourCamMode =
        prev === "first" ? "third" : prev === "third" ? "plan" : "first";
      if (next === "plan" && document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      playClick();
      return next;
    });
  }, []);

  const startEkskursiya = useCallback(() => {
    playClick();
    simRef.current.px = SPAWN_POS.x;
    simRef.current.py = SPAWN_POS.y;
    simRef.current.pz = SPAWN_POS.z;
    simRef.current.yaw = 0;
    simRef.current.pitch = -0.04;
    simRef.current.stepAccum = 0;
    simRef.current.lastRoomId = "daliz";
    setCurrentRoomName("Dahliz");
    setTourCam("first");
    setAppMode("tour");
  }, []);

  const startOrbitMode = useCallback(() => {
    playClick();
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    setAppMode("orbit");
    setViewMode("3d");
    setActivePreset("umumiy");
    camTargetAnimRef.current = {
      pos: CAM_3D_POS.clone(),
      target: HOUSE_CENTER.clone(),
      active: true,
    };
  }, []);

  // Build Three.js Scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#F4F1EA");
    sceneRef.current = scene;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.08, 140);
    camera.position.copy(CAM_3D_POS);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    canvasRef.current = renderer.domElement;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(HOUSE_CENTER);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 2.5;
    controls.maxDistance = 46;
    controls.enabled = false;
    controls.update();
    controlsRef.current = controls;

    const onControlStart = () => {
      camTargetAnimRef.current.active = false;
    };
    controls.addEventListener("start", onControlStart);

    const hemi = new THREE.HemisphereLight("#FFFFFF", "#E2DCD0", 0.98);
    scene.add(hemi);
    hemiRef.current = hemi;

    const dirLight = new THREE.DirectionalLight("#FFFDF9", 0.9);
    dirLight.position.set(18, 26, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 70;
    dirLight.shadow.camera.left = -18;
    dirLight.shadow.camera.right = 18;
    dirLight.shadow.camera.top = 18;
    dirLight.shadow.camera.bottom = -18;
    scene.add(dirLight);
    dirRef.current = dirLight;

    const grid = new THREE.GridHelper(36, 36, "#DDD6C9", "#EAE4D9");
    grid.position.set(HOUSE_CENTER.x, -0.02, HOUSE_CENTER.z);
    scene.add(grid);

    const mosaicTex = makeMosaicTileTexture();
    const linoleumTex = makeLinoleumTexture();
    const hammomFloorTex = makeHammomFloorTexture();
    const redCarpetFloorTex = makeRedCarpetTexture();
    const abstractCarpetTex = makeAbstractMarbleCarpetTexture();
    const geoBeigeTex = makeBeigeBlackGeoTexture();
    const woodLaminateTex = makeLightWoodLaminateTexture();
    const room3CarpetTex = makeRoom3OrnateCarpetTexture();

    const floorsGroup = new THREE.Group();
    const labelsGroup = new THREE.Group();
    labelsGroupRef.current = labelsGroup;

    HOUSE_ROOMS.forEach((room: RoomSpec) => {
      let mat: THREE.MeshStandardMaterial;
      switch (room.floorKind) {
        case "mosaic":
          mat = new THREE.MeshStandardMaterial({ map: mosaicTex, roughness: 0.78, side: THREE.DoubleSide });
          break;
        case "linoleum":
          mat = new THREE.MeshStandardMaterial({ map: linoleumTex, roughness: 0.82, side: THREE.DoubleSide });
          break;
        case "hammom_tile":
          mat = new THREE.MeshStandardMaterial({ map: hammomFloorTex, roughness: 0.65, side: THREE.DoubleSide });
          break;
        case "red_carpet":
          mat = new THREE.MeshStandardMaterial({ map: redCarpetFloorTex, roughness: 0.9, side: THREE.DoubleSide });
          break;
        case "abstract_carpet":
          mat = new THREE.MeshStandardMaterial({ map: abstractCarpetTex, roughness: 0.9, side: THREE.DoubleSide });
          break;
        case "geo_beige":
          mat = new THREE.MeshStandardMaterial({ map: geoBeigeTex, roughness: 0.84, side: THREE.DoubleSide });
          break;
        case "wood_laminate":
          mat = new THREE.MeshStandardMaterial({ map: woodLaminateTex, roughness: 0.72, side: THREE.DoubleSide });
          break;
        case "room3_carpet":
          mat = new THREE.MeshStandardMaterial({ map: room3CarpetTex, roughness: 0.9, side: THREE.DoubleSide });
          break;
        case "warm_wood_border":
          mat = new THREE.MeshStandardMaterial({ color: "#B98350", roughness: 0.75, side: THREE.DoubleSide });
          break;
        default:
          mat = new THREE.MeshStandardMaterial({ color: room.floorColor, roughness: 0.94, side: THREE.DoubleSide });
          break;
      }

      const floorY = room.floorY ?? 0;
      room.rects.forEach((r) => {
        const w = r.x2 - r.x1;
        const d = r.z2 - r.z1;
        const cx = (r.x1 + r.x2) / 2;
        const cz = (r.z1 + r.z2) / 2;

        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(cx, floorY + 0.002, cz);
        mesh.receiveShadow = true;
        floorsGroup.add(mesh);
      });

      if (room.lines.length > 0) {
        const tex = makeLabelTexture(room.lines);
        const labelW = room.labelPos.maxW;
        const labelH = labelW * (170 / 480);
        const labelMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(labelW, labelH),
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            depthWrite: false,
          })
        );
        labelMesh.rotation.x = -Math.PI / 2;
        labelMesh.position.set(room.labelPos.x, 2.72, room.labelPos.z);
        labelsGroup.add(labelMesh);
      }
    });

    // Solid raised foundation plinth under West Wing (x [0, 6.4], z [0, 11.2], height 0.45m)
    const westPlinth = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.448, 11.2),
      new THREE.MeshStandardMaterial({ color: "#DED7CA", roughness: 0.9 })
    );
    westPlinth.position.set(3.2, 0.224, 5.6);
    westPlinth.receiveShadow = true;
    floorsGroup.add(westPlinth);

    scene.add(floorsGroup);
    scene.add(labelsGroup);

    const interiorGroup = new THREE.Group();
    const { lights, doors } = buildAllFurnishings(interiorGroup);
    roomLightsRef.current = lights;
    doorsRef.current = doors;
    scene.add(interiorGroup);

    const wallsGroup = new THREE.Group();
    wallsGroupRef.current = wallsGroup;
    buildWallsGroup(wallsGroup, 2.4);
    scene.add(wallsGroup);

    // Full ceiling group (shown in 1-shaxs & 3-shaxs walkthrough modes)
    const ceilingGroup = new THREE.Group();
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: "#FAF7F0",
      roughness: 0.92,
    });
    const roofTopMat = new THREE.MeshStandardMaterial({
      color: "#E7E1D6",
      roughness: 0.95,
    });
    const ceilingSlab = new THREE.Mesh(
      new THREE.BoxGeometry(HOUSE_WIDTH + WALL_THICKNESS, 0.06, HOUSE_DEPTH + WALL_THICKNESS),
      [roofTopMat, roofTopMat, roofTopMat, ceilingMat, roofTopMat, roofTopMat]
    );
    ceilingSlab.position.set(HOUSE_WIDTH / 2, FULL_WALL_HEIGHT + 0.03, HOUSE_DEPTH / 2);
    ceilingSlab.receiveShadow = true;
    ceilingGroup.add(ceilingSlab);
    ceilingGroup.visible = false;
    ceilingGroupRef.current = ceilingGroup;
    scene.add(ceilingGroup);

    // Blocky Roblox-style character
    const charController = createBlockyCharacter();
    charController.group.position.set(SPAWN_POS.x, SPAWN_POS.y, SPAWN_POS.z);
    charController.group.visible = false;
    characterRef.current = charController;
    scene.add(charController.group);

    // PointerLock & Mouse-Drag fallback listeners
    const canvas = renderer.domElement;
    const onPointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement === canvas);
    };
    const onMouseDown = (e: MouseEvent) => {
      const { appMode: am, tourCam: tc } = modeStateRef.current;
      if (am !== "tour" || tc === "plan") return;
      simRef.current.isMouseDragging = true;
      if (e.button === 0 && document.pointerLockElement !== canvas) {
        try {
          canvas.requestPointerLock?.();
        } catch {
          // Fallback mouse-drag works seamlessly
        }
      }
    };
    const onMouseUp = () => {
      simRef.current.isMouseDragging = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      const { appMode: am, tourCam: tc } = modeStateRef.current;
      if (am !== "tour" || tc === "plan") return;
      if (document.pointerLockElement === canvas || simRef.current.isMouseDragging) {
        simRef.current.yaw -= e.movementX * 0.0024;
        simRef.current.pitch = Math.max(
          -1.22,
          Math.min(1.22, simRef.current.pitch - e.movementY * 0.0022)
        );
      }
    };

    document.addEventListener("pointerlockchange", onPointerLockChange);
    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Animate hinged interior doors smoothly
      const closedBoxes = [];
      for (let i = 0; i < doorsRef.current.length; i++) {
        const door = doorsRef.current[i];
        const targetProg = door.isOpen ? 1 : 0;
        door.progress += (targetProg - door.progress) * Math.min(1, dt * 8.5);
        door.pivot.rotation.y = THREE.MathUtils.lerp(
          door.closedAngle,
          door.openAngle,
          door.progress
        );
        if (door.progress < 0.55) {
          closedBoxes.push(door.closedCollider);
        }
      }

      const { appMode: am, tourCam: tc } = modeStateRef.current;
      const s = simRef.current;

      if (am === "selector") {
        s.orbitPreviewAngle += dt * 0.14;
        const radius = 19.2;
        if (camera.fov !== 46) {
          camera.fov = 46;
          camera.updateProjectionMatrix();
        }
        camera.position.set(
          HOUSE_CENTER.x + Math.sin(s.orbitPreviewAngle) * radius,
          14.5,
          HOUSE_CENTER.z + Math.cos(s.orbitPreviewAngle) * radius
        );
        camera.lookAt(HOUSE_CENTER);
      } else if (am === "tour" && (tc === "first" || tc === "third")) {
        // Movement axes from yaw
        const fx = -Math.sin(s.yaw);
        const fz = -Math.cos(s.yaw);
        const rx = Math.cos(s.yaw);
        const rz = -Math.sin(s.yaw);

        let fwd = s.joyY;
        let right = s.joyX;
        if (s.keys.has("KeyW") || s.keys.has("ArrowUp")) fwd += 1;
        if (s.keys.has("KeyS") || s.keys.has("ArrowDown")) fwd -= 1;
        if (s.keys.has("KeyD") || s.keys.has("ArrowRight")) right += 1;
        if (s.keys.has("KeyA") || s.keys.has("ArrowLeft")) right -= 1;

        const mag = Math.hypot(fwd, right);
        if (mag > 1) {
          fwd /= mag;
          right /= mag;
        }

        const isSprint = s.keys.has("ShiftLeft") || s.keys.has("ShiftRight");
        const moveSpeed = isSprint ? 3.8 : 2.35;
        const prevX = s.px;
        const prevZ = s.pz;

        if (mag > 0.02) {
          const nextX = s.px + (fx * fwd + rx * right) * moveSpeed * dt;
          const nextZ = s.pz + (fz * fwd + rz * right) * moveSpeed * dt;
          const resolved = resolvePlayerCollision(nextX, nextZ, PLAYER_RADIUS, closedBoxes);
          s.px = resolved.x;
          s.pz = resolved.z;
        }

        const movedDist = Math.hypot(s.px - prevX, s.pz - prevZ);
        const isMoving = movedDist > 0.0008;

        // Smooth tapchan step-up Y
        const targetGroundY = getTapchanSurfaceY(s.px, s.pz);
        s.py += (targetGroundY - s.py) * Math.min(1, dt * 13);

        // Update character mesh & walk cycle
        charController.group.position.set(s.px, s.py, s.pz);
        charController.group.rotation.y = s.yaw;
        charController.animate(dt, moveSpeed / 2.35, isMoving);

        // Room detection + footsteps
        const room = detectRoomInfo(s.px, s.pz);
        if (room.id !== s.lastRoomId) {
          s.lastRoomId = room.id;
          setCurrentRoomName(room.label);
        }
        if (isMoving) {
          s.stepAccum += movedDist;
          if (s.stepAccum >= 0.52) {
            s.stepAccum = 0;
            playFootstep(room.surface);
          }
        } else {
          s.stepAccum = 0.25;
        }

        // Nearest interactive door check
        let bestDoor: InteractiveDoor | null = null;
        let bestDist = 1.55;
        for (let i = 0; i < doorsRef.current.length; i++) {
          const d = doorsRef.current[i];
          const dist = Math.hypot(s.px - d.centerX, s.pz - d.centerZ);
          if (dist < bestDist) {
            bestDist = dist;
            bestDoor = d;
          }
        }
        const nextDoorKey = bestDoor ? `${bestDoor.id}:${bestDoor.isOpen ? 1 : 0}` : "";
        if (nextDoorKey !== s.lastDoorKey) {
          s.lastDoorKey = nextDoorKey;
          setNearbyDoor(
            bestDoor
              ? { id: bestDoor.id, label: bestDoor.label, isOpen: bestDoor.isOpen }
              : null
          );
        }

        if (tc === "first") {
          if (camera.fov !== 66) {
            camera.fov = 66;
            camera.updateProjectionMatrix();
          }
          const headBob = isMoving
            ? Math.sin(charController.getWalkPhase() * 2) * 0.022
            : 0;
          camera.position.set(s.px, s.py + 1.38 + headBob, s.pz);
          camera.rotation.order = "YXZ";
          camera.rotation.set(s.pitch, s.yaw, 0);
        } else {
          // 3-shaxs over-the-shoulder / trailing camera
          if (camera.fov !== 60) {
            camera.fov = 60;
            camera.updateProjectionMatrix();
          }
          const desiredDist = 1.95;
          const desiredX = s.px - fx * desiredDist + rx * 0.22;
          const desiredZ = s.pz - fz * desiredDist + rz * 0.22;
          const safe = clampCameraPoint(s.px, s.pz, desiredX, desiredZ);
          const camY = Math.max(
            s.py + 0.35,
            Math.min(FULL_WALL_HEIGHT - 0.16, s.py + 1.56 - Math.sin(s.pitch) * 0.95)
          );
          camera.position.lerp(new THREE.Vector3(safe.x, camY, safe.z), Math.min(1, dt * 14));
          camera.lookAt(
            s.px + rx * 0.14 + fx * 0.6,
            s.py + 1.20 + Math.sin(s.pitch) * 0.75,
            s.pz + rz * 0.14 + fz * 0.6
          );
        }
      } else {
        // Orbit mode ("orbit" OR tourCam === "plan")
        if (camera.fov !== 45) {
          camera.fov = 45;
          camera.updateProjectionMatrix();
        }
        const anim = camTargetAnimRef.current;
        if (anim.active) {
          camera.position.lerp(anim.pos, 0.14);
          controls.target.lerp(anim.target, 0.14);
          if (
            camera.position.distanceTo(anim.pos) < 0.04 &&
            controls.target.distanceTo(anim.target) < 0.04
          ) {
            camera.position.copy(anim.pos);
            controls.target.copy(anim.target);
            anim.active = false;
          }
        }
        controls.update();
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      controls.removeEventListener("start", onControlStart);
      controls.dispose();
      disposeGroup(wallsGroup);
      disposeGroup(floorsGroup);
      disposeGroup(labelsGroup);
      disposeGroup(interiorGroup);
      disposeGroup(ceilingGroup);
      disposeGroup(charController.group);
      mosaicTex.dispose();
      linoleumTex.dispose();
      hammomFloorTex.dispose();
      redCarpetFloorTex.dispose();
      abstractCarpetTex.dispose();
      geoBeigeTex.dispose();
      woodLaminateTex.dispose();
      room3CarpetTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Keyboard bindings for Ekskursiya movement, [E] door, and [V] camera
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      simRef.current.keys.add(e.code);

      if (modeStateRef.current.appMode === "tour") {
        if (
          ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)
        ) {
          e.preventDefault();
        }
        if (e.code === "KeyE" && !e.repeat) {
          toggleNearestDoor();
        }
        if (e.code === "KeyV" && !e.repeat) {
          cycleTourCamera();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.code);
    };

    const onBlur = () => {
      simRef.current.keys.clear();
      simRef.current.isMouseDragging = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [cycleTourCamera, toggleNearestDoor]);

  // Sync mode, camera, walls, ceiling, character visibility, and labels
  useEffect(() => {
    modeStateRef.current = { appMode, tourCam };

    const isWalkthrough =
      appMode === "tour" && (tourCam === "first" || tourCam === "third");
    const effectiveWallH = isWalkthrough ? FULL_WALL_HEIGHT : wallHeight;

    if (wallsGroupRef.current) {
      buildWallsGroup(wallsGroupRef.current, effectiveWallH);
    }
    if (ceilingGroupRef.current) {
      ceilingGroupRef.current.visible = isWalkthrough;
    }
    if (characterRef.current) {
      characterRef.current.group.visible =
        appMode === "tour" && (tourCam === "third" || tourCam === "plan");
    }
    if (labelsGroupRef.current) {
      labelsGroupRef.current.visible =
        showLabels &&
        (appMode === "orbit" || (appMode === "tour" && tourCam === "plan"));
    }
    if (controlsRef.current) {
      const orbitActive =
        appMode === "orbit" || (appMode === "tour" && tourCam === "plan");
      controlsRef.current.enabled = orbitActive;
      if (orbitActive && appMode === "tour" && tourCam === "plan") {
        camTargetAnimRef.current = {
          pos: CAM_3D_POS.clone(),
          target: HOUSE_CENTER.clone(),
          active: true,
        };
      }
    }

    // Scale doors smoothly when user lowers cutaway walls in Reja mode
    doorsRef.current.forEach((d) => {
      if (isWalkthrough) {
        d.pivot.visible = true;
        d.pivot.scale.y = 1;
      } else {
        const avail = effectiveWallH - d.baseY;
        d.pivot.visible = avail > 0.12;
        d.pivot.scale.y = Math.max(0.1, Math.min(1, avail / 2.15));
      }
    });
  }, [appMode, tourCam, wallHeight, showLabels]);

  // Day ("Kunduz") / Night ("Tun") atmosphere update
  useEffect(() => {
    const scene = sceneRef.current;
    const hemi = hemiRef.current;
    const dir = dirRef.current;
    if (!scene || !hemi || !dir) return;

    if (isNight) {
      scene.background = new THREE.Color("#0F172A");
      hemi.intensity = 0.22;
      dir.intensity = 0.18;
      roomLightsRef.current.forEach((rl) => {
        rl.light.intensity = rl.nightIntensity;
        if (rl.bulbMat) rl.bulbMat.emissiveIntensity = 1.9;
      });
    } else {
      scene.background = new THREE.Color("#F4F1EA");
      hemi.intensity = 0.98;
      dir.intensity = 0.9;
      roomLightsRef.current.forEach((rl) => {
        rl.light.intensity = rl.dayIntensity;
        if (rl.bulbMat) rl.bulbMat.emissiveIntensity = 0.65;
      });
    }
  }, [isNight]);

  const switchCameraView = (next: "3d" | "2d") => {
    setViewMode(next);
    setActivePreset(next === "3d" ? "umumiy" : "");
    camTargetAnimRef.current = {
      pos: (next === "3d" ? CAM_3D_POS : CAM_2D_POS).clone(),
      target: HOUSE_CENTER.clone(),
      active: true,
    };
  };

  const focusRoom = (preset: CameraPreset) => {
    setActivePreset(preset.id);
    setViewMode("3d");
    camTargetAnimRef.current = {
      pos: new THREE.Vector3(...preset.pos),
      target: new THREE.Vector3(...preset.target),
      active: true,
    };
  };

  // Virtual thumb joystick handlers (touch/pointer friendly)
  const updateJoystick = (clientX: number, clientY: number) => {
    const maxR = 38;
    const dx = clientX - joyOriginRef.current.x;
    const dy = clientY - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const nx = dist > 1 ? (Math.cos(angle) * clamped) / maxR : 0;
    const ny = dist > 1 ? (Math.sin(angle) * clamped) / maxR : 0;
    simRef.current.joyX = nx;
    simRef.current.joyY = -ny; // up on screen = forward (+1)
    setJoystickThumb({ x: nx * maxR, y: ny * maxR });
  };

  const handleJoyPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyPointerIdRef.current = e.pointerId;
    joyOriginRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    joyPointerIdRef.current = null;
    simRef.current.joyX = 0;
    simRef.current.joyY = 0;
    setJoystickThumb({ x: 0, y: 0 });
  };

  // Right-side touch-look handlers (for mobile/touch without interfering with joystick)
  const handleLookTouchStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    simRef.current.lookTouchId = e.pointerId;
    simRef.current.lastTouchX = e.clientX;
    simRef.current.lastTouchY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleLookTouchMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    if (simRef.current.lookTouchId !== e.pointerId) return;
    const dx = e.clientX - simRef.current.lastTouchX;
    const dy = e.clientY - simRef.current.lastTouchY;
    simRef.current.lastTouchX = e.clientX;
    simRef.current.lastTouchY = e.clientY;
    simRef.current.yaw -= dx * 0.0052;
    simRef.current.pitch = Math.max(
      -1.22,
      Math.min(1.22, simRef.current.pitch - dy * 0.0046)
    );
  };

  const handleLookTouchEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (simRef.current.lookTouchId === e.pointerId) {
      simRef.current.lookTouchId = null;
    }
  };

  const isWalkthroughCam =
    appMode === "tour" && (tourCam === "first" || tourCam === "third");

  return (
    <div className="relative flex flex-1 flex-col bg-[#F4F1EA]">
      {/* Orbit Mode Top Bar */}
      {appMode === "orbit" && (
        <div className="border-b border-[#ECE7DF] bg-white/95 px-4 py-2.5 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setAppMode("selector");
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-2.5 py-1 text-xs font-bold text-[#18181B] hover:border-[#FF7A18]/50 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Rejimlar</span>
                </button>
                <h1 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B] sm:text-xl">
                  10 Xonali Uy — 3D Reja
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={startEkskursiya}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#FF7A18] px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#EA6A0B] cursor-pointer"
                >
                  <Footprints className="h-3.5 w-3.5" />
                  <span>Ekskursiya</span>
                </button>

                <div className="inline-flex rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] p-1">
                  <button
                    type="button"
                    onClick={() => switchCameraView("3d")}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      viewMode === "3d"
                        ? "bg-[#FF7A18] text-white shadow-xs"
                        : "text-[#52525B] hover:text-[#18181B]"
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchCameraView("2d")}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      viewMode === "2d"
                        ? "bg-[#FF7A18] text-white shadow-xs"
                        : "text-[#52525B] hover:text-[#18181B]"
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>2D Reja</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsNight((n) => !n)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    isNight
                      ? "border-slate-700 bg-slate-900 text-amber-300"
                      : "border-[#ECE7DF] bg-[#FAF8F5] text-[#18181B] hover:border-[#FF7A18]/40"
                  }`}
                >
                  {isNight ? (
                    <>
                      <Moon className="h-3.5 w-3.5" />
                      <span>Tun</span>
                    </>
                  ) : (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[#FF7A18]" />
                      <span>Kunduz</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowLabels((v) => !v)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    showLabels
                      ? "border-[#ECE7DF] bg-[#FAF8F5] text-[#18181B] hover:border-[#FF7A18]/40"
                      : "border-[#FF7A18] bg-[#FFF3E8] text-[#EA6A0B]"
                  }`}
                >
                  {showLabels ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-[#FF7A18]" />
                      <span>Nomlar</span>
                    </>
                  ) : (
                    <>
                      <Tag className="h-3.5 w-3.5 text-[#FF7A18]" />
                      <span>Nomlar</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3 py-1.5">
                  <Eye className="h-4 w-4 text-[#FF7A18] shrink-0" />
                  <label
                    htmlFor="wall-height-slider"
                    className="text-xs font-bold text-[#18181B] whitespace-nowrap"
                  >
                    Devor:
                  </label>
                  <input
                    id="wall-height-slider"
                    type="range"
                    min={0.3}
                    max={3.0}
                    step={0.1}
                    value={wallHeight}
                    onChange={(e) => setWallHeight(parseFloat(e.target.value))}
                    className="w-20 cursor-pointer accent-[#FF7A18] sm:w-28"
                  />
                  <span className="w-9 text-right text-xs font-extrabold text-[#EA6A0B] tabular-nums">
                    {wallHeight.toFixed(1)}m
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {CAMERA_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => focusRoom(preset)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    activePreset === preset.id
                      ? "bg-[#18181B] text-white"
                      : "border border-[#ECE7DF] bg-[#FAF8F5] text-[#52525B] hover:border-[#FF7A18]/40 hover:text-[#18181B]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full-Height 3D Canvas Stage */}
      <div className="relative flex-1 min-h-[540px] w-full overflow-hidden select-none">
        <div ref={mountRef} className="absolute inset-0 h-full w-full" />

        {/* Mobile Touch-Look Surface during Walkthrough */}
        {isWalkthroughCam && (
          <div
            onPointerDown={handleLookTouchStart}
            onPointerMove={handleLookTouchMove}
            onPointerUp={handleLookTouchEnd}
            onPointerCancel={handleLookTouchEnd}
            className="sm:hidden absolute inset-0 z-10 touch-none"
          />
        )}

        {/* === 1. START MODE SELECTOR OVERLAY === */}
        {appMode === "selector" && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#18181B]/30 p-4 backdrop-blur-[3px]">
            <div className="w-full max-w-lg rounded-3xl border border-[#ECE7DF] bg-[#FAF8F5]/95 p-6 shadow-2xl backdrop-blur-md sm:p-7">
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-extrabold text-[#EA6A0B]">
                  <Compass className="h-3.5 w-3.5" />
                  10 Xonali Real Uy • 3D
                </span>
                <h1 className="mt-3 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] sm:text-3xl">
                  Uy bo‘ylab sayohat
                </h1>
                <p className="mt-1.5 text-sm text-[#52525B]">
                  O‘zingizga mos rejimni tanlang va xonalarni yaqindan ko‘ring.
                </p>
              </div>

              <div className="mt-6 grid gap-3">
                {/* Oddiy Ekskursiya (Playable Now) */}
                <button
                  type="button"
                  onClick={startEkskursiya}
                  className="group flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl bg-[#FF7A18] p-4 text-left text-white shadow-lg shadow-[#FF7A18]/25 transition-all hover:-translate-y-0.5 hover:bg-[#EA6A0B] cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
                      <Footprints className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="font-[family-name:var(--font-fredoka)] text-lg font-bold">
                        Oddiy Ekskursiya
                      </div>
                      <div className="text-xs text-white/90">
                        1-shaxs va 3-shaxsda yurish, eshiklarni ochish, tapchan
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#EA6A0B] transition-transform group-hover:scale-105">
                    Boshlash
                  </span>
                </button>

                {/* Horror Rejim (Tez kunda) */}
                <button
                  type="button"
                  disabled
                  className="flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl border border-zinc-700 bg-[#18181B] p-4 text-left text-zinc-200 opacity-85 cursor-not-allowed"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-red-400">
                      <Skull className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-[family-name:var(--font-fredoka)] text-lg font-bold text-white">
                        <span>Horror Rejim</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-extrabold text-red-300">
                          <Lock className="h-2.5 w-2.5" />
                          Tez kunda
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        Tungi sirli topshiriqlar va qorong‘i koridorlar
                      </div>
                    </div>
                  </div>
                </button>

                {/* 3D Reja (Orbit) */}
                <button
                  type="button"
                  onClick={startOrbitMode}
                  className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-[#ECE7DF] bg-white px-4 py-3 text-left text-[#18181B] transition-colors hover:border-[#FF7A18]/50 hover:bg-[#FFF3E8]/50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Box className="h-5 w-5 text-[#FF7A18]" />
                    <span className="font-[family-name:var(--font-fredoka)] text-base font-bold">
                      3D Reja (Orbit)
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#52525B]">
                    Tepadan & xonalar kesimi →
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === 2. ODDIY EKSKURSIYA HUD === */}
        {appMode === "tour" && (
          <>
            {/* Top-Left Room Detection Badge & Back */}
            <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (document.pointerLockElement) {
                    document.exitPointerLock?.();
                  }
                  playClick();
                  setAppMode("selector");
                }}
                className="pointer-events-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white/92 px-3 py-1.5 text-xs font-bold text-[#18181B] shadow-sm backdrop-blur-md hover:border-[#FF7A18] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Chiqish</span>
              </button>

              <div className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#ECE7DF] bg-white/92 px-3.5 py-1.5 shadow-sm backdrop-blur-md">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A18]" />
                <span className="text-[11px] font-semibold text-[#52525B]">Xona:</span>
                <span className="font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#18181B]">
                  {currentRoomName}
                </span>
              </div>
            </div>

            {/* Top-Right Camera View Toggle + Kunduz/Tun + Reset */}
            <div className="absolute top-3 right-3 z-20 flex flex-wrap items-center justify-end gap-2">
              <div className="inline-flex rounded-xl border border-[#ECE7DF] bg-white/92 p-1 shadow-sm backdrop-blur-md">
                {(
                  [
                    { id: "first", label: "1-shaxs", Icon: User },
                    { id: "third", label: "3-shaxs", Icon: Users },
                    { id: "plan", label: "Reja", Icon: Box },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id === "plan" && document.pointerLockElement) {
                        document.exitPointerLock?.();
                      }
                      playClick();
                      setTourCam(id);
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      tourCam === id
                        ? "bg-[#FF7A18] text-white"
                        : "text-[#52525B] hover:text-[#18181B]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsNight((n) => !n)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold shadow-sm backdrop-blur-md transition-colors cursor-pointer ${
                  isNight
                    ? "border-slate-700 bg-slate-900/95 text-amber-300"
                    : "border-[#ECE7DF] bg-white/92 text-[#18181B] hover:border-[#FF7A18]"
                }`}
              >
                {isNight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-[#FF7A18]" />}
                <span>{isNight ? "Tun" : "Kunduz"}</span>
              </button>

              <button
                type="button"
                title="Boshlang‘ich joyga qaytish"
                onClick={() => {
                  simRef.current.px = SPAWN_POS.x;
                  simRef.current.py = SPAWN_POS.y;
                  simRef.current.pz = SPAWN_POS.z;
                  simRef.current.yaw = 0;
                  simRef.current.pitch = -0.04;
                  playClick();
                }}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#ECE7DF] bg-white/92 px-2.5 text-[#18181B] shadow-sm backdrop-blur-md hover:border-[#FF7A18] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Subtle Center Crosshair in 1-shaxs */}
            {tourCam === "first" && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div
                  className={`h-2 w-2 rounded-full border transition-transform ${
                    nearbyDoor
                      ? "scale-150 border-white bg-[#FF7A18]"
                      : "border-[#18181B]/40 bg-white/85"
                  }`}
                />
              </div>
            )}

            {/* Interactive Door Prompt [E] / Tap Button */}
            {nearbyDoor && tourCam !== "plan" && (
              <div className="absolute bottom-24 left-1/2 z-20 -translate-x-1/2 sm:bottom-16">
                <button
                  type="button"
                  onClick={toggleNearestDoor}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#FF7A18]/40 bg-white/95 px-4 py-2 text-xs font-extrabold text-[#18181B] shadow-lg backdrop-blur-md transition-transform active:scale-95 hover:bg-[#FFF3E8] cursor-pointer"
                >
                  <DoorOpen className="h-4 w-4 text-[#FF7A18]" />
                  <span>
                    <kbd className="mr-1.5 rounded-md bg-[#FFF3E8] px-1.5 py-0.5 text-[11px] font-extrabold text-[#EA6A0B]">
                      E
                    </kbd>
                    {nearbyDoor.label}:{" "}
                    {nearbyDoor.isOpen ? "Eshikni yopish" : "Eshikni ochish"}
                  </span>
                </button>
              </div>
            )}

            {/* Mobile Virtual Thumb Joystick (Bottom-Left) */}
            {isWalkthroughCam && (
              <div className="sm:hidden absolute bottom-5 left-5 z-20">
                <div
                  onPointerDown={handleJoyPointerDown}
                  onPointerMove={handleJoyPointerMove}
                  onPointerUp={handleJoyPointerUp}
                  onPointerCancel={handleJoyPointerUp}
                  className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/60 bg-[#18181B]/25 backdrop-blur-xs touch-none"
                >
                  <div
                    style={{
                      transform: `translate(${joystickThumb.x}px, ${joystickThumb.y}px)`,
                    }}
                    className="h-12 w-12 rounded-full border-2 border-white bg-[#FF7A18]/90 shadow-md"
                  />
                </div>
              </div>
            )}

            {/* Bottom Controls Helper Bar (Desktop) */}
            {isWalkthroughCam && (
              <div className="pointer-events-none hidden sm:flex absolute bottom-3 left-1/2 z-20 -translate-x-1/2 items-center gap-3 rounded-xl border border-[#ECE7DF] bg-white/90 px-3.5 py-2 text-[11px] font-semibold text-[#18181B] shadow-sm backdrop-blur-xs whitespace-nowrap">
                <span>
                  <kbd className="rounded bg-[#FAF8F5] px-1.5 py-0.5 font-bold">WASD</kbd> Yurish
                </span>
                <span>
                  <kbd className="rounded bg-[#FAF8F5] px-1.5 py-0.5 font-bold">Shift</kbd> Tezroq
                </span>
                <span>
                  <kbd className="rounded bg-[#FAF8F5] px-1.5 py-0.5 font-bold">E</kbd> Eshik
                </span>
                <span>
                  <kbd className="rounded bg-[#FAF8F5] px-1.5 py-0.5 font-bold">V</kbd> Kamera
                </span>
                <span className="text-[#EA6A0B]">
                  {isPointerLocked
                    ? "ESC — sichqonchani bo‘shatish"
                    : "Bosing yoki suring — qarash"}
                </span>
              </div>
            )}
          </>
        )}

        {/* Centered Bottom Legend Pill in Orbit / Reja mode */}
        {(appMode === "orbit" || (appMode === "tour" && tourCam === "plan")) && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[#ECE7DF] bg-white/90 px-3.5 py-2 text-[11px] font-semibold text-[#18181B] shadow-xs backdrop-blur-xs whitespace-nowrap max-w-[92vw]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#4A2B13]" /> Eshik
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#F59E0B]" /> Hammom eshigi
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#7DD3FC]" /> Deraza
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#166534]" /> Archa
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
