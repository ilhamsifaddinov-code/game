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
  Flashlight,
  Footprints,
  KeyRound,
  Layers,
  Lightbulb,
  Moon,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Skull,
  Smartphone,
  Sun,
  Tag,
  Trophy,
  User,
  Users,
  Utensils,
  Volume2,
  VolumeX,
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
import { useApp } from "@/components/AppContext";
import {
  playClick,
  playCookingSizzle,
  playDoorSwing,
  playFlashlightClick,
  playFootstep,
  playGateUnlock,
  playKeyPickup,
  playVentWhoosh,
  unlockBaseSound,
} from "@/lib/sound";
import {
  isHorrorAudioUnlocked,
  playAmbientDrone,
  playCreepyLaugh,
  playGlassCrash,
  playJumpscareSting,
  playMonsterScream,
  playMonsterStep,
  playOminousSting,
  setHorrorAudioEnabled,
  stopAmbientDrone,
  stopHeartbeat,
  unlockHorrorAudio,
  updateHeartbeat,
} from "@/lib/horrorAudio";
import {
  buildHorrorSceneProps,
  createInitialMonsterConfig,
  GATE_INTERACT_POS,
  getPartnerVent,
  getRoomEscapeTip,
  HIDING_SPOTS,
  MONSTER_ENABLED,
  pickRoundKeySpots,
  spawnDebrisShards,
  STOVE_INTERACT_POS,
  VENT_ENDPOINTS,
  type HidingSpotDef,
  type HorrorMonsterConfig,
  type HorrorSceneRefs,
  type KeySpotDef,
  type VentEndpoint,
} from "@/lib/houseHorror";
import {
  createHorrorMonster,
  findNearestWaypointId,
  findWaypointPath,
  hasClearLineOfSight,
  PATROL_WAYPOINTS,
  type HorrorMonsterController,
  type MonsterAnimMode,
  type WaypointNode,
} from "@/lib/houseMonster";

const HOUSE_CENTER = new THREE.Vector3(HOUSE_WIDTH / 2, 0.25, HOUSE_DEPTH / 2);
const CAM_3D_POS = new THREE.Vector3(10.8, 17.8, 24.0);
const CAM_2D_POS = new THREE.Vector3(10.8, 27.5, HOUSE_DEPTH / 2 + 0.001);
const SPAWN_POS = { x: 9.3, y: 0.0, z: 10.1 };
const FULL_WALL_HEIGHT = 3.15;

type AppMode = "selector" | "tour" | "horror" | "orbit";
type TourCamMode = "first" | "third" | "plan";

type HorrorPrompt =
  | { kind: "unhide"; label: string }
  | { kind: "key"; label: string; spot: KeySpotDef }
  | { kind: "gate_escape"; label: string }
  | { kind: "gate_locked"; label: string }
  | { kind: "vent"; label: string; endpoint: VentEndpoint }
  | { kind: "hide"; label: string; spot: HidingSpotDef }
  | { kind: "cook" ; label: string }
  | { kind: "cook_cooldown"; label: string };

function getMobileActionLabel(prompt: HorrorPrompt | null): string {
  if (!prompt) return "Harakat";
  switch (prompt.kind) {
    case "hide":
      return "Yashirin";
    case "unhide":
      return "Chiqish";
    case "key":
      return "Kalit";
    case "vent":
      return "Tunel";
    case "cook":
      return "Ovqat";
    case "gate_escape":
      return "Ochish";
    case "gate_locked":
      return "Qulfli";
    case "cook_cooldown":
      return "Kutish";
  }
}

function MonsterHuntBanner({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="pointer-events-none fixed top-16 left-1/2 z-30 -translate-x-1/2 animate-bounce">
      <div className="inline-flex items-center gap-2 rounded-2xl border border-red-500/50 bg-red-950/90 px-4 py-2 text-xs font-extrabold text-red-200 shadow-xl backdrop-blur-md">
        <ShieldAlert className="h-4 w-4 text-red-400" />
        <span>{text}</span>
      </div>
    </div>
  );
}

function RedJumpscareOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle,rgba(220,38,38,0.18)_20%,rgba(127,29,29,0.88)_100%)]" />
  );
}

function formatTimeMMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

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
  const { soundEnabled, toggleSound } = useApp();
  const stageRootRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const dirRef = useRef<THREE.DirectionalLight | null>(null);
  const roomLightsRef = useRef<RoomLightControl[]>([]);
  const doorsRef = useRef<InteractiveDoor[]>([]);
  const wallsGroupRef = useRef<THREE.Group | null>(null);
  const ceilingGroupRef = useRef<THREE.Group | null>(null);
  const labelsGroupRef = useRef<THREE.Group | null>(null);
  const characterRef = useRef<BlockyCharacterController | null>(null);
  const monsterRef = useRef<HorrorMonsterController | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const flashlightRef = useRef<THREE.SpotLight | null>(null);
  const flashTargetRef = useRef<THREE.Object3D | null>(null);
  const horrorRefsRef = useRef<HorrorSceneRefs | null>(null);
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

  // Horror Rejim UI state
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [isCrouched, setIsCrouched] = useState(false);
  const [isHiddenState, setIsHiddenState] = useState(false);
  const [hidingStyle, setHidingStyle] = useState<"slat" | "under">("under");
  const [collectedKeyIds, setCollectedKeyIds] = useState<string[]>([]);
  const [horrorPrompt, setHorrorPrompt] = useState<HorrorPrompt | null>(null);
  const [cookingProgress, setCookingProgress] = useState<number | null>(null);
  const [foodDistractionSec, setFoodDistractionSec] = useState(0);
  const [horrorToast, setHorrorToast] = useState<string | null>(null);
  const [monsterAlertText, setMonsterAlertText] = useState<string | null>(null);
  const [hintCooldown, setHintCooldown] = useState(0);
  const [activeHintCard, setActiveHintCard] = useState<{
    riddle: string;
    tip: string;
  } | null>(null);
  const [ventFading, setVentFading] = useState(false);
  const [horrorElapsedSec, setHorrorElapsedSec] = useState(0);
  const [horrorVictory, setHorrorVictory] = useState<{
    timeSec: number;
  } | null>(null);
  const [horrorGameOver, setHorrorGameOver] = useState(false);
  const [horrorStatusLabel, setHorrorStatusLabel] = useState("Xavfsiz: 28s");
  const [jumpscareActive, setJumpscareActive] = useState(false);
  const [strobeFlash, setStrobeFlash] = useState(false);
  const [monsterDangerPulse, setMonsterDangerPulse] = useState(0);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [cssRotatedLandscape, setCssRotatedLandscape] = useState(false);
  const isTouchRef = useRef(false);
  const cssRotatedRef = useRef(false);
  const isLandscapeBlockedRef = useRef(false);

  // High-frequency refs synced with React state for 60fps simulation loop
  const modeStateRef = useRef<{ appMode: AppMode; tourCam: TourCamMode }>({
    appMode: "selector",
    tourCam: "first",
  });
  const horrorSimRef = useRef<{
    activeKeys: KeySpotDef[];
    collectedIds: Set<string>;
    flashlightOn: boolean;
    isCrouched: boolean;
    crouchEyeY: number;
    isHidden: boolean;
    activeHideSpot: HidingSpotDef | null;
    savedYaw: number;
    ventBusy: boolean;
    cookingTimer: number;
    cookingActive: boolean;
    foodDistractionTimer: number;
    foodCooldown: number;
    hintCooldown: number;
    hintDisplayTimer: number;
    elapsedSec: number;
    victory: boolean;
    lastPromptKey: string;
    lastFoodSecRounded: number;
    lastElapsedRounded: number;
    lastHintCooldownRounded: number;
    monster: HorrorMonsterConfig;
    huntAnnounced: boolean;
    monsterSpawned: boolean;
    mx: number;
    my: number;
    mz: number;
    myaw: number;
    patrolQueue: WaypointNode[];
    subState: "patrol" | "tilt_stop" | "chase" | "eat" | "jumpscare";
    tiltTimer: number;
    chaseTimeout: number;
    lastSeenUnhiddenAt: number;
    watchedHide: boolean;
    distantScreamTimer: number;
    shatterTimer: number;
    microShakeTimer: number;
    jumpscareTimer: number;
    gameOver: boolean;
    lastStatusBadge: string;
    flashYaw: number;
    flashPitch: number;
    blackoutNextTimer: number;
    blackoutRemain: number;
    heartbeatTimer: number;
    monsterStepTimer: number;
    lastDangerRounded: number;
  }>({
    activeKeys: [],
    collectedIds: new Set<string>(),
    flashlightOn: true,
    isCrouched: false,
    crouchEyeY: 1.62,
    isHidden: false,
    activeHideSpot: null,
    savedYaw: 0,
    ventBusy: false,
    cookingTimer: 0,
    cookingActive: false,
    foodDistractionTimer: 0,
    foodCooldown: 0,
    hintCooldown: 0,
    hintDisplayTimer: 0,
    elapsedSec: 0,
    victory: false,
    lastPromptKey: "",
    lastFoodSecRounded: 0,
    lastElapsedRounded: 0,
    lastHintCooldownRounded: 0,
    monster: createInitialMonsterConfig(),
    huntAnnounced: false,
    monsterSpawned: false,
    mx: 9.3,
    my: 0,
    mz: 9.0,
    myaw: 0,
    patrolQueue: [],
    subState: "patrol",
    tiltTimer: 0,
    chaseTimeout: 0,
    lastSeenUnhiddenAt: -999,
    watchedHide: false,
    distantScreamTimer: 28,
    shatterTimer: 20,
    microShakeTimer: 0,
    jumpscareTimer: 0,
    gameOver: false,
    lastStatusBadge: "",
    flashYaw: 0,
    flashPitch: -0.03,
    blackoutNextTimer: 38,
    blackoutRemain: 0,
    heartbeatTimer: 0.4,
    monsterStepTimer: 0.4,
    lastDangerRounded: 0,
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
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setHorrorToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setHorrorToast(null);
    }, 3600);
  }, []);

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

  const toggleFlashlight = useCallback(() => {
    const hs = horrorSimRef.current;
    hs.flashlightOn = !hs.flashlightOn;
    setFlashlightOn(hs.flashlightOn);
    playFlashlightClick();
  }, []);

  const toggleCrouch = useCallback(() => {
    const hs = horrorSimRef.current;
    if (hs.isHidden) return;
    hs.isCrouched = !hs.isCrouched;
    setIsCrouched(hs.isCrouched);
  }, []);

  const triggerHint = useCallback(() => {
    const hs = horrorSimRef.current;
    if (hs.hintCooldown > 0 || hs.victory || hs.gameOver) return;
    playClick();

    const uncollected = hs.activeKeys.filter((k) => !hs.collectedIds.has(k.id));
    const riddle =
      uncollected.length > 0
        ? uncollected[Math.floor(Math.random() * uncollected.length)].riddle
        : "Barcha 3 ta kalit topildi! Endi Dahlizdagi asosiy darvozaga boring!";
    const tip = getRoomEscapeTip(simRef.current.lastRoomId);

    hs.hintCooldown = 12;
    hs.hintDisplayTimer = 7;
    hs.lastHintCooldownRounded = 12;
    setHintCooldown(12);
    setActiveHintCard({ riddle, tip });
  }, []);

  const handleHorrorAction = useCallback(() => {
    const hs = horrorSimRef.current;
    const s = simRef.current;
    if (hs.victory || hs.gameOver || hs.subState === "jumpscare" || hs.ventBusy) return;

    // 1. Exit hiding if hidden
    if (hs.isHidden && hs.activeHideSpot) {
      const spot = hs.activeHideSpot;
      s.px = spot.exitPos[0];
      s.pz = spot.exitPos[1];
      s.py = getTapchanSurfaceY(s.px, s.pz);
      s.yaw = hs.savedYaw;
      s.pitch = -0.02;
      hs.isHidden = false;
      hs.activeHideSpot = null;
      setIsHiddenState(false);
      playClick();
      return;
    }

    // 2. Priority 1: Pick up uncollected key
    for (const k of hs.activeKeys) {
      if (hs.collectedIds.has(k.id)) continue;
      if (Math.hypot(s.px - k.pos[0], s.pz - k.pos[2]) < 1.55) {
        hs.collectedIds.add(k.id);
        const mesh = horrorRefsRef.current?.keyMeshes.get(k.id);
        if (mesh) mesh.visible = false;
        const arr = Array.from(hs.collectedIds);
        setCollectedKeyIds(arr);
        playKeyPickup();
        showToast(
          arr.length >= 3
            ? "3/3 kalit topildi! Endi Dahliz darvozasidan qoching!"
            : `Kalit topildi! (${arr.length}/3)`
        );
        return;
      }
    }

    // 3. Priority 2: Main gate DARVOZA (if 3/3 keys collected)
    if (Math.hypot(s.px - GATE_INTERACT_POS.x, s.pz - GATE_INTERACT_POS.z) < 1.8) {
      if (hs.collectedIds.size >= 3) {
        hs.victory = true;
        playGateUnlock();
        stopAmbientDrone();
        stopHeartbeat();
        if (document.pointerLockElement) {
          document.exitPointerLock?.();
        }
        setHorrorVictory({ timeSec: Math.round(hs.elapsedSec) });
      } else {
        playClick();
        showToast(`Darvoza qulflangan! Yana ${3 - hs.collectedIds.size} ta kalit kerak.`);
      }
      return;
    }

    // 4. Priority 3: Vent tunnels
    for (const ep of VENT_ENDPOINTS) {
      if (Math.hypot(s.px - ep.hatchPos[0], s.pz - ep.hatchPos[2]) < 1.35) {
        const partner = getPartnerVent(ep);
        if (!partner) return;
        hs.ventBusy = true;
        setVentFading(true);
        playVentWhoosh();
        window.setTimeout(() => {
          s.px = partner.exitPos[0];
          s.pz = partner.exitPos[1];
          s.py = getTapchanSurfaceY(s.px, s.pz);
          s.yaw = partner.exitYaw;
          s.pitch = 0;
          const room = detectRoomInfo(s.px, s.pz);
          s.lastRoomId = room.id;
          setCurrentRoomName(room.label);
        }, 220);
        window.setTimeout(() => {
          setVentFading(false);
          hs.ventBusy = false;
        }, 460);
        return;
      }
    }

    // 5. Priority 4: Hiding spots (with Granny rule: check if monster saw within 2.5s)
    for (const spot of HIDING_SPOTS) {
      const radius = spot.triggerRadius ?? 1.55;
      if (Math.hypot(s.px - spot.triggerPos[0], s.pz - spot.triggerPos[2]) < radius) {
        hs.savedYaw = s.yaw;
        hs.isHidden = true;
        hs.activeHideSpot = spot;
        hs.watchedHide =
          hs.monsterSpawned &&
          hs.foodDistractionTimer <= 0 &&
          hs.elapsedSec - hs.lastSeenUnhiddenAt <= 1.8;
        s.yaw = spot.peekBaseYaw;
        s.pitch = spot.peekBasePitch;
        setHidingStyle(spot.slatStyle);
        setIsHiddenState(true);
        playClick();
        return;
      }
    }

    // 6. Priority 5: Kitchen stove distraction
    if (Math.hypot(s.px - STOVE_INTERACT_POS.x, s.pz - STOVE_INTERACT_POS.z) < 1.75) {
      if (!hs.cookingActive && hs.foodCooldown <= 0) {
        hs.cookingActive = true;
        hs.cookingTimer = 2.2;
        setCookingProgress(0);
        playCookingSizzle();
      }
    }
  }, [showToast]);

  const enterLandscapeMode = useCallback(async () => {
    if (!isTouchRef.current) return;
    const el = stageRootRef.current ?? document.documentElement;
    try {
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen unsupported or blocked (e.g. iOS Safari)
    }
    try {
      const orientation = screen.orientation as
        | (ScreenOrientation & { lock?: (mode: string) => Promise<void> })
        | undefined;
      await orientation?.lock?.("landscape");
    } catch {
      // Orientation lock unsupported (e.g. iOS Safari)
    }
  }, []);

  const exitLandscapeMode = useCallback(() => {
    setCssRotatedLandscape(false);
    cssRotatedRef.current = false;
    try {
      const orientation = screen.orientation as
        | (ScreenOrientation & { unlock?: () => void })
        | undefined;
      orientation?.unlock?.();
    } catch {
      // Ignore
    }
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const startEkskursiya = useCallback(() => {
    void unlockBaseSound();
    void unlockHorrorAudio();
    void enterLandscapeMode();
    playClick();
    stopAmbientDrone();
    simRef.current.px = SPAWN_POS.x;
    simRef.current.py = SPAWN_POS.y;
    simRef.current.pz = SPAWN_POS.z;
    simRef.current.yaw = 0;
    simRef.current.pitch = -0.04;
    simRef.current.stepAccum = 0;
    simRef.current.joyX = 0;
    simRef.current.joyY = 0;
    simRef.current.lookTouchId = null;
    simRef.current.lastRoomId = "daliz";
    setJoystickThumb({ x: 0, y: 0 });
    setCurrentRoomName("Dahliz");
    setTourCam("first");
    setAppMode("tour");
  }, [enterLandscapeMode]);

  const startHorror = useCallback(() => {
    void unlockBaseSound();
    void enterLandscapeMode();
    playClick();
    const scene = sceneRef.current;
    if (horrorRefsRef.current && scene) {
      disposeGroup(horrorRefsRef.current.group);
      scene.remove(horrorRefsRef.current.group);
      horrorRefsRef.current = null;
    }

    const pickedKeys = pickRoundKeySpots();
    if (scene) {
      horrorRefsRef.current = buildHorrorSceneProps(scene, pickedKeys);
    }

    // Reset player inside Daliz near main gate
    simRef.current.px = SPAWN_POS.x;
    simRef.current.py = SPAWN_POS.y;
    simRef.current.pz = SPAWN_POS.z;
    simRef.current.yaw = 0;
    simRef.current.pitch = -0.03;
    simRef.current.stepAccum = 0;
    simRef.current.joyX = 0;
    simRef.current.joyY = 0;
    simRef.current.lookTouchId = null;
    simRef.current.lastRoomId = "daliz";
    setJoystickThumb({ x: 0, y: 0 });

    const hs = horrorSimRef.current;
    hs.activeKeys = pickedKeys;
    hs.collectedIds = new Set<string>();
    hs.flashlightOn = true;
    hs.isCrouched = false;
    hs.crouchEyeY = 1.62;
    hs.isHidden = false;
    hs.activeHideSpot = null;
    hs.ventBusy = false;
    hs.cookingTimer = 0;
    hs.cookingActive = false;
    hs.foodDistractionTimer = 0;
    hs.foodCooldown = 0;
    hs.hintCooldown = 0;
    hs.hintDisplayTimer = 0;
    hs.elapsedSec = 0;
    hs.victory = false;
    hs.lastPromptKey = "";
    hs.lastFoodSecRounded = 0;
    hs.lastElapsedRounded = 0;
    hs.lastHintCooldownRounded = 0;
    hs.monster = createInitialMonsterConfig();
    hs.huntAnnounced = false;
    hs.monsterSpawned = false;
    hs.mx = 9.3;
    hs.my = 0;
    hs.mz = 9.0;
    hs.myaw = 0;
    hs.patrolQueue = [];
    hs.subState = "patrol";
    hs.tiltTimer = 0;
    hs.chaseTimeout = 0;
    hs.lastSeenUnhiddenAt = -999;
    hs.watchedHide = false;
    hs.distantScreamTimer = 26 + Math.random() * 14;
    hs.shatterTimer = 18 + Math.random() * 12;
    hs.microShakeTimer = 0;
    hs.jumpscareTimer = 0;
    hs.gameOver = false;
    hs.lastStatusBadge = "";
    hs.flashYaw = 0;
    hs.flashPitch = -0.03;
    hs.blackoutNextTimer = 50 + Math.random() * 20;
    hs.blackoutRemain = 0;
    hs.heartbeatTimer = 0.3;
    hs.monsterStepTimer = 0.4;
    hs.lastDangerRounded = 0;

    if (monsterRef.current) {
      monsterRef.current.group.visible = false;
    }

    // All interior doors start WIDE OPEN
    doorsRef.current.forEach((d) => {
      d.isOpen = true;
      d.progress = 1;
      d.pivot.rotation.y = d.openAngle;
    });

    setCurrentRoomName("Dahliz");
    setFlashlightOn(true);
    setIsCrouched(false);
    setIsHiddenState(false);
    setCollectedKeyIds([]);
    setHorrorPrompt(null);
    setCookingProgress(null);
    setFoodDistractionSec(0);
    setHintCooldown(0);
    setActiveHintCard(null);
    setMonsterAlertText(null);
    setHorrorElapsedSec(0);
    setHorrorVictory(null);
    setHorrorGameOver(false);
    setJumpscareActive(false);
    setStrobeFlash(false);
    setMonsterDangerPulse(0);
    setHorrorStatusLabel("Xavfsiz: 28s");
    setAppMode("horror");

    // Unlock & resume Web Audio immediately on user click!
    void unlockHorrorAudio().then((ok) => {
      setAudioUnlocked(ok);
      if (ok && soundEnabled) {
        playOminousSting();
        playAmbientDrone();
      }
    });
  }, [soundEnabled, enterLandscapeMode]);

  const startOrbitMode = useCallback(() => {
    playClick();
    stopAmbientDrone();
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
    scene.add(camera);

    // Tight cinematic horror flashlight mounted to camera, target in world space for realistic lag
    const flashlight = new THREE.SpotLight("#fff4de", 0, 14, 0.42, 0.65, 1.8);
    flashlight.position.set(0.08, -0.05, -0.06);
    const flashTarget = new THREE.Object3D();
    flashTarget.position.set(SPAWN_POS.x, 1.4, SPAWN_POS.z - 5);
    camera.add(flashlight);
    scene.add(flashTarget);
    flashlight.target = flashTarget;
    flashlightRef.current = flashlight;
    flashTargetRef.current = flashTarget;

    const isMobileScreen = window.innerWidth < 768 || isTouchRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileScreen ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = isMobileScreen ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.webkitUserSelect = "none";
    renderer.domElement.style.userSelect = "none";
    rendererRef.current = renderer;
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
    const shadowRes = isMobileScreen ? 1024 : 2048;
    dirLight.shadow.mapSize.width = shadowRes;
    dirLight.shadow.mapSize.height = shadowRes;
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

    // Tall pale-ash / charcoal long-armed Horror Monster
    const monsterController = createHorrorMonster();
    monsterController.group.visible = false;
    monsterRef.current = monsterController;
    scene.add(monsterController.group);

    // PointerLock & Mouse-Drag fallback listeners
    const canvas = renderer.domElement;
    const onPointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement === canvas);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (isTouchRef.current) return;
      const { appMode: am, tourCam: tc } = modeStateRef.current;
      if ((am !== "tour" || tc === "plan") && am !== "horror") return;
      if (am === "horror" && horrorSimRef.current.victory) return;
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
      if (isTouchRef.current) return;
      const { appMode: am, tourCam: tc } = modeStateRef.current;
      if ((am !== "tour" || tc === "plan") && am !== "horror") return;
      if (am === "horror" && horrorSimRef.current.victory) return;
      if (document.pointerLockElement === canvas || simRef.current.isMouseDragging) {
        const s = simRef.current;
        const hs = horrorSimRef.current;
        s.yaw -= e.movementX * 0.0024;
        s.pitch = Math.max(-1.22, Math.min(1.22, s.pitch - e.movementY * 0.0022));
        if (am === "horror" && hs.isHidden && hs.activeHideSpot) {
          const baseY = hs.activeHideSpot.peekBaseYaw;
          s.yaw = Math.max(baseY - 0.55, Math.min(baseY + 0.55, s.yaw));
          s.pitch = Math.max(-0.28, Math.min(0.28, s.pitch));
        }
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
      const isMob = Math.min(window.innerWidth, window.innerHeight) < 768 || isTouchRef.current;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob ? 1.5 : 2));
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
      } else if (!isLandscapeBlockedRef.current && am === "tour" && (tc === "first" || tc === "third")) {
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

        const isSprint =
          s.keys.has("ShiftLeft") ||
          s.keys.has("ShiftRight") ||
          Math.hypot(s.joyX, s.joyY) > 0.84;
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
      } else if (!isLandscapeBlockedRef.current && am === "horror") {
        const hs = horrorSimRef.current;
        const tSec = now * 0.001;

        // Blackout Event every 35-50s (cuts ALL room bulbs for 3.5s + distant scream!)
        if (!hs.victory && !hs.gameOver) {
          if (hs.blackoutRemain > 0) {
            hs.blackoutRemain = Math.max(0, hs.blackoutRemain - dt);
          } else {
            hs.blackoutNextTimer -= dt;
            if (hs.blackoutNextTimer <= 0) {
              hs.blackoutRemain = 2.5;
              hs.blackoutNextTimer = 50 + Math.random() * 20;
              playMonsterScream(0.62);
              showToast("Elektr uzildi!...");
            }
          }
        }

        // Dim cold-amber stutter flicker in Daliz, Hammom, Zal (or pitch black during Blackout!)
        const flickWave =
          0.42 +
          0.3 * Math.sin(tSec * 8.7) +
          0.25 * Math.sin(tSec * 23.1);
        const stutterOff = Math.sin(tSec * 4.3) > 0.88 ? 0.08 : 1.0;
        roomLightsRef.current.forEach((rl) => {
          if (hs.blackoutRemain > 0) {
            rl.light.intensity = 0;
            if (rl.bulbMat) rl.bulbMat.emissiveIntensity = 0.02;
          } else if (rl.role === "daliz" || rl.role === "hammom" || rl.role === "zal") {
            const f = Math.max(0.06, flickWave * stutterOff);
            rl.light.intensity = 0.72 * f;
            if (rl.bulbMat) rl.bulbMat.emissiveIntensity = 0.16 + f * 0.55;
          } else {
            rl.light.intensity = 0.05;
            if (rl.bulbMat) rl.bulbMat.emissiveIntensity = 0.06;
          }
        });

        // Animate uncollected 3D golden keys
        if (horrorRefsRef.current) {
          horrorRefsRef.current.keyMeshes.forEach((mesh, id) => {
            if (!hs.collectedIds.has(id)) {
              mesh.rotation.y += dt * 1.9;
              const spot = hs.activeKeys.find((k) => k.id === id);
              if (spot) {
                mesh.position.y = spot.pos[1] + Math.sin(tSec * 3.2) * 0.025;
              }
            }
          });
        }

        if (hs.subState === "jumpscare" && !hs.gameOver) {
          const fx = -Math.sin(s.yaw);
          const fz = -Math.cos(s.yaw);
          const mCtrl = monsterRef.current;
          if (mCtrl) {
            mCtrl.group.visible = true;
            mCtrl.group.position.set(
              s.px + fx * 0.82,
              s.py,
              s.pz + fz * 0.82
            );
            mCtrl.group.rotation.y = s.yaw + Math.PI;
            mCtrl.animate(dt, "jumpscare", tSec);
          }
          if (flashlightRef.current) {
            flashlightRef.current.intensity = 10.5;
          }
          const shakeX = (Math.random() - 0.5) * 0.11;
          const shakeY = (Math.random() - 0.5) * 0.11;
          camera.position.set(
            s.px + shakeX,
            s.py + hs.crouchEyeY + shakeY,
            s.pz
          );
          camera.lookAt(
            s.px + fx * 0.82,
            s.py + 1.88,
            s.pz + fz * 0.82
          );
          hs.jumpscareTimer -= dt;
          if (hs.jumpscareTimer <= 0) {
            hs.gameOver = true;
            stopAmbientDrone();
            if (document.pointerLockElement) {
              document.exitPointerLock?.();
            }
            setHorrorGameOver(true);
          }
        } else if (!hs.victory && !hs.gameOver) {
          hs.elapsedSec += dt;
          const elapsedRounded = Math.floor(hs.elapsedSec);
          if (elapsedRounded !== hs.lastElapsedRounded) {
            hs.lastElapsedRounded = elapsedRounded;
            setHorrorElapsedSec(elapsedRounded);
          }

          // Timers: hint cooldown, hint card auto-hide, food distraction
          if (hs.hintCooldown > 0) {
            hs.hintCooldown = Math.max(0, hs.hintCooldown - dt);
            const hc = Math.ceil(hs.hintCooldown);
            if (hc !== hs.lastHintCooldownRounded) {
              hs.lastHintCooldownRounded = hc;
              setHintCooldown(hc);
            }
          }
          if (hs.hintDisplayTimer > 0) {
            hs.hintDisplayTimer -= dt;
            if (hs.hintDisplayTimer <= 0) {
              hs.hintDisplayTimer = 0;
              setActiveHintCard(null);
            }
          }

          if (hs.cookingActive) {
            hs.cookingTimer -= dt;
            const prog = Math.min(1, 1 - hs.cookingTimer / 2.2);
            setCookingProgress(prog);
            if (hs.cookingTimer <= 0) {
              hs.cookingActive = false;
              hs.foodDistractionTimer = 38;
              hs.foodCooldown = 30;
              hs.monster.foodDistractionTimer = 38;
              if (hs.monster.graceRemaining <= 0) {
                hs.monster.state = "distracted_by_food";
                hs.subState = "eat";
                hs.patrolQueue = [];
              }
              if (horrorRefsRef.current) {
                horrorRefsRef.current.foodPlate.visible = true;
              }
              setCookingProgress(null);
              setFoodDistractionSec(38);
              showToast("Ovqat tayyor! Maxluq chalg‘itiladi (38s)");
            }
          }

          if (hs.foodDistractionTimer > 0) {
            hs.foodDistractionTimer = Math.max(0, hs.foodDistractionTimer - dt);
            hs.monster.foodDistractionTimer = hs.foodDistractionTimer;
            const fr = Math.ceil(hs.foodDistractionTimer);
            if (fr !== hs.lastFoodSecRounded) {
              hs.lastFoodSecRounded = fr;
              setFoodDistractionSec(fr);
            }
            if (hs.foodDistractionTimer <= 0) {
              if (horrorRefsRef.current) {
                horrorRefsRef.current.foodPlate.visible = false;
              }
              if (hs.monster.graceRemaining <= 0) {
                hs.monster.state = "hunting";
                hs.subState = "patrol";
                hs.patrolQueue = [];
              }
            }
          }
          if (hs.foodCooldown > 0) {
            hs.foodCooldown = Math.max(0, hs.foodCooldown - dt);
          }

          // Monster grace period countdown & spawning
          if (hs.monster.graceRemaining > 0) {
            hs.monster.graceRemaining = Math.max(0, hs.monster.graceRemaining - dt);
            const gBadge = `Xavfsiz: ${Math.ceil(hs.monster.graceRemaining)}s`;
            if (gBadge !== hs.lastStatusBadge) {
              hs.lastStatusBadge = gBadge;
              setHorrorStatusLabel(gBadge);
            }
            if (hs.monster.graceRemaining <= 0 && !hs.huntAnnounced) {
              hs.huntAnnounced = true;
              hs.monster.state =
                hs.foodDistractionTimer > 0 ? "distracted_by_food" : "hunting";
              if (MONSTER_ENABLED) {
                const distDaliz = Math.hypot(s.px - 9.3, s.pz - 9.0);
                if (distDaliz >= 3.5) {
                  hs.mx = 9.3;
                  hs.mz = 9.0;
                } else {
                  hs.mx = 14.3;
                  hs.mz = 8.85;
                }
                hs.my = getTapchanSurfaceY(hs.mx, hs.mz);
                hs.monsterSpawned = true;
                hs.subState = hs.foodDistractionTimer > 0 ? "eat" : "patrol";
                hs.patrolQueue = [];
                if (monsterRef.current) {
                  monsterRef.current.group.position.set(hs.mx, hs.my, hs.mz);
                  monsterRef.current.group.visible = true;
                }
                playMonsterScream(1.0);
                setMonsterAlertText("Maxluq ovga chiqdi!");
                window.setTimeout(() => setMonsterAlertText(null), 4000);
              }
            }
          }

          let distToPlayer = 999;

          // Active Monster AI (when MONSTER_ENABLED && spawned)
          if (MONSTER_ENABLED && hs.monsterSpawned && monsterRef.current) {
            const triggerJumpscare = () => {
              hs.subState = "jumpscare";
              hs.jumpscareTimer = 1.35;
              setJumpscareActive(true);
              setStrobeFlash(true);
              window.setTimeout(() => setStrobeFlash(false), 85);
              playJumpscareSting();
            };

            const nextBadge =
              hs.foodDistractionTimer > 0
                ? `Chalg‘idi: ${Math.ceil(hs.foodDistractionTimer)}s`
                : hs.subState === "chase" || hs.subState === "tilt_stop"
                ? "TA’QIB!"
                : "Maxluq uyda";
            if (nextBadge !== hs.lastStatusBadge) {
              hs.lastStatusBadge = nextBadge;
              setHorrorStatusLabel(nextBadge);
            }

            distToPlayer = Math.hypot(s.px - hs.mx, s.pz - hs.mz);

            // Proximity danger pulse (< 6m) & Dynamic Heartbeat (< 9m)
            const dangerIntensity =
              distToPlayer < 6.0 ? Math.min(1, (6.0 - distToPlayer) / 4.5) : 0;
            const dRound = Math.round(dangerIntensity * 10);
            if (dRound !== hs.lastDangerRounded) {
              hs.lastDangerRounded = dRound;
              setMonsterDangerPulse(dangerIntensity);
            }

            if (distToPlayer < 9.0) {
              const hbIntensity = Math.min(1, (9.0 - distToPlayer) / 7.5);
              updateHeartbeat(hbIntensity);
            } else {
              updateHeartbeat(0);
            }

            // Monster heavy bass footsteps
            if (hs.subState === "patrol" || hs.subState === "chase") {
              hs.monsterStepTimer -= dt;
              if (hs.monsterStepTimer <= 0) {
                playMonsterStep(distToPlayer);
                hs.monsterStepTimer = hs.subState === "chase" ? 0.38 : 0.62;
              }
            }

            // Distant eerie screams every 25-40s
            hs.distantScreamTimer -= dt;
            if (hs.distantScreamTimer <= 0) {
              hs.distantScreamTimer = 25 + Math.random() * 15;
              if (hs.subState === "patrol") {
                playMonsterScream(Math.max(0.35, 1 - distToPlayer / 24));
              }
            }

            // Environmental horror ("narsalarni sindirib") every 18-30s away from player
            hs.shatterTimer -= dt;
            if (hs.shatterTimer <= 0) {
              hs.shatterTimer = 18 + Math.random() * 12;
              if (horrorRefsRef.current) {
                const farNodes = PATROL_WAYPOINTS.filter(
                  (w) => Math.hypot(w.x - s.px, w.z - s.pz) > 5.0
                );
                const pick =
                  farNodes[Math.floor(Math.random() * farNodes.length)] ??
                  PATROL_WAYPOINTS[0];
                spawnDebrisShards(
                  horrorRefsRef.current.group,
                  pick.x,
                  getTapchanSurfaceY(pick.x, pick.z),
                  pick.z
                );
                playGlassCrash();
                hs.microShakeTimer = 0.32;
              }
            }

            const canSee =
              !hs.isHidden &&
              distToPlayer < 8.5 &&
              hasClearLineOfSight(hs.mx, hs.mz, s.px, s.pz);

            if (canSee) {
              hs.lastSeenUnhiddenAt = hs.elapsedSec;
            }

            const moveMonsterAlongWaypoints = (goalNodeId: string, speed: number) => {
              if (hs.patrolQueue.length === 0) {
                const startId = findNearestWaypointId(hs.mx, hs.mz);
                hs.patrolQueue = findWaypointPath(startId, goalNodeId);
              }
              const target = hs.patrolQueue[0];
              if (!target) return false;
              const dx = target.x - hs.mx;
              const dz = target.z - hs.mz;
              const dist = Math.hypot(dx, dz);
              if (dist < 0.28) {
                hs.patrolQueue.shift();
              } else {
                const vx = (dx / dist) * speed * dt;
                const vz = (dz / dist) * speed * dt;
                hs.mx += vx;
                hs.mz += vz;
                const desiredYaw = Math.atan2(-dx, -dz);
                let diff = desiredYaw - hs.myaw;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                hs.myaw += diff * Math.min(1, dt * 8);
              }
              return hs.patrolQueue.length === 0;
            };

            let animMode: MonsterAnimMode = "patrol";

            if (hs.foodDistractionTimer > 0) {
              const distStove = Math.hypot(hs.mx - 7.55, hs.mz - 0.78);
              if (distStove < 0.45) {
                animMode = "eat";
                const dx = 6.82 - hs.mx;
                const dz = 0.44 - hs.mz;
                hs.myaw = Math.atan2(-dx, -dz);
              } else {
                animMode = "chase";
                if (
                  hs.patrolQueue.length === 0 ||
                  hs.patrolQueue[hs.patrolQueue.length - 1].id !== "oshxona_stove"
                ) {
                  hs.patrolQueue = findWaypointPath(
                    findNearestWaypointId(hs.mx, hs.mz),
                    "oshxona_stove"
                  );
                }
                moveMonsterAlongWaypoints("oshxona_stove", 3.2);
              }
            } else if (hs.subState === "tilt_stop") {
              animMode = "tilt_stop";
              const dx = s.px - hs.mx;
              const dz = s.pz - hs.mz;
              const desiredYaw = Math.atan2(-dx, -dz);
              let diff = desiredYaw - hs.myaw;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              hs.myaw += diff * Math.min(1, dt * 10);

              hs.tiltTimer -= dt;
              if (hs.tiltTimer <= 0) {
                hs.subState = "chase";
                hs.chaseTimeout = 4.8;
                hs.patrolQueue = [];
              }
            } else if (hs.subState === "chase") {
              animMode = "chase";
              if (hs.isHidden && !hs.watchedHide) {
                hs.subState = "patrol";
                hs.patrolQueue = [];
              } else if (hs.isHidden && hs.watchedHide && distToPlayer < 1.8) {
                triggerJumpscare();
              } else if (!hs.isHidden && distToPlayer < 0.90) {
                triggerJumpscare();
              } else if (canSee) {
                hs.chaseTimeout = 4.8;
                hs.patrolQueue = [];
                const dx = s.px - hs.mx;
                const dz = s.pz - hs.mz;
                const d = Math.max(0.001, Math.hypot(dx, dz));
                const nextPos = resolvePlayerCollision(
                  hs.mx + (dx / d) * 2.15 * dt,
                  hs.mz + (dz / d) * 2.15 * dt,
                  0.24,
                  closedBoxes
                );
                hs.mx = nextPos.x;
                hs.mz = nextPos.z;
                hs.myaw = Math.atan2(-dx, -dz);
              } else {
                hs.chaseTimeout -= dt;
                const playerNode = findNearestWaypointId(s.px, s.pz);
                if (
                  hs.patrolQueue.length === 0 ||
                  hs.patrolQueue[hs.patrolQueue.length - 1].id !== playerNode
                ) {
                  hs.patrolQueue = findWaypointPath(
                    findNearestWaypointId(hs.mx, hs.mz),
                    playerNode
                  );
                }
                moveMonsterAlongWaypoints(playerNode, 2.05);
                if (hs.chaseTimeout <= 0) {
                  hs.subState = "patrol";
                  hs.patrolQueue = [];
                }
              }
            } else {
              animMode = "patrol";
              if (hs.isHidden && hs.watchedHide && distToPlayer < 1.8) {
                triggerJumpscare();
              } else if (canSee) {
                hs.subState = "tilt_stop";
                hs.tiltTimer = 1.25;
                playCreepyLaugh();
              } else {
                if (hs.patrolQueue.length === 0) {
                  const randNode =
                    PATROL_WAYPOINTS[
                      Math.floor(Math.random() * PATROL_WAYPOINTS.length)
                    ];
                  hs.patrolQueue = findWaypointPath(
                    findNearestWaypointId(hs.mx, hs.mz),
                    randNode.id
                  );
                }
                moveMonsterAlongWaypoints(
                  hs.patrolQueue[hs.patrolQueue.length - 1]?.id ?? "daliz_south",
                  1.38
                );
              }
            }

            if (hs.subState !== "jumpscare") {
              const targetMY = getTapchanSurfaceY(hs.mx, hs.mz);
              hs.my += (targetMY - hs.my) * Math.min(1, dt * 12);
              monsterRef.current.group.position.set(hs.mx, hs.my, hs.mz);
              monsterRef.current.group.rotation.y = hs.myaw;
              monsterRef.current.animate(dt, animMode, tSec);
            }
          }

          // Flashlight panic flicker + realistic beam lag
          if (flashlightRef.current) {
            if (!hs.flashlightOn) {
              flashlightRef.current.intensity = 0;
            } else {
              const panicNear =
                MONSTER_ENABLED &&
                hs.monsterSpawned &&
                (distToPlayer < 6.0 || hs.subState === "tilt_stop");
              const flickerOut =
                panicNear && Math.sin(tSec * 37) * Math.cos(tSec * 19) > 0.45;
              flashlightRef.current.intensity = flickerOut ? 0.35 : 9.5;
            }
          }

          // Movement & camera (skip camera overwrite if jumpscare just started this frame)
          if (hs.subState !== "jumpscare") {
            if (camera.fov !== 66) {
              camera.fov = 66;
              camera.updateProjectionMatrix();
            }

            if (hs.microShakeTimer > 0) {
              hs.microShakeTimer = Math.max(0, hs.microShakeTimer - dt);
            }
            const proxAmp =
              MONSTER_ENABLED && hs.monsterSpawned && distToPlayer < 6.0
                ? ((6.0 - distToPlayer) / 6.0) * 0.016
                : 0;
            const shakeAmp =
              (hs.microShakeTimer > 0 ? 0.035 : 0) + proxAmp;
            const shakeX = shakeAmp > 0 ? (Math.random() - 0.5) * shakeAmp : 0;
            const shakeY = shakeAmp > 0 ? (Math.random() - 0.5) * shakeAmp : 0;

            if (hs.isHidden && hs.activeHideSpot) {
              const targetPos = hs.activeHideSpot.peekCamPos;
              camera.position.lerp(
                new THREE.Vector3(targetPos[0], targetPos[1], targetPos[2]),
                Math.min(1, dt * 12)
              );
              camera.rotation.order = "YXZ";
              camera.rotation.set(s.pitch, s.yaw, 0);

              if (hs.lastPromptKey !== "unhide") {
                hs.lastPromptKey = "unhide";
                setHorrorPrompt({ kind: "unhide", label: "[F] Chiqish" });
              }
            } else {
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

              const isSprint =
                !hs.isCrouched &&
                (s.keys.has("ShiftLeft") ||
                  s.keys.has("ShiftRight") ||
                  Math.hypot(s.joyX, s.joyY) > 0.84);
              const moveSpeed = hs.isCrouched ? 1.95 : isSprint ? 4.15 : 2.85;
              const prevX = s.px;
              const prevZ = s.pz;

              if (mag > 0.02 && !hs.ventBusy) {
                const nextX = s.px + (fx * fwd + rx * right) * moveSpeed * dt;
                const nextZ = s.pz + (fz * fwd + rz * right) * moveSpeed * dt;
                const resolved = resolvePlayerCollision(nextX, nextZ, PLAYER_RADIUS, closedBoxes);
                s.px = resolved.x;
                s.pz = resolved.z;
              }

              const movedDist = Math.hypot(s.px - prevX, s.pz - prevZ);
              const isMoving = movedDist > 0.0008;

              const targetGroundY = getTapchanSurfaceY(s.px, s.pz);
              s.py += (targetGroundY - s.py) * Math.min(1, dt * 13);

              const targetEye = hs.isCrouched ? 0.95 : 1.62;
              hs.crouchEyeY += (targetEye - hs.crouchEyeY) * Math.min(1, dt * 11);

              const room = detectRoomInfo(s.px, s.pz);
              if (room.id !== s.lastRoomId) {
                s.lastRoomId = room.id;
                setCurrentRoomName(room.label);
              }
              if (isMoving) {
                s.stepAccum += movedDist;
                if (s.stepAccum >= (hs.isCrouched ? 0.56 : 0.50)) {
                  s.stepAccum = 0;
                  playFootstep(room.surface, hs.isCrouched ? 0.42 : 0.95);
                }
              } else {
                s.stepAccum = 0.25;
              }

              const bobAmp = hs.isCrouched ? 0.01 : 0.022;
              const bob = isMoving ? Math.sin(tSec * (isSprint ? 13 : 9)) * bobAmp : 0;
              camera.position.set(
                s.px + shakeX,
                s.py + hs.crouchEyeY + bob + shakeY,
                s.pz
              );
              camera.rotation.order = "YXZ";
              camera.rotation.set(s.pitch, s.yaw, 0);

              // Detect nearest interactable for context prompt
              let nextPrompt: HorrorPrompt | null = null;
              let nextPromptKey = "";

              for (const k of hs.activeKeys) {
                if (!hs.collectedIds.has(k.id) && Math.hypot(s.px - k.pos[0], s.pz - k.pos[2]) < 1.55) {
                  nextPrompt = { kind: "key", label: "[F] Kalitni olish", spot: k };
                  nextPromptKey = `key:${k.id}`;
                  break;
                }
              }

              if (!nextPrompt && Math.hypot(s.px - GATE_INTERACT_POS.x, s.pz - GATE_INTERACT_POS.z) < 1.8) {
                if (hs.collectedIds.size >= 3) {
                  nextPrompt = { kind: "gate_escape", label: "[F] Darvozani ochib qochish!" };
                  nextPromptKey = "gate_escape";
                } else {
                  nextPrompt = {
                    kind: "gate_locked",
                    label: `Darvoza qulflangan (${hs.collectedIds.size}/3 kalit)`,
                  };
                  nextPromptKey = `gate_locked:${hs.collectedIds.size}`;
                }
              }

              if (!nextPrompt) {
                for (const ep of VENT_ENDPOINTS) {
                  if (Math.hypot(s.px - ep.hatchPos[0], s.pz - ep.hatchPos[2]) < 1.35) {
                    nextPrompt = {
                      kind: "vent",
                      label: `[F] Ventilyatsiya (${ep.targetRoomName}ga)`,
                      endpoint: ep,
                    };
                    nextPromptKey = `vent:${ep.id}`;
                    break;
                  }
                }
              }

              if (!nextPrompt) {
                for (const spot of HIDING_SPOTS) {
                  const radius = spot.triggerRadius ?? 1.55;
                  if (Math.hypot(s.px - spot.triggerPos[0], s.pz - spot.triggerPos[2]) < radius) {
                    nextPrompt = {
                      kind: "hide",
                      label: `[F] Yashirinish (${spot.label})`,
                      spot,
                    };
                    nextPromptKey = `hide:${spot.id}`;
                    break;
                  }
                }
              }

              if (!nextPrompt && Math.hypot(s.px - STOVE_INTERACT_POS.x, s.pz - STOVE_INTERACT_POS.z) < 1.75) {
                if (hs.cookingActive) {
                  nextPrompt = { kind: "cook", label: "Ovqat tayyorlanmoqda..." };
                  nextPromptKey = "cooking";
                } else if (hs.foodCooldown > 0) {
                  const cd = Math.ceil(hs.foodCooldown);
                  nextPrompt = { kind: "cook_cooldown", label: `Plita sovimoqda (${cd}s)` };
                  nextPromptKey = `cook_cd:${cd}`;
                } else {
                  nextPrompt = { kind: "cook", label: "[F] Ovqat tayyorlash (chalg‘itish)" };
                  nextPromptKey = "cook_ready";
                }
              }

              if (nextPromptKey !== hs.lastPromptKey) {
                hs.lastPromptKey = nextPromptKey;
                setHorrorPrompt(nextPrompt);
              }
            }

            // Update lagged flashlight world target with subtle wrist wobble
            if (flashTargetRef.current) {
              hs.flashYaw += (s.yaw - hs.flashYaw) * Math.min(1, dt * 13);
              hs.flashPitch += (s.pitch - hs.flashPitch) * Math.min(1, dt * 13);
              const wobbleY = Math.sin(tSec * 2.1) * 0.012;
              const fxL = -Math.sin(hs.flashYaw) * Math.cos(hs.flashPitch + wobbleY);
              const fyL = Math.sin(hs.flashPitch + wobbleY);
              const fzL = -Math.cos(hs.flashYaw) * Math.cos(hs.flashPitch + wobbleY);
              flashTargetRef.current.position.set(
                camera.position.x + fxL * 5.0,
                camera.position.y + fyL * 5.0,
                camera.position.z + fzL * 5.0
              );
              flashTargetRef.current.updateMatrixWorld();
            }
          }
        }
      } else if (!isLandscapeBlockedRef.current) {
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
      stopAmbientDrone();
      stopHeartbeat();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      controls.removeEventListener("start", onControlStart);
      controls.dispose();
      if (horrorRefsRef.current) {
        disposeGroup(horrorRefsRef.current.group);
      }
      disposeGroup(wallsGroup);
      disposeGroup(floorsGroup);
      disposeGroup(labelsGroup);
      disposeGroup(interiorGroup);
      disposeGroup(ceilingGroup);
      disposeGroup(charController.group);
      disposeGroup(monsterController.group);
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
  }, [showToast]);

  // Touch device & portrait detection + resize sync on fullscreen / rotation transitions
  useEffect(() => {
    const checkViewport = () => {
      const touch =
        window.matchMedia("(pointer: coarse)").matches ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0;
      const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 920;
      isTouchRef.current = touch;
      setIsTouchDevice(touch);
      setIsPortrait(portrait);
      if (!portrait) {
        setCssRotatedLandscape(false);
        cssRotatedRef.current = false;
      }
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);
    window.addEventListener("orientationchange", checkViewport);
    return () => {
      window.removeEventListener("resize", checkViewport);
      window.removeEventListener("orientationchange", checkViewport);
    };
  }, []);

  const isWalkthroughCam =
    appMode === "horror" ||
    (appMode === "tour" && (tourCam === "first" || tourCam === "third"));

  const isCssRotated =
    isWalkthroughCam && isTouchDevice && isPortrait && cssRotatedLandscape;
  const isLandscapeBlocked =
    isWalkthroughCam && isTouchDevice && isPortrait && !cssRotatedLandscape;

  useEffect(() => {
    cssRotatedRef.current = isCssRotated;
    isLandscapeBlockedRef.current = isLandscapeBlocked;
    const raf = requestAnimationFrame(() => {
      window.dispatchEvent(new Event("resize"));
    });
    return () => cancelAnimationFrame(raf);
  }, [appMode, tourCam, isCssRotated, isLandscapeBlocked]);

  // Sync global mute toggle with dedicated Horror Audio Engine
  useEffect(() => {
    setHorrorAudioEnabled(soundEnabled);
    if (soundEnabled && appMode === "horror") {
      void unlockHorrorAudio().then((ok) => {
        setAudioUnlocked(ok);
        if (ok) playAmbientDrone();
      });
    }
  }, [soundEnabled, appMode]);

  // Unlock horror audio on any pointerdown or keydown inside Horror mode
  useEffect(() => {
    if (appMode !== "horror") return;
    const ensureAudio = () => {
      if (!isHorrorAudioUnlocked()) {
        void unlockHorrorAudio().then((ok) => {
          setAudioUnlocked(ok);
          if (ok && soundEnabled) playAmbientDrone();
        });
      }
    };
    window.addEventListener("pointerdown", ensureAudio);
    window.addEventListener("keydown", ensureAudio);
    return () => {
      window.removeEventListener("pointerdown", ensureAudio);
      window.removeEventListener("keydown", ensureAudio);
    };
  }, [appMode, soundEnabled]);

  // Keyboard bindings for Ekskursiya & Horror movement and actions
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      simRef.current.keys.add(e.code);
      const am = modeStateRef.current.appMode;

      if (am === "tour" || am === "horror") {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
          e.preventDefault();
        }
      }

      if (am === "tour") {
        if (e.code === "KeyE" && !e.repeat) {
          toggleNearestDoor();
        }
        if (e.code === "KeyV" && !e.repeat) {
          cycleTourCamera();
        }
      } else if (!isLandscapeBlockedRef.current && am === "horror") {
        if (e.code === "KeyE" && !e.repeat) {
          toggleFlashlight();
        }
        if (e.code === "KeyC" && !e.repeat) {
          toggleCrouch();
        }
        if (e.code === "KeyF" && !e.repeat) {
          handleHorrorAction();
        }
        if (e.code === "KeyY" && !e.repeat) {
          triggerHint();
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
  }, [cycleTourCamera, handleHorrorAction, toggleCrouch, toggleFlashlight, toggleNearestDoor, triggerHint]);

  // Sync mode, camera, walls, ceiling, character visibility, and labels
  useEffect(() => {
    modeStateRef.current = { appMode, tourCam };

    const isWalkthrough =
      appMode === "horror" ||
      (appMode === "tour" && (tourCam === "first" || tourCam === "third"));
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

    // Remove horror props & hide monster when leaving horror mode
    if (appMode !== "horror") {
      if (horrorRefsRef.current && sceneRef.current) {
        disposeGroup(horrorRefsRef.current.group);
        sceneRef.current.remove(horrorRefsRef.current.group);
        horrorRefsRef.current = null;
      }
      if (flashlightRef.current) flashlightRef.current.intensity = 0;
      if (monsterRef.current) monsterRef.current.group.visible = false;
      stopHeartbeat();
      stopAmbientDrone();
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

  // Day ("Kunduz") / Night ("Tun") / TRUE DARK Horror atmosphere update
  useEffect(() => {
    const scene = sceneRef.current;
    const hemi = hemiRef.current;
    const dir = dirRef.current;
    const renderer = rendererRef.current;
    if (!scene || !hemi || !dir) return;

    if (appMode === "horror") {
      if (renderer) renderer.toneMappingExposure = 0.72;
      scene.background = new THREE.Color(0x020306);
      scene.fog = new THREE.FogExp2(0x020306, 0.17);
      hemi.color.set("#1c2640");
      hemi.groundColor.set("#05070c");
      hemi.intensity = 0.11;
      dir.intensity = 0.025;
      return;
    }

    if (renderer) renderer.toneMappingExposure = 1.0;
    scene.fog = null;
    hemi.color.set("#FFFFFF");
    hemi.groundColor.set("#E2DCD0");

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
  }, [appMode, isNight]);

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

  // Map touch client coordinates into CSS-rotated landscape space when fallback is active
  const toLocalPoint = (clientX: number, clientY: number) => {
    if (!cssRotatedRef.current) {
      return { x: clientX, y: clientY };
    }
    return {
      x: clientY,
      y: window.innerWidth - clientX,
    };
  };

  // Virtual thumb joystick handlers (touch/pointer friendly with deadzone)
  const updateJoystick = (clientX: number, clientY: number) => {
    const maxR = 38;
    const pt = toLocalPoint(clientX, clientY);
    const dx = pt.x - joyOriginRef.current.x;
    const dy = pt.y - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const rawRatio = clamped / maxR;
    const deadzone = 0.16;
    const adjRatio = rawRatio <= deadzone ? 0 : (rawRatio - deadzone) / (1 - deadzone);
    const nx = dist > 1 ? Math.cos(angle) * adjRatio : 0;
    const ny = dist > 1 ? Math.sin(angle) * adjRatio : 0;
    simRef.current.joyX = nx;
    simRef.current.joyY = -ny; // up on screen = forward (+1)
    setJoystickThumb({
      x: dist > 1 ? Math.cos(angle) * clamped : 0,
      y: dist > 1 ? Math.sin(angle) * clamped : 0,
    });
  };

  const handleJoyPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyPointerIdRef.current = e.pointerId;
    joyOriginRef.current = toLocalPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2
    );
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

  // Right-side touch-look handlers (multi-touch safe alongside joystick)
  const handleLookTouchStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    if (joyPointerIdRef.current === e.pointerId) return;
    if (simRef.current.lookTouchId !== null) return;
    const pt = toLocalPoint(e.clientX, e.clientY);
    simRef.current.lookTouchId = e.pointerId;
    simRef.current.lastTouchX = pt.x;
    simRef.current.lastTouchY = pt.y;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleLookTouchMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    if (simRef.current.lookTouchId !== e.pointerId) return;
    const pt = toLocalPoint(e.clientX, e.clientY);
    const dx = pt.x - simRef.current.lastTouchX;
    const dy = pt.y - simRef.current.lastTouchY;
    simRef.current.lastTouchX = pt.x;
    simRef.current.lastTouchY = pt.y;
    simRef.current.yaw -= dx * 0.0052;
    simRef.current.pitch = Math.max(
      -1.22,
      Math.min(1.22, simRef.current.pitch - dy * 0.0046)
    );
    if (
      modeStateRef.current.appMode === "horror" &&
      horrorSimRef.current.isHidden &&
      horrorSimRef.current.activeHideSpot
    ) {
      const baseY = horrorSimRef.current.activeHideSpot.peekBaseYaw;
      simRef.current.yaw = Math.max(
        baseY - 0.55,
        Math.min(baseY + 0.55, simRef.current.yaw)
      );
      simRef.current.pitch = Math.max(-0.28, Math.min(0.28, simRef.current.pitch));
    }
  };

  const handleLookTouchEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (simRef.current.lookTouchId === e.pointerId) {
      simRef.current.lookTouchId = null;
    }
  };

  const isHorrorActionReady =
    Boolean(horrorPrompt) &&
    horrorPrompt?.kind !== "gate_locked" &&
    horrorPrompt?.kind !== "cook_cooldown";

  return (
    <div
      ref={stageRootRef}
      className={
        isWalkthroughCam
          ? `fixed inset-0 z-40 flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none select-none ${
              appMode === "horror" ? "bg-[#020306]" : "bg-[#F4F1EA]"
            }`
          : "relative flex flex-1 flex-col overflow-hidden overscroll-none select-none bg-[#F4F1EA]"
      }
      style={
        isCssRotated
          ? {
              position: "fixed",
              top: 0,
              left: "100vw",
              width: "100dvh",
              height: "100vw",
              transformOrigin: "top left",
              transform: "rotate(90deg)",
              WebkitUserSelect: "none",
            }
          : { WebkitUserSelect: "none" }
      }
    >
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
      <div
        className={`relative flex-1 w-full overflow-hidden select-none touch-none ${
          isWalkthroughCam ? "min-h-0" : "min-h-[520px]"
        }`}
        style={{ touchAction: "none", WebkitUserSelect: "none" }}
      >
        <div
          ref={mountRef}
          className="absolute inset-0 h-full w-full touch-none select-none"
          style={{ touchAction: "none", WebkitUserSelect: "none" }}
        />

        {/* Mobile Multi-Touch Look Surface during Walkthrough (portrait & landscape) */}
        {isWalkthroughCam && isTouchDevice && (
          <div
            onPointerDown={handleLookTouchStart}
            onPointerMove={handleLookTouchMove}
            onPointerUp={handleLookTouchEnd}
            onPointerCancel={handleLookTouchEnd}
            className="absolute inset-0 z-10 touch-none select-none"
            style={{ touchAction: "none", WebkitUserSelect: "none" }}
          />
        )}

        {/* Landscape Enforcement Overlay on Mobile Portrait (pauses game until horizontal) */}
        {isLandscapeBlocked && !horrorVictory && !horrorGameOver && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B]/95 p-6 text-center text-white backdrop-blur-md">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#FF7A18]/40 bg-[#FF7A18]/15 text-[#FF7A18] shadow-lg">
              <Smartphone className="h-10 w-10 -rotate-90 animate-pulse" />
            </div>
            <h2 className="mt-5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-white">
              Telefonni yonbosh buring
            </h2>
            <p className="mt-2 max-w-xs text-sm text-zinc-300">
              Bu 3D o‘yin faqat gorizontal (landscape) holatda o‘ynaladi. Telefoningizni yonbosh qiling yoki pastdagi tugmani bosing.
            </p>
            <div className="mt-6 flex w-full max-w-xs flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  void enterLandscapeMode();
                }}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A18]/30 active:scale-95 cursor-pointer"
              >
                <RotateCw className="h-4 w-4" />
                <span>Gorizontal rejimga o‘tish</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setCssRotatedLandscape(true);
                }}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-bold text-zinc-200 hover:bg-zinc-800 active:scale-95 cursor-pointer"
              >
                <Smartphone className="h-4 w-4 rotate-90 text-amber-400" />
                <span>Avtomatik 90° burib o‘ynash</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopAmbientDrone();
                  exitLandscapeMode();
                  playClick();
                  setAppMode("selector");
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-zinc-800 bg-transparent px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Chiqish</span>
              </button>
            </div>
          </div>
        )}

        {/* === 1. START MODE SELECTOR OVERLAY === */}
        {appMode === "selector" && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#18181B]/30 p-3 backdrop-blur-[3px] sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#ECE7DF] bg-[#FAF8F5]/95 p-4 shadow-2xl backdrop-blur-md sm:p-7">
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

                {/* Horror Rejim (Unlocked Phase 1!) */}
                <button
                  type="button"
                  onClick={startHorror}
                  className="group flex min-h-[68px] w-full items-center justify-between gap-4 rounded-2xl border border-red-500/35 bg-[#18181B] p-4 text-left text-zinc-100 shadow-lg transition-all hover:-translate-y-0.5 hover:border-red-500/70 hover:bg-[#1F1F24] cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
                      <Skull className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-fredoka)] text-lg font-bold text-white">
                        <span>Horror Rejim</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-extrabold text-red-300">
                          Yangi
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        3 ta kalitni toping, yashirining, ventilyatsiya orqali qoching!
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-extrabold text-white transition-transform group-hover:scale-105">
                    Boshlash
                  </span>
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

        {/* === 3. HORROR REJIM HUD & OVERLAYS === */}
        {appMode === "horror" && (
          <>
            {/* Dark Cinematic Vignette + Film Grain + Proximity Red Danger Pulse */}
            <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
              <div className="horror-film-grain absolute -inset-4 opacity-20 mix-blend-overlay" />
              <div
                className="absolute inset-0 transition-opacity duration-200"
                style={{
                  background:
                    monsterDangerPulse > 0.05
                      ? `radial-gradient(circle_at_center, transparent 34%, rgba(${Math.round(
                          140 * monsterDangerPulse
                        )}, 8, 12, ${0.72 + monsterDangerPulse * 0.24}) 96%)`
                      : "radial-gradient(circle_at_center, transparent 38%, rgba(2,3,6,0.72) 96%)",
                }}
              />
            </div>

            {/* 0.08s Brutal Jumpscare Strobe Flash */}
            {strobeFlash && (
              <div className="pointer-events-none fixed inset-0 z-50 bg-red-100/90" />
            )}

            {/* Hiding Vignette / Slat Peek Overlay */}
            {isHiddenState && (
              <div className="pointer-events-none fixed inset-0 z-10">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_36%,rgba(0,0,0,0.88)_92%)]" />
                {hidingStyle === "slat" && (
                  <div
                    className="absolute inset-0 opacity-75"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(90deg, rgba(10,10,12,0.94) 0px, rgba(10,10,12,0.94) 48px, transparent 48px, transparent 96px)",
                    }}
                  />
                )}
              </div>
            )}

            {/* Vent Crawl 0.45s Fade Overlay */}
            <div
              className={`pointer-events-none fixed inset-0 z-30 bg-black transition-opacity duration-200 ${
                ventFading ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Pre-wired Monster Alert & Jumpscare Vignette */}
            <MonsterHuntBanner text={monsterAlertText} />
            <RedJumpscareOverlay visible={jumpscareActive} />

            {/* Top-Left Exit, Room, Keys Counter */}
            <div
              className="pointer-events-none absolute z-20 flex flex-wrap items-center gap-1.5 sm:gap-2"
              style={{
                top: "max(0.65rem, env(safe-area-inset-top))",
                left: "max(0.65rem, env(safe-area-inset-left))",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  stopAmbientDrone();
                  exitLandscapeMode();
                  if (document.pointerLockElement) {
                    document.exitPointerLock?.();
                  }
                  playClick();
                  setAppMode("selector");
                }}
                className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-900/90 px-2.5 py-1 text-xs font-bold text-zinc-100 shadow-md backdrop-blur-md hover:border-red-500/60 cursor-pointer sm:min-h-[40px] sm:gap-1.5 sm:px-3"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden xs:inline sm:inline">Chiqish</span>
              </button>

              <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900/90 px-2.5 py-1 text-xs font-bold text-zinc-100 shadow-md backdrop-blur-md sm:min-h-[40px] sm:px-3">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                <span className="max-w-[92px] truncate sm:max-w-none">{currentRoomName}</span>
              </div>

              <div className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-amber-500/40 bg-zinc-900/90 px-2.5 py-1 text-xs font-extrabold text-amber-300 shadow-md backdrop-blur-md tabular-nums sm:min-h-[40px] sm:px-3">
                <KeyRound className="h-3.5 w-3.5 text-amber-400" />
                <span>{collectedKeyIds.length}/3</span>
              </div>
            </div>

            {/* Top-Right Live Status Badge, Timer, Sound & Food Distraction */}
            <div
              className="pointer-events-none absolute z-20 flex flex-col items-end gap-1.5"
              style={{
                top: "max(0.65rem, env(safe-area-inset-top))",
                right: "max(0.65rem, env(safe-area-inset-right))",
              }}
            >
              <div className="flex items-center gap-1.5">
                <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900/90 px-2.5 py-1 text-[11px] font-bold text-zinc-200 shadow-md backdrop-blur-md sm:min-h-[40px] sm:gap-2 sm:px-3">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      horrorStatusLabel === "TA’QIB!"
                        ? "animate-ping bg-red-500"
                        : horrorStatusLabel.startsWith("Xavfsiz")
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                    }`}
                  />
                  <span className="hidden sm:inline">{horrorStatusLabel}</span>
                  <span className="text-amber-300 tabular-nums sm:border-l sm:border-zinc-700 sm:pl-2">
                    {formatTimeMMSS(horrorElapsedSec)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label="Ovozni yoqish yoki o‘chirish"
                  className="pointer-events-auto inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900/90 text-zinc-100 shadow-md backdrop-blur-md hover:border-amber-400/50 cursor-pointer sm:min-h-[40px] sm:min-w-[40px]"
                  title={!soundEnabled ? "Ovoz o‘chiq" : audioUnlocked ? "Ovoz yoqilgan" : "Audio kutilmoqda"}
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-amber-300" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-zinc-400" />
                  )}
                </button>
              </div>

              {foodDistractionSec > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-950/90 px-2.5 py-1 text-[11px] font-bold text-orange-200 shadow-md backdrop-blur-md tabular-nums">
                  <Utensils className="h-3.5 w-3.5 text-orange-400" />
                  <span>Chalg‘itish: {foodDistractionSec}s</span>
                </div>
              )}
            </div>

            {/* Toast Notification */}
            {horrorToast && (
              <div className="pointer-events-none absolute top-16 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-amber-500/40 bg-zinc-900/95 px-4 py-2 text-xs font-bold text-amber-200 shadow-lg backdrop-blur-md whitespace-nowrap">
                {horrorToast}
              </div>
            )}

            {/* Subtle Center Crosshair */}
            {!horrorVictory && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                <div
                  className={`h-2 w-2 rounded-full border transition-transform ${
                    horrorPrompt
                      ? "scale-150 border-amber-200 bg-[#FF7A18]"
                      : "border-white/40 bg-white/75"
                  }`}
                />
              </div>
            )}

            {/* Cooking 3-second Progress Bar */}
            {cookingProgress !== null && (
              <div className="pointer-events-none absolute bottom-36 left-1/2 z-20 w-[84vw] max-w-[240px] -translate-x-1/2 rounded-xl border border-orange-500/40 bg-zinc-900/95 p-2.5 shadow-xl backdrop-blur-md sm:bottom-32">
                <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-orange-200">
                  <span>Ovqat pishmoqda...</span>
                  <span>{Math.round(cookingProgress * 100)}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full bg-[#FF7A18] transition-all duration-75"
                    style={{ width: `${Math.round(cookingProgress * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Desktop Context-Sensitive [F] Action Prompt (or Locked/Cooldown info pill on mobile) */}
            {horrorPrompt && !horrorVictory && cookingProgress === null && (
              <div
                className={`absolute left-1/2 z-20 -translate-x-1/2 ${
                  isTouchDevice
                    ? horrorPrompt.kind === "gate_locked" ||
                      horrorPrompt.kind === "cook_cooldown"
                      ? "bottom-36 pointer-events-none"
                      : "hidden"
                    : "bottom-20"
                }`}
              >
                <button
                  type="button"
                  onClick={handleHorrorAction}
                  disabled={!isHorrorActionReady}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-extrabold shadow-xl backdrop-blur-md transition-transform active:scale-95 ${
                    !isHorrorActionReady
                      ? "border-zinc-700 bg-zinc-900/90 text-zinc-300 cursor-default"
                      : "border-amber-400/60 bg-zinc-900/95 text-white hover:bg-zinc-800 cursor-pointer"
                  }`}
                >
                  <span>{horrorPrompt.label}</span>
                </button>
              </div>
            )}

            {/* Active 7-second Lightbulb Riddle & Tip Card */}
            {activeHintCard && (
              <div className="pointer-events-none absolute bottom-36 left-1/2 z-20 w-[92vw] max-w-md -translate-x-1/2 rounded-2xl border border-amber-400/40 bg-zinc-900/94 p-3 text-left text-zinc-100 shadow-2xl backdrop-blur-md sm:bottom-20 sm:p-3.5">
                <div className="flex items-start gap-2.5">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div className="space-y-1 text-xs leading-snug">
                    <p className="font-bold text-amber-300">{activeHintCard.riddle}</p>
                    <p className="text-zinc-300">{activeHintCard.tip}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Desktop Lightbulb Hint Button (💡 at Bottom-Center with 18s Cooldown Ring) */}
            {!horrorVictory && !isTouchDevice && (
              <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
                <button
                  type="button"
                  onClick={triggerHint}
                  disabled={hintCooldown > 0}
                  title="Yordamchi maslahat"
                  className={`relative flex h-12 w-12 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-transform ${
                    hintCooldown > 0
                      ? "border-zinc-700 bg-zinc-900/85 text-zinc-500 cursor-not-allowed"
                      : "border-amber-400/60 bg-zinc-900/95 text-amber-300 hover:scale-105 cursor-pointer"
                  }`}
                >
                  <svg className="absolute inset-0 h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="3"
                    />
                    {hintCooldown > 0 && (
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="3"
                        strokeDasharray="125.6"
                        strokeDashoffset={125.6 * (1 - hintCooldown / 12)}
                      />
                    )}
                  </svg>
                  {hintCooldown > 0 ? (
                    <span className="text-[11px] font-extrabold tabular-nums text-amber-300">
                      {hintCooldown}
                    </span>
                  ) : (
                    <Lightbulb className="h-5 w-5" />
                  )}
                </button>
              </div>
            )}

            {/* Mobile Controls (Portrait & Landscape): Left Joystick + Ergonomic Right Thumb Cluster */}
            {!horrorVictory && !horrorGameOver && isTouchDevice && (
              <>
                {!isHiddenState && (
                  <div
                    className="absolute z-20"
                    style={{
                      bottom: "max(1rem, env(safe-area-inset-bottom))",
                      left: "max(1rem, env(safe-area-inset-left))",
                    }}
                  >
                    <div
                      onPointerDown={handleJoyPointerDown}
                      onPointerMove={handleJoyPointerMove}
                      onPointerUp={handleJoyPointerUp}
                      onPointerCancel={handleJoyPointerUp}
                      className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/40 bg-zinc-900/50 backdrop-blur-xs touch-none select-none"
                      style={{ touchAction: "none" }}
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

                <div
                  className="absolute z-20 flex flex-col items-end gap-2.5"
                  style={{
                    bottom: "max(1rem, env(safe-area-inset-bottom))",
                    right: "max(0.9rem, env(safe-area-inset-right))",
                  }}
                >
                  {/* Row of 48x48px Round Utility Buttons: Hint (💡), Crouch (C), Flashlight (E) */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={triggerHint}
                      disabled={hintCooldown > 0}
                      aria-label="Maslahat"
                      className={`relative flex h-12 w-12 items-center justify-center rounded-full border shadow-lg backdrop-blur-md active:scale-95 ${
                        hintCooldown > 0
                          ? "border-zinc-700 bg-zinc-900/80 text-zinc-500"
                          : "border-amber-400/60 bg-zinc-900/90 text-amber-300"
                      }`}
                    >
                      <svg className="absolute inset-0 h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          fill="none"
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth="3"
                        />
                        {hintCooldown > 0 && (
                          <circle
                            cx="24"
                            cy="24"
                            r="20"
                            fill="none"
                            stroke="#F59E0B"
                            strokeWidth="3"
                            strokeDasharray="125.6"
                            strokeDashoffset={125.6 * (1 - hintCooldown / 18)}
                          />
                        )}
                      </svg>
                      {hintCooldown > 0 ? (
                        <span className="text-[11px] font-extrabold tabular-nums text-amber-300">
                          {hintCooldown}
                        </span>
                      ) : (
                        <Lightbulb className="h-5 w-5" />
                      )}
                    </button>

                    {!isHiddenState && (
                      <button
                        type="button"
                        onClick={toggleCrouch}
                        aria-label="Egilib yurish"
                        className={`flex h-12 w-12 items-center justify-center rounded-full border text-xs font-extrabold shadow-lg backdrop-blur-md active:scale-95 ${
                          isCrouched
                            ? "border-sky-400 bg-sky-500/30 text-sky-100"
                            : "border-zinc-700 bg-zinc-900/85 text-zinc-200"
                        }`}
                      >
                        C
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={toggleFlashlight}
                      aria-label="Fonar"
                      className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-lg backdrop-blur-md active:scale-95 ${
                        flashlightOn
                          ? "border-amber-400/70 bg-amber-500/25 text-amber-200"
                          : "border-zinc-700 bg-zinc-900/85 text-zinc-300"
                      }`}
                    >
                      <Flashlight className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Large Primary Mandarin Context Action Button ("F") */}
                  <button
                    type="button"
                    onClick={handleHorrorAction}
                    disabled={!isHorrorActionReady}
                    className={`flex min-h-[54px] min-w-[118px] items-center justify-center gap-2 rounded-2xl border px-4 py-2 text-sm font-extrabold shadow-xl backdrop-blur-md transition-all active:scale-95 ${
                      isHorrorActionReady
                        ? "border-amber-200/80 bg-[#FF7A18] text-white shadow-[#FF7A18]/40"
                        : "border-zinc-700/80 bg-zinc-900/65 text-zinc-400 opacity-50"
                    }`}
                  >
                    <span className="rounded-md bg-black/20 px-1.5 py-0.5 text-[11px] font-black">
                      F
                    </span>
                    <span>{getMobileActionLabel(horrorPrompt)}</span>
                  </button>
                </div>
              </>
            )}

            {/* Desktop Controls Helper Strip (Bottom-Left) */}
            {!horrorVictory && !horrorGameOver && !isTouchDevice && (
              <div className="pointer-events-none flex absolute bottom-4 left-4 z-20 items-center gap-2.5 rounded-xl border border-zinc-700 bg-zinc-900/90 px-3 py-1.5 text-[11px] font-semibold text-zinc-200 shadow-md backdrop-blur-xs">
                <span><kbd className="rounded bg-zinc-800 px-1.5 py-0.5">WASD</kbd></span>
                <span><kbd className="rounded bg-zinc-800 px-1.5 py-0.5">C</kbd> Egilish</span>
                <span><kbd className="rounded bg-zinc-800 px-1.5 py-0.5">E</kbd> Fonar</span>
                <span><kbd className="rounded bg-zinc-800 px-1.5 py-0.5">F</kbd> Harakat</span>
                <span><kbd className="rounded bg-zinc-800 px-1.5 py-0.5">Y</kbd> Maslahat</span>
                <span className="text-amber-300">
                  {isPointerLocked ? "ESC — ozod" : "Bosing — qarash"}
                </span>
              </div>
            )}

            {/* Game Over Overlay (Caught by Monster) */}
            {horrorGameOver && (
              <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4">
                <div className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-3xl border border-red-500/50 bg-zinc-900 p-5 text-center text-white shadow-2xl sm:p-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/20 text-red-400">
                    <Skull className="h-8 w-8" />
                  </div>
                  <h2 className="mt-3 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-red-300">
                    Maxluq sizni ushlab oldi!
                  </h2>
                  <p className="mt-1 text-sm text-zinc-300">
                    Topilgan kalitlar: {collectedKeyIds.length}/3 • Yashirinish va ventilyatsiyadan foydalaning!
                  </p>
                  <div className="mt-5 flex gap-2.5">
                    <button
                      type="button"
                      onClick={startHorror}
                      className="min-h-[44px] flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-500 cursor-pointer"
                    >
                      Qayta boshlash
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exitLandscapeMode();
                        playClick();
                        setAppMode("selector");
                      }}
                      className="min-h-[44px] rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-bold text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                    >
                      Menyu
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Victory Overlay */}
            {horrorVictory && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-4">
                <div className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-3xl border border-amber-400/40 bg-zinc-900 p-5 text-center text-white shadow-2xl sm:p-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
                    <Trophy className="h-8 w-8" />
                  </div>
                  <h2 className="mt-3 font-[family-name:var(--font-fredoka)] text-2xl font-bold">
                    Uydan qochdingiz!
                  </h2>
                  <p className="mt-1 text-sm text-zinc-300">
                    Barcha 3 ta kalit topildi va asosiy darvoza ochildi.
                  </p>
                  <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-3">
                    <div className="text-xs text-zinc-400">Ketgan vaqt</div>
                    <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-3xl font-bold text-amber-400 tabular-nums">
                      {formatTimeMMSS(horrorVictory.timeSec)}
                    </div>
                  </div>
                  <div className="mt-5 flex gap-2.5">
                    <button
                      type="button"
                      onClick={startHorror}
                      className="min-h-[44px] flex-1 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#EA6A0B] cursor-pointer"
                    >
                      Qayta o‘ynash
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exitLandscapeMode();
                        playClick();
                        setAppMode("selector");
                      }}
                      className="min-h-[44px] rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-bold text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                    >
                      Menyu
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* === 2. ODDIY EKSKURSIYA HUD === */}
        {appMode === "tour" && (
          <>
            {/* Top-Left Room Detection Badge & Back */}
            <div
              className="pointer-events-none absolute z-20 flex flex-wrap items-center gap-1.5 sm:gap-2"
              style={{
                top: "max(0.65rem, env(safe-area-inset-top))",
                left: "max(0.65rem, env(safe-area-inset-left))",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  exitLandscapeMode();
                  if (document.pointerLockElement) {
                    document.exitPointerLock?.();
                  }
                  playClick();
                  setAppMode("selector");
                }}
                className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white/92 px-2.5 py-1 text-xs font-bold text-[#18181B] shadow-sm backdrop-blur-md hover:border-[#FF7A18] cursor-pointer sm:min-h-[40px] sm:gap-1.5 sm:px-3"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden xs:inline sm:inline">Chiqish</span>
              </button>

              <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white/92 px-2.5 py-1 shadow-sm backdrop-blur-md sm:min-h-[40px] sm:gap-2 sm:px-3.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A18]" />
                <span className="hidden text-[11px] font-semibold text-[#52525B] sm:inline">
                  Xona:
                </span>
                <span className="max-w-[100px] truncate font-[family-name:var(--font-fredoka)] text-xs font-bold text-[#18181B] sm:max-w-none sm:text-sm">
                  {currentRoomName}
                </span>
              </div>
            </div>

            {/* Top-Right Camera View Toggle + Kunduz/Tun + Sound + Reset */}
            <div
              className="pointer-events-none absolute z-20 flex flex-wrap items-center justify-end gap-1.5 sm:gap-2"
              style={{
                top: "max(0.65rem, env(safe-area-inset-top))",
                right: "max(0.65rem, env(safe-area-inset-right))",
              }}
            >
              <div className="pointer-events-auto inline-flex rounded-xl border border-[#ECE7DF] bg-white/92 p-1 shadow-sm backdrop-blur-md">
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
                      if (id === "plan") {
                        exitLandscapeMode();
                        if (document.pointerLockElement) {
                          document.exitPointerLock?.();
                        }
                      } else {
                        void enterLandscapeMode();
                      }
                      playClick();
                      setTourCam(id);
                    }}
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer sm:min-h-[34px] sm:px-2.5 sm:text-xs ${
                      tourCam === id
                        ? "bg-[#FF7A18] text-white"
                        : "text-[#52525B] hover:text-[#18181B]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className={id !== "plan" && isTouchDevice ? "hidden sm:inline" : ""}>
                      {label}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsNight((n) => !n)}
                className={`pointer-events-auto inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold shadow-sm backdrop-blur-md transition-colors cursor-pointer sm:min-h-[42px] sm:gap-1.5 sm:px-3 ${
                  isNight
                    ? "border-slate-700 bg-slate-900/95 text-amber-300"
                    : "border-[#ECE7DF] bg-white/92 text-[#18181B] hover:border-[#FF7A18]"
                }`}
              >
                {isNight ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-[#FF7A18]" />
                )}
                <span className="hidden sm:inline">{isNight ? "Tun" : "Kunduz"}</span>
              </button>

              {isWalkthroughCam && (
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label="Ovozni yoqish yoki o‘chirish"
                  className="pointer-events-auto inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#ECE7DF] bg-white/92 text-[#18181B] shadow-sm backdrop-blur-md hover:border-[#FF7A18] cursor-pointer sm:min-h-[42px] sm:min-w-[42px]"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-[#FF7A18]" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-[#52525B]" />
                  )}
                </button>
              )}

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
                className="pointer-events-auto inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#ECE7DF] bg-white/92 px-2 text-[#18181B] shadow-sm backdrop-blur-md hover:border-[#FF7A18] cursor-pointer sm:min-h-[42px] sm:min-w-[42px] sm:px-2.5"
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

            {/* Desktop Interactive Door Prompt [E] */}
            {nearbyDoor && tourCam !== "plan" && !isTouchDevice && (
              <div className="absolute bottom-16 left-1/2 z-20 -translate-x-1/2">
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

            {/* Mobile Virtual Thumb Joystick (Bottom-Left) + Thumb Action Buttons (Bottom-Right) */}
            {isWalkthroughCam && isTouchDevice && (
              <>
                <div
                  className="absolute z-20"
                  style={{
                    bottom: "max(1rem, env(safe-area-inset-bottom))",
                    left: "max(1rem, env(safe-area-inset-left))",
                  }}
                >
                  <div
                    onPointerDown={handleJoyPointerDown}
                    onPointerMove={handleJoyPointerMove}
                    onPointerUp={handleJoyPointerUp}
                    onPointerCancel={handleJoyPointerUp}
                    className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/60 bg-[#18181B]/25 backdrop-blur-xs touch-none select-none"
                    style={{ touchAction: "none" }}
                  >
                    <div
                      style={{
                        transform: `translate(${joystickThumb.x}px, ${joystickThumb.y}px)`,
                      }}
                      className="h-12 w-12 rounded-full border-2 border-white bg-[#FF7A18]/90 shadow-md"
                    />
                  </div>
                </div>

                <div
                  className="absolute z-20 flex flex-col items-end gap-2.5"
                  style={{
                    bottom: "max(1rem, env(safe-area-inset-bottom))",
                    right: "max(0.9rem, env(safe-area-inset-right))",
                  }}
                >
                  <button
                    type="button"
                    onClick={cycleTourCamera}
                    className="flex min-h-[48px] min-w-[74px] items-center justify-center gap-1.5 rounded-2xl border border-[#ECE7DF] bg-white/92 px-3 py-2 text-xs font-extrabold text-[#18181B] shadow-md backdrop-blur-md active:scale-95"
                  >
                    {tourCam === "first" ? (
                      <User className="h-4 w-4 text-[#FF7A18]" />
                    ) : (
                      <Users className="h-4 w-4 text-[#FF7A18]" />
                    )}
                    <span>{tourCam === "first" ? "1/3" : "3/1"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleNearestDoor}
                    disabled={!nearbyDoor}
                    className={`flex min-h-[52px] min-w-[104px] items-center justify-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-extrabold shadow-lg backdrop-blur-md transition-all active:scale-95 ${
                      nearbyDoor
                        ? "border-amber-200 bg-[#FF7A18] text-white shadow-[#FF7A18]/35"
                        : "border-[#ECE7DF] bg-white/75 text-[#52525B] opacity-50"
                    }`}
                  >
                    <DoorOpen className="h-4 w-4" />
                    <span>{nearbyDoor ? (nearbyDoor.isOpen ? "Yopish" : "Eshik") : "Eshik"}</span>
                  </button>
                </div>
              </>
            )}

            {/* Bottom Controls Helper Bar (Desktop) */}
            {isWalkthroughCam && !isTouchDevice && (
              <div className="pointer-events-none flex absolute bottom-3 left-1/2 z-20 -translate-x-1/2 items-center gap-3 rounded-xl border border-[#ECE7DF] bg-white/90 px-3.5 py-2 text-[11px] font-semibold text-[#18181B] shadow-sm backdrop-blur-xs whitespace-nowrap">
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
