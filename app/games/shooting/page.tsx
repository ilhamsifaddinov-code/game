"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Crosshair,
  Flame,
  RotateCcw,
  Share2,
  Trophy,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { FallbackImage } from "@/components/FallbackImage";
import { GameIntroBar } from "@/components/GameIntroBar";
import {
  playBullseyeHit,
  playCanClang,
  playClick,
  playComboChime,
  playDuckQuack,
  playRifleShot,
  playWin,
  playWoodMiss,
} from "@/lib/sound";
import {
  getBestShootingScore,
  saveBestShootingScore,
  type ShootingBestRecord,
} from "@/lib/storage";

type Scene = "intro" | "playing" | "ended" | "declined";
type TargetKind = "duck" | "bullseye" | "can";

interface TargetItem {
  id: string;
  kind: TargetKind;
  railIndex: 0 | 1 | 2;
  railY: number;
  x: number; // % from left (19..81)
  dir: 1 | -1;
  speed: number; // % per sec
  hit: boolean;
  hitAt: number;
  respawnAt: number;
}

interface FloatingPop {
  id: number;
  x: number;
  y: number;
  text: string;
  isSpecial?: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  kind: "feather" | "spark" | "ring" | "dust";
}

interface ImpactMark {
  id: number;
  x: number;
  y: number;
  isHit: boolean;
}

interface HitMarkerState {
  active: boolean;
  isBullseye: boolean;
}

const RAIL_LEFT = 19;
const RAIL_RIGHT = 81;
const MIN_RAIL_SPACING = 14.5; // strictly >= 14% spacing so targets never overlap
const MAX_AMMO = 10;

// Exact Y percentages measured on tir-booth.jpg (2688x1512)
const RAIL_Y = {
  top: 42.6,
  middle: 58.3,
  bottom: 73.8,
};

function createInitialTargets(): TargetItem[] {
  return [
    // Top rail: Ducks (spaced >= 23% apart)
    {
      id: "duck-1",
      kind: "duck",
      railIndex: 0,
      railY: RAIL_Y.top,
      x: 23,
      dir: 1,
      speed: 15,
      hit: false,
      hitAt: 0,
      respawnAt: 0,
    },
    {
      id: "duck-2",
      kind: "duck",
      railIndex: 0,
      railY: RAIL_Y.top,
      x: 49,
      dir: 1,
      speed: 15,
      hit: false,
      hitAt: 0,
      respawnAt: 0,
    },
    {
      id: "duck-3",
      kind: "duck",
      railIndex: 0,
      railY: RAIL_Y.top,
      x: 75,
      dir: 1,
      speed: 15,
      hit: false,
      hitAt: 0,
      respawnAt: 0,
    },
    // Middle rail: Bullseye targets (spaced >= 32% apart)
    {
      id: "bull-1",
      kind: "bullseye",
      railIndex: 1,
      railY: RAIL_Y.middle,
      x: 31,
      dir: -1,
      speed: 19,
      hit: false,
      hitAt: 0,
      respawnAt: 0,
    },
    {
      id: "bull-2",
      kind: "bullseye",
      railIndex: 1,
      railY: RAIL_Y.middle,
      x: 68,
      dir: -1,
      speed: 19,
      hit: false,
      hitAt: 0,
      respawnAt: 0,
    },
    // Bottom rail: Silver tin cans (spaced >= 23% apart)
    {
      id: "can-1",
      kind: "can",
      railIndex: 2,
      railY: RAIL_Y.bottom,
      x: 24,
      dir: 1,
      speed: 13,
      hit: false,
      hitAt: 0,
      respawnAt: 0,
    },
    {
      id: "can-2",
      kind: "can",
      railIndex: 2,
      railY: RAIL_Y.bottom,
      x: 50,
      dir: 1,
      speed: 13,
      hit: false,
      hitAt: 0,
      respawnAt: 0,
    },
    {
      id: "can-3",
      kind: "can",
      railIndex: 2,
      railY: RAIL_Y.bottom,
      x: 76,
      dir: 1,
      speed: 13,
      hit: false,
      hitAt: 0,
      respawnAt: 0,
    },
  ];
}

function findSafeRespawnX(
  railTargets: TargetItem[],
  preferredDir: 1 | -1
): number {
  const candidates =
    preferredDir === 1
      ? [RAIL_LEFT + 1, RAIL_RIGHT - 1, 50, 35, 65]
      : [RAIL_RIGHT - 1, RAIL_LEFT + 1, 50, 65, 35];

  for (const cand of candidates) {
    const clear = railTargets.every(
      (other) => Math.abs(other.x - cand) >= MIN_RAIL_SPACING
    );
    if (clear) return cand;
  }

  // Fallback: scan for widest gap
  let bestX = RAIL_LEFT + 1;
  let bestMinDist = -1;
  for (let x = RAIL_LEFT + 1; x <= RAIL_RIGHT - 1; x += 2) {
    let minDist = Infinity;
    for (const other of railTargets) {
      minDist = Math.min(minDist, Math.abs(other.x - x));
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestX = x;
    }
  }
  return bestX;
}

function checkTargetHit(
  target: TargetItem,
  shotX: number,
  shotY: number
): { hit: boolean; isCenter: boolean } {
  if (target.kind === "duck") {
    const cx = target.x;
    const cy = target.railY - 4.7;
    return {
      hit: Math.abs(shotX - cx) <= 4.3 && Math.abs(shotY - cy) <= 5.5,
      isCenter: false,
    };
  }
  if (target.kind === "bullseye") {
    const cx = target.x;
    const cy = target.railY - 5.4;
    const dx = shotX - cx;
    const dy = (shotY - cy) * (9 / 16);
    const dist = Math.hypot(dx, dy);
    return {
      hit: dist <= 3.7,
      isCenter: dist <= 1.25,
    };
  }
  const cx = target.x;
  const cy = target.railY - 4.7;
  return {
    hit: Math.abs(shotX - cx) <= 3.1 && Math.abs(shotY - cy) <= 5.8,
    isCenter: false,
  };
}

function DuckSprite({ flipped }: { flipped: boolean }) {
  return (
    <svg
      viewBox="0 0 68 60"
      className="h-full w-full drop-shadow-[3px_6px_4px_rgba(0,0,0,0.45)]"
      style={{ transform: flipped ? "scaleX(-1)" : undefined }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="duckBodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
        <linearGradient id="dowelGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6D3B1A" />
          <stop offset="50%" stopColor="#A86434" />
          <stop offset="100%" stopColor="#5C3014" />
        </linearGradient>
      </defs>
      {/* Wooden dowel mounting peg seated onto metal rail */}
      <rect
        x="29"
        y="46"
        width="10"
        height="12"
        rx="2"
        fill="url(#dowelGrad)"
        stroke="#3B2314"
        strokeWidth="2.2"
      />
      <rect x="26" y="54" width="16" height="4.5" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="1.5" />
      {/* Body */}
      <path
        d="M12 32 C10 21, 21 18, 30 23 C34 25, 38 14, 44 10 C49 6, 56 9, 55 17 C54 22, 51 24, 52 29 C53 38, 44 46, 30 46 C18 46, 13 40, 12 32 Z"
        fill="url(#duckBodyGrad)"
        stroke="#3B2314"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Inner wing highlight */}
      <path
        d="M21 30 C27 27, 37 29, 37 35 C37 40, 26 41, 20 37 C18 35, 19 31, 21 30 Z"
        fill="#FEF9C3"
        fillOpacity="0.7"
        stroke="#713F12"
        strokeWidth="2"
      />
      {/* Beak */}
      <path
        d="M54 14 C61 13, 64 16, 62 19 C60 22, 54 21, 52 18 Z"
        fill="#FF7A18"
        stroke="#3B2314"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Eye */}
      <circle cx="48" cy="13.5" r="2.7" fill="#18181B" />
      <circle cx="48.8" cy="12.6" r="1" fill="#FFFFFF" />
    </svg>
  );
}

function BullseyeSprite() {
  return (
    <svg
      viewBox="0 0 68 72"
      className="h-full w-full drop-shadow-[3px_6px_5px_rgba(0,0,0,0.48)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="bullWhiteGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E7E5E4" />
        </radialGradient>
        <radialGradient id="bullRedGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F87171" />
          <stop offset="100%" stopColor="#DC2626" />
        </radialGradient>
      </defs>
      {/* Wooden dowel peg seated on rail */}
      <rect x="29" y="56" width="10" height="13" rx="2" fill="#8C5230" stroke="#3B2314" strokeWidth="2.2" />
      <rect x="26" y="65" width="16" height="4.5" rx="2" fill="#475569" stroke="#1E293B" strokeWidth="1.5" />
      {/* Outer disc */}
      <circle cx="34" cy="31" r="26.5" fill="url(#bullWhiteGrad)" stroke="#3B2314" strokeWidth="2.8" />
      {/* Outer red ring */}
      <circle cx="34" cy="31" r="19.5" fill="url(#bullRedGrad)" stroke="#7F1D1D" strokeWidth="1.6" />
      {/* Inner white ring */}
      <circle cx="34" cy="31" r="12" fill="url(#bullWhiteGrad)" />
      {/* Bullseye core */}
      <circle cx="34" cy="31" r="5.8" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.2" />
    </svg>
  );
}

function TinCanSprite() {
  return (
    <svg
      viewBox="0 0 52 68"
      className="h-full w-full drop-shadow-[3px_6px_4px_rgba(0,0,0,0.48)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="canMetalGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="28%" stopColor="#F8FAFC" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="85%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id="canLabelGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#EA580C" />
          <stop offset="35%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
      </defs>
      {/* Can cylinder */}
      <rect
        x="9"
        y="11"
        width="34"
        height="51"
        rx="4"
        fill="url(#canMetalGrad)"
        stroke="#334155"
        strokeWidth="2.6"
      />
      {/* Metallic ridges */}
      <line x1="10" y1="18" x2="42" y2="18" stroke="#64748B" strokeWidth="1.3" />
      <line x1="10" y1="56" x2="42" y2="56" stroke="#64748B" strokeWidth="1.3" />
      {/* Mandarin label */}
      <rect x="10.5" y="25" width="31" height="21" fill="url(#canLabelGrad)" stroke="#334155" strokeWidth="1.8" />
      <circle cx="26" cy="35.5" r="5" fill="#FFFDF9" stroke="#7C2D12" strokeWidth="1.2" />
      {/* Top rim */}
      <ellipse cx="26" cy="11" rx="17" ry="4.2" fill="#E2E8F0" stroke="#334155" strokeWidth="2.4" />
      <ellipse cx="26" cy="11" rx="12" ry="2.2" fill="#94A3B8" />
    </svg>
  );
}

export default function ShootingGamePage() {
  const { t } = useApp();
  const [scene, setScene] = useState<Scene>("intro");
  const [ammo, setAmmo] = useState(MAX_AMMO);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [combo, setCombo] = useState(0);
  const [targets, setTargets] = useState<TargetItem[]>(createInitialTargets);
  const [pops, setPops] = useState<FloatingPop[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [impacts, setImpacts] = useState<ImpactMark[]>([]);
  const [hitMarker, setHitMarker] = useState<HitMarkerState>({
    active: false,
    isBullseye: false,
  });
  const [bestVersion, setBestVersion] = useState(0);
  const [copied, setCopied] = useState(false);

  // Aim, lerped weapon pose, zoom & recoil
  const [outerAim, setOuterAim] = useState({ x: 50, y: 54 });
  const [lerpAim, setLerpAim] = useState({ x: 50, y: 54 });
  const [sway, setSway] = useState({ x: 0, y: 0 });
  const [isHoveringTarget, setIsHoveringTarget] = useState(false);
  const [zoomKeyHeld, setZoomKeyHeld] = useState(false);
  const [zoomMouseHeld, setZoomMouseHeld] = useState(false);
  const [zoomToggle, setZoomToggle] = useState(false);
  const [muzzleFlash, setMuzzleFlash] = useState(false);
  const [smokePuff, setSmokePuff] = useState(false);
  const [recoil, setRecoil] = useState(false);
  const [shakeOffset, setShakeOffset] = useState({ x: 0, y: 0 });

  const outerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const targetsRef = useRef<TargetItem[]>(targets);
  const outerAimRef = useRef(outerAim);
  const ammoRef = useRef(ammo);
  const scoreRef = useRef(score);
  const hitsRef = useRef(hits);
  const comboRef = useRef(combo);
  const popIdRef = useRef(1);
  const endTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    targetsRef.current = targets;
  }, [targets]);
  useEffect(() => {
    outerAimRef.current = outerAim;
  }, [outerAim]);
  useEffect(() => {
    ammoRef.current = ammo;
  }, [ammo]);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    hitsRef.current = hits;
  }, [hits]);
  useEffect(() => {
    comboRef.current = combo;
  }, [combo]);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const bestRecord: ShootingBestRecord | null =
    isClient && bestVersion >= 0 ? getBestShootingScore() : null;

  const isZoomed = zoomKeyHeld || zoomMouseHeld || zoomToggle;

  // Main 60fps loop: non-overlapping target motion + lerped rifle aim + breathing sway + hover check + particles
  useEffect(() => {
    if (scene !== "playing") return;

    let last = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const tSec = now / 1000;
      const curSway = {
        x: Math.sin(tSec * 1.75) * 0.55,
        y: Math.cos(tSec * 2.25) * 0.38,
      };
      setSway(curSway);

      // Lerp rifle toward pointer
      setLerpAim((prev) => ({
        x: prev.x + (outerAimRef.current.x - prev.x) * Math.min(1, dt * 15),
        y: prev.y + (outerAimRef.current.y - prev.y) * Math.min(1, dt * 15),
      }));

      // Move targets & enforce strict minimum spacing on each rail
      setTargets((prev) => {
        const nextList = prev.map((item) => {
          if (item.hit) {
            if (now >= item.respawnAt) {
              const railOthers = prev.filter(
                (o) => o.railIndex === item.railIndex && o.id !== item.id && !o.hit
              );
              const safeX = findSafeRespawnX(railOthers, item.dir);
              return {
                ...item,
                hit: false,
                x: safeX,
              };
            }
            return item;
          }

          let nextX = item.x + item.dir * item.speed * dt;
          let nextDir = item.dir;
          if (nextX >= RAIL_RIGHT) {
            nextX = RAIL_RIGHT;
            nextDir = -1;
          } else if (nextX <= RAIL_LEFT) {
            nextX = RAIL_LEFT;
            nextDir = 1;
          }

          return {
            ...item,
            x: nextX,
            dir: nextDir,
          };
        });

        // Resolve same-rail spacing so active targets NEVER overlap
        for (let r = 0; r < 3; r++) {
          const activeIndices = nextList
            .map((tItem, idx) => ({ tItem, idx }))
            .filter(({ tItem }) => tItem.railIndex === r && !tItem.hit)
            .sort((a, b) => a.tItem.x - b.tItem.x);

          for (let i = 0; i < activeIndices.length - 1; i++) {
            const leftObj = nextList[activeIndices[i].idx];
            const rightObj = nextList[activeIndices[i + 1].idx];
            const gap = rightObj.x - leftObj.x;
            if (gap < MIN_RAIL_SPACING) {
              const push = (MIN_RAIL_SPACING - gap) / 2;
              leftObj.x = Math.max(RAIL_LEFT, leftObj.x - push);
              rightObj.x = Math.min(RAIL_RIGHT, rightObj.x + push);
              leftObj.dir = -1;
              rightObj.dir = 1;
            }
          }
        }

        return nextList;
      });

      // Check hover state under crosshair using stageRef rect
      const stageEl = stageRef.current;
      const outerEl = outerRef.current;
      if (stageEl && outerEl) {
        const oRect = outerEl.getBoundingClientRect();
        const sRect = stageEl.getBoundingClientRect();
        const cx =
          oRect.left + ((outerAimRef.current.x + curSway.x) / 100) * oRect.width;
        const cy =
          oRect.top + ((outerAimRef.current.y + curSway.y) / 100) * oRect.height;
        const sx = ((cx - sRect.left) / sRect.width) * 100;
        const sy = ((cy - sRect.top) / sRect.height) * 100;

        const hovering = targetsRef.current.some(
          (item) => !item.hit && checkTargetHit(item, sx, sy).hit
        );
        setIsHoveringTarget(hovering);
      }

      // Advance active particles
      setParticles((prev) =>
        prev.length === 0
          ? prev
          : prev.map((p) => ({
              ...p,
              x: p.x + p.vx * dt,
              y: p.y + p.vy * dt,
              vy: p.vy + 34 * dt, // subtle gravity
              rotation: p.rotation + 220 * dt,
            }))
      );

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [scene]);

  // Shift or Z key zoom listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Shift" || e.key === "z" || e.key === "Z") {
        setZoomKeyHeld(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Shift" || e.key === "z" || e.key === "Z") {
        setZoomKeyHeld(false);
      }
    };
    const onBlur = () => {
      setZoomKeyHeld(false);
      setZoomMouseHeld(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (endTimeoutRef.current) clearTimeout(endTimeoutRef.current);
    };
  }, []);

  const startFreshGame = useCallback(() => {
    if (endTimeoutRef.current) {
      clearTimeout(endTimeoutRef.current);
      endTimeoutRef.current = null;
    }
    playClick();
    setAmmo(MAX_AMMO);
    setScore(0);
    setHits(0);
    setCombo(0);
    ammoRef.current = MAX_AMMO;
    scoreRef.current = 0;
    hitsRef.current = 0;
    comboRef.current = 0;
    setTargets(createInitialTargets());
    setPops([]);
    setParticles([]);
    setImpacts([]);
    setHitMarker({ active: false, isBullseye: false });
    setZoomToggle(false);
    setZoomMouseHeld(false);
    setCopied(false);
    setScene("playing");
  }, []);

  const getStageCoordsFromOuter = (ox: number, oy: number) => {
    const stageEl = stageRef.current;
    const outerEl = outerRef.current;
    if (!stageEl || !outerEl) return { x: 50, y: 50 };
    const oRect = outerEl.getBoundingClientRect();
    const sRect = stageEl.getBoundingClientRect();
    const clientX = oRect.left + (ox / 100) * oRect.width;
    const clientY = oRect.top + (oy / 100) * oRect.height;
    return {
      x: Math.max(0, Math.min(100, ((clientX - sRect.left) / sRect.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - sRect.top) / sRect.height) * 100)),
    };
  };

  const getOuterCoords = (clientX: number, clientY: number) => {
    const outerEl = outerRef.current;
    if (!outerEl) return { x: 50, y: 50 };
    const rect = outerEl.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)),
    };
  };

  const spawnParticles = (
    x: number,
    y: number,
    kind: Particle["kind"],
    colors: string[],
    count: number
  ) => {
    const batch: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 8 + Math.random() * 14;
      batch.push({
        id: popIdRef.current++,
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 10,
        color: colors[i % colors.length],
        size: kind === "feather" ? 7 : 5,
        rotation: Math.random() * 360,
        kind,
      });
    }
    const ids = new Set(batch.map((b) => b.id));
    setParticles((prev) => [...prev, ...batch]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 650);
  };

  const triggerScreenShake = () => {
    setShakeOffset({
      x: (Math.random() - 0.5) * 1.4,
      y: (Math.random() - 0.5) * 1.4,
    });
    setTimeout(() => {
      setShakeOffset({
        x: (Math.random() - 0.5) * 0.7,
        y: (Math.random() - 0.5) * 0.7,
      });
    }, 55);
    setTimeout(() => setShakeOffset({ x: 0, y: 0 }), 120);
  };

  const fireShotAt = (outerX: number, outerY: number) => {
    if (scene !== "playing" || ammoRef.current <= 0) return;

    const aimWithSwayX = outerX + sway.x;
    const aimWithSwayY = outerY + sway.y;
    const { x: shotX, y: shotY } = getStageCoordsFromOuter(
      aimWithSwayX,
      aimWithSwayY
    );

    playRifleShot();
    setMuzzleFlash(true);
    setSmokePuff(true);
    setRecoil(true);
    triggerScreenShake();
    setTimeout(() => setMuzzleFlash(false), 100);
    setTimeout(() => setRecoil(false), 150);
    setTimeout(() => setSmokePuff(false), 450);

    const nextAmmo = ammoRef.current - 1;
    ammoRef.current = nextAmmo;
    setAmmo(nextAmmo);

    const now = performance.now();
    let hitTarget: TargetItem | null = null;
    let basePoints = 0;
    let isBullseyeCenter = false;

    for (const target of targetsRef.current) {
      if (target.hit) continue;
      const check = checkTargetHit(target, shotX, shotY);
      if (check.hit) {
        hitTarget = target;
        isBullseyeCenter = check.isCenter;
        if (target.kind === "duck") basePoints = 10;
        else if (target.kind === "can") basePoints = 15;
        else basePoints = isBullseyeCenter ? 35 : 20;
        break;
      }
    }

    const markId = popIdRef.current++;
    setImpacts((prev) => [
      ...prev.slice(-9),
      { id: markId, x: shotX, y: shotY, isHit: Boolean(hitTarget) },
    ]);

    if (hitTarget) {
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      // Combo bonus starting at 3x streak (+5 per streak step beyond 2)
      const comboBonus = nextCombo >= 3 ? (nextCombo - 2) * 5 : 0;
      const totalAward = basePoints + comboBonus;

      const newScore = scoreRef.current + totalAward;
      const newHits = hitsRef.current + 1;
      scoreRef.current = newScore;
      hitsRef.current = newHits;
      setScore(newScore);
      setHits(newHits);

      if (hitTarget.kind === "duck") {
        playDuckQuack();
        spawnParticles(shotX, shotY, "feather", ["#FACC15", "#FEF08A", "#FF7A18"], 7);
      } else if (hitTarget.kind === "can") {
        playCanClang();
        spawnParticles(shotX, shotY, "spark", ["#E2E8F0", "#FF7A18", "#94A3B8"], 8);
      } else {
        playBullseyeHit(isBullseyeCenter);
        spawnParticles(
          shotX,
          shotY,
          "ring",
          isBullseyeCenter
            ? ["#FACC15", "#EF4444", "#FFFFFF"]
            : ["#EF4444", "#FFFFFF"],
          7
        );
      }

      if (nextCombo >= 2) {
        playComboChime(nextCombo);
      }

      setHitMarker({ active: true, isBullseye: isBullseyeCenter });
      setTimeout(
        () => setHitMarker({ active: false, isBullseye: false }),
        260
      );

      const hitId = hitTarget.id;
      setTargets((prev) =>
        prev.map((item) =>
          item.id === hitId
            ? {
                ...item,
                hit: true,
                hitAt: now,
                respawnAt: now + 1150,
              }
            : item
        )
      );

      const popId = popIdRef.current++;
      setPops((prev) => [
        ...prev,
        {
          id: popId,
          x: shotX,
          y: shotY - 4,
          text: isBullseyeCenter
            ? `+${totalAward} ${t.games.shooting.bullseyeTag}`
            : `+${totalAward}`,
          isSpecial: isBullseyeCenter || nextCombo >= 3,
        },
      ]);
      setTimeout(() => {
        setPops((prev) => prev.filter((p) => p.id !== popId));
      }, 950);
    } else {
      comboRef.current = 0;
      setCombo(0);
      playWoodMiss();
      spawnParticles(shotX, shotY, "dust", ["#D6B89C", "#A88463", "#F5E6D3"], 5);
    }

    if (nextAmmo <= 0) {
      const finalScore = scoreRef.current;
      const finalHits = hitsRef.current;
      const acc = Math.round((finalHits / MAX_AMMO) * 100);
      saveBestShootingScore({
        score: finalScore,
        hits: finalHits,
        accuracy: acc,
        updatedAt: Date.now(),
      });
      setBestVersion((v) => v + 1);

      endTimeoutRef.current = setTimeout(() => {
        if (finalHits >= 8) playWin();
        setZoomToggle(false);
        setZoomMouseHeld(false);
        setScene("ended");
      }, 850);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scene !== "playing") return;
    setOuterAim(getOuterCoords(e.clientX, e.clientY));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scene !== "playing") return;

    if (e.button === 2) {
      e.preventDefault();
      setZoomMouseHeld(true);
      return;
    }

    if (e.button !== 0 && e.pointerType === "mouse") return;

    const nextOuter = getOuterCoords(e.clientX, e.clientY);
    setOuterAim(nextOuter);
    setLerpAim(nextOuter);
    fireShotAt(nextOuter.x, nextOuter.y);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button === 2) {
      setZoomMouseHeld(false);
    }
  };

  const accuracyPct = Math.round((hits / MAX_AMMO) * 100);

  const getVendorEndMessage = () => {
    if (hits >= 8) return t.games.shooting.endReactionHigh;
    if (hits >= 4) return t.games.shooting.endReactionMid;
    return t.games.shooting.endReactionLow;
  };

  const handleShare = async () => {
    playClick();
    const text = t.games.shooting.shareTemplate(
      score,
      hits,
      String(accuracyPct)
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Smooth zoom pan around outerAim
  const zoomScale = isZoomed ? 1.65 : 1;
  const panX = isZoomed
    ? Math.max(-19.4, Math.min(19.4, (50 - outerAim.x) * 0.388))
    : 0;
  const panY = isZoomed
    ? Math.max(-19.4, Math.min(19.4, (50 - outerAim.y) * 0.388))
    : 0;

  // Lerped rifle rotation & shoulder-anchored parallax
  const rifleAngle = ((lerpAim.x - 50) / 50) * 29;
  const rifleShiftX = ((lerpAim.x - 50) / 50) * 14; // % parallax
  const rifleShiftY = ((lerpAim.y - 50) / 50) * 9 + (recoil ? 14 : 0);
  const recoilPitch = recoil ? -5 : 0;

  return (
    <div className="flex flex-1 flex-col pb-12">
      <GameIntroBar
        title={t.games.shooting.title}
        intro={t.games.shooting.intro}
        rules={t.games.shooting.rules}
        rightSlot={
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-xs font-semibold text-[#18181B] shadow-xs">
            <Trophy className="h-4 w-4 text-[#FF7A18]" />
            <span>{t.games.shooting.bestLabel}:</span>
            <span className="font-bold text-[#EA6A0B] tabular-nums">
              {bestRecord
                ? `${bestRecord.score} (${bestRecord.hits}/10)`
                : "—"}
            </span>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-4xl px-4 sm:px-6">
        {/* Live HUD Bar */}
        {scene === "playing" && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#ECE7DF] bg-white px-4 py-2.5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                {t.games.shooting.ammoLabel}:
              </span>
              <div className="flex items-center gap-1" aria-label={`${ammo} / ${MAX_AMMO}`}>
                {Array.from({ length: MAX_AMMO }).map((_, idx) => {
                  const active = idx < ammo;
                  return (
                    <span
                      key={idx}
                      className={`inline-block h-4 w-1.5 rounded-xs transition-all ${
                        active
                          ? "bg-[#FF7A18] shadow-[0_0_0_1px_rgba(234,106,11,0.3)]"
                          : "bg-[#ECE7DF] opacity-35"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm font-bold tabular-nums sm:gap-4">
              {combo >= 2 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF3E8] px-2.5 py-0.5 text-xs font-extrabold text-[#EA6A0B] border border-[#FF7A18]/30 animate-pulse">
                  <Flame className="h-3.5 w-3.5 text-[#FF7A18]" />
                  {combo}x {t.games.shooting.comboLabel}
                </span>
              )}
              <div>
                <span className="text-xs font-semibold text-[#71717A] mr-1">
                  {t.games.shooting.hitsLabel}:
                </span>
                <span className="text-[#18181B]">{hits}/10</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-[#71717A] mr-1">
                  {t.games.shooting.scoreLabel}:
                </span>
                <span className="text-[#EA6A0B] font-[family-name:var(--font-fredoka)] text-lg">
                  {score}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 16:9 Game Frame */}
        <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-[#ECE7DF] bg-[#27272A] shadow-md select-none">
          {/* INTRO SCENE: Vendor Dialog */}
          {scene === "intro" && (
            <div className="relative h-full w-full">
              <FallbackImage
                src="/images/tir-vendor.jpg"
                alt={t.games.shooting.title}
                className="h-full w-full object-cover"
                fallback={
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FF7A18] to-[#EA6A0B] text-white text-5xl">
                    🎪
                  </div>
                }
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

              <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-3 sm:inset-x-6 sm:bottom-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-lg rounded-2xl border-2 border-[#ECE7DF] bg-white/95 px-4 py-3 text-sm font-semibold leading-snug text-[#18181B] shadow-lg backdrop-blur-xs sm:px-5 sm:py-3.5 sm:text-base">
                  “{t.games.shooting.vendorIntro}”
                </div>

                <button
                  type="button"
                  onClick={startFreshGame}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:bg-[#EA6A0B] active:scale-95 cursor-pointer sm:text-base"
                >
                  <Crosshair className="h-5 w-5" />
                  <span>{t.games.shooting.takeRifle}</span>
                </button>
              </div>
            </div>
          )}

          {/* ACTIVE SHOOTING BOOTH */}
          {scene === "playing" && (
            <div
              ref={outerRef}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onContextMenu={(e) => e.preventDefault()}
              className="relative h-full w-full overflow-hidden touch-none cursor-none"
            >
              {/* Scaled / Panned + Micro-Shake Booth Stage */}
              <div
                ref={stageRef}
                style={{
                  transform: `translate(${shakeOffset.x}%, ${shakeOffset.y}%) scale(${zoomScale}) translate(${panX}%, ${panY}%)`,
                  transformOrigin: "center center",
                }}
                className="absolute inset-0 h-full w-full transition-transform duration-100 ease-out"
              >
                <FallbackImage
                  src="/images/tir-booth.jpg"
                  alt={t.games.shooting.title}
                  className="h-full w-full object-cover pointer-events-none"
                  fallback={<div className="h-full w-full bg-[#6B3F22]" />}
                />

                {/* Bullet Impact Marks */}
                {impacts.map((m) => (
                  <span
                    key={m.id}
                    style={{ left: `${m.x}%`, top: `${m.y}%` }}
                    className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                      m.isHit
                        ? "h-2 w-2 bg-[#FF7A18] ring-2 ring-white/80 opacity-80"
                        : "h-1.5 w-1.5 bg-[#18181B]/80 ring-1 ring-amber-200/50"
                    }`}
                  />
                ))}

                {/* Moving Targets on the 3 Horizontal Metal Rails */}
                {targets.map((item) => {
                  const sizeClass =
                    item.kind === "duck"
                      ? "w-[8.2%] aspect-[68/60]"
                      : item.kind === "bullseye"
                      ? "w-[7.8%] aspect-[68/72]"
                      : "w-[5.8%] aspect-[52/68]";

                  // Realistic physical fall / flip backward / spin-tumble when hit
                  const hitTransform = item.hit
                    ? item.kind === "can"
                      ? "translate(-50%, 35%) rotate(195deg) scale(0.82)"
                      : item.kind === "duck"
                      ? "translate(-50%, -45%) rotateX(78deg) rotate(-14deg) scale(0.88)"
                      : "translate(-50%, -55%) rotateX(76deg) scale(0.88)"
                    : "translate(-50%, -100%)";

                  return (
                    <div
                      key={item.id}
                      style={{
                        left: `${item.x}%`,
                        top: `${item.railY}%`,
                        transform: hitTransform,
                        opacity: item.hit ? 0.35 : 1,
                      }}
                      className={`pointer-events-none absolute origin-bottom ${sizeClass} ${
                        item.hit ? "transition-all duration-500 ease-in" : ""
                      }`}
                    >
                      {item.kind === "duck" && (
                        <DuckSprite flipped={item.dir === -1} />
                      )}
                      {item.kind === "bullseye" && <BullseyeSprite />}
                      {item.kind === "can" && <TinCanSprite />}
                    </div>
                  );
                })}

                {/* Particle Bursts */}
                {particles.map((p) => (
                  <span
                    key={p.id}
                    style={{
                      left: `${p.x}%`,
                      top: `${p.y}%`,
                      width: `${p.size}px`,
                      height: `${p.kind === "feather" ? p.size * 0.55 : p.size}px`,
                      backgroundColor: p.color,
                      transform: `translate(-50%, -50%) rotate(${p.rotation}deg)`,
                    }}
                    className={`pointer-events-none absolute ${
                      p.kind === "feather" ? "rounded-full" : "rounded-xs"
                    } opacity-90 shadow-xs`}
                  />
                ))}

                {/* Floating Score Pops */}
                {pops.map((p) => (
                  <div
                    key={p.id}
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    className={`pointer-events-none absolute -translate-x-1/2 -translate-y-full font-[family-name:var(--font-fredoka)] text-sm font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] sm:text-lg ${
                      p.isSpecial ? "text-[#FACC15]" : "text-white"
                    }`}
                  >
                    {p.text}
                  </div>
                ))}
              </div>

              {/* ADS Zoom Edge Vignette */}
              {isZoomed && (
                <div
                  className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
                  style={{
                    background:
                      "radial-gradient(circle at center, transparent 42%, rgba(0,0,0,0.52) 100%)",
                  }}
                />
              )}

              {/* Custom Precision Crosshair + Hit-Marker "X" */}
              <div
                style={{
                  left: `${outerAim.x + sway.x}%`,
                  top: `${outerAim.y + sway.y}%`,
                }}
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  className={`relative flex items-center justify-center rounded-full border-2 transition-all duration-150 ${
                    isZoomed ? "h-14 w-14" : "h-10 w-10"
                  } ${
                    isHoveringTarget
                      ? "border-rose-500 bg-rose-500/10 shadow-[0_0_8px_rgba(244,63,94,0.65)]"
                      : isZoomed
                      ? "border-[#FF7A18] bg-[#FF7A18]/5 shadow-[0_0_0_2px_rgba(0,0,0,0.4)]"
                      : "border-white/90 shadow-[0_0_0_2px_rgba(0,0,0,0.4)]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ring-1 ring-white ${
                      isHoveringTarget ? "bg-rose-500" : "bg-[#FF7A18]"
                    }`}
                  />
                  {/* Iron sight ticks */}
                  <span className="absolute -top-1 h-2.5 w-0.5 bg-white/95" />
                  <span className="absolute -bottom-1 h-2.5 w-0.5 bg-white/95" />
                  <span className="absolute -left-1 h-0.5 w-2.5 bg-white/95" />
                  <span className="absolute -right-1 h-0.5 w-2.5 bg-white/95" />

                  {/* Hit-marker "X" Flash */}
                  {hitMarker.active && (
                    <svg
                      viewBox="0 0 36 36"
                      className={`absolute inset-0 h-full w-full ${
                        hitMarker.isBullseye ? "scale-125 animate-pulse" : ""
                      }`}
                    >
                      <line
                        x1="6"
                        y1="6"
                        x2="13"
                        y2="13"
                        stroke={hitMarker.isBullseye ? "#FACC15" : "#FFFFFF"}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      <line
                        x1="30"
                        y1="6"
                        x2="23"
                        y2="13"
                        stroke={hitMarker.isBullseye ? "#FACC15" : "#FFFFFF"}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      <line
                        x1="6"
                        y1="30"
                        x2="13"
                        y2="23"
                        stroke={hitMarker.isBullseye ? "#FACC15" : "#FFFFFF"}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                      <line
                        x1="30"
                        y1="30"
                        x2="23"
                        y2="23"
                        stroke={hitMarker.isBullseye ? "#FACC15" : "#FFFFFF"}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </div>
              </div>

              {/* Detailed Layered First-Person Wooden Air Rifle & Shooter Hands */}
              <div
                style={{
                  left: `calc(50% + ${rifleShiftX}%)`,
                  transform: `translate(-50%, ${rifleShiftY}px) rotate(${
                    rifleAngle + recoilPitch
                  }deg)`,
                }}
                className="pointer-events-none absolute -bottom-3 z-20 w-[34%] max-w-[235px] origin-bottom transition-[transform] duration-75"
              >
                {/* Rising Smoke Puff */}
                {smokePuff && (
                  <div className="mx-auto -mb-5 h-9 w-9 rounded-full bg-white/45 blur-md animate-ping" />
                )}
                {/* Bright Muzzle Flash */}
                {muzzleFlash && (
                  <div className="mx-auto -mb-4 flex items-center justify-center">
                    <div className="h-8 w-8 rounded-full bg-[#FEF08A] opacity-95 blur-[1px] ring-4 ring-[#FF7A18]/80" />
                  </div>
                )}

                <svg
                  viewBox="0 0 180 180"
                  className="h-auto w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="barrelSteel" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#1E293B" />
                      <stop offset="40%" stopColor="#64748B" />
                      <stop offset="70%" stopColor="#334155" />
                      <stop offset="100%" stopColor="#0F172A" />
                    </linearGradient>
                    <linearGradient id="walnutWood" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#5C3014" />
                      <stop offset="35%" stopColor="#9A5B2F" />
                      <stop offset="70%" stopColor="#7C411D" />
                      <stop offset="100%" stopColor="#43200B" />
                    </linearGradient>
                    <linearGradient id="handSkin" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#F3C6A5" />
                      <stop offset="100%" stopColor="#D4956A" />
                    </linearGradient>
                  </defs>

                  {/* Front sight post */}
                  <rect x="88" y="4" width="4" height="8" rx="1" fill="#FF7A18" stroke="#18181B" strokeWidth="1" />
                  {/* Rifled barrel */}
                  <rect x="84" y="10" width="12" height="78" rx="4" fill="url(#barrelSteel)" stroke="#0F172A" strokeWidth="2" />
                  {/* Barrel highlight */}
                  <rect x="87" y="12" width="2.5" height="74" fill="#CBD5E1" opacity="0.45" />

                  {/* Wooden forend */}
                  <path
                    d="M78 62 L102 62 L106 116 L74 116 Z"
                    fill="url(#walnutWood)"
                    stroke="#2E1505"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />

                  {/* Left support hand cradling forend */}
                  <ellipse cx="75" cy="90" rx="13" ry="16" fill="url(#handSkin)" stroke="#7C4A2D" strokeWidth="2" />
                  <path d="M68 83 Q78 81 84 85" stroke="#9A5B2F" strokeWidth="2" fill="none" />
                  <path d="M67 90 Q78 89 84 92" stroke="#9A5B2F" strokeWidth="2" fill="none" />
                  <path d="M68 97 Q78 96 84 99" stroke="#9A5B2F" strokeWidth="2" fill="none" />

                  {/* Steel receiver & rear iron sight */}
                  <rect x="79" y="84" width="22" height="24" rx="4" fill="url(#barrelSteel)" stroke="#0F172A" strokeWidth="2" />
                  <rect x="80" y="80" width="20" height="6" rx="1.5" fill="#1E293B" />
                  <rect x="88" y="80" width="4" height="4" fill="#FFFDF9" />

                  {/* Contoured walnut stock */}
                  <path
                    d="M76 106 L104 106 L116 178 L64 178 Z"
                    fill="url(#walnutWood)"
                    stroke="#2E1505"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  {/* Wood grain stripes */}
                  <path d="M84 114 Q82 144 76 172" stroke="#B77543" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
                  <path d="M97 114 Q100 144 105 172" stroke="#43200B" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />

                  {/* Brass trigger guard */}
                  <ellipse cx="90" cy="126" rx="8" ry="10" fill="none" stroke="#D97706" strokeWidth="3" />

                  {/* Right trigger hand */}
                  <ellipse cx="105" cy="134" rx="14" ry="17" fill="url(#handSkin)" stroke="#7C4A2D" strokeWidth="2" />
                  <path d="M93 128 Q103 125 110 130" stroke="#9A5B2F" strokeWidth="2" fill="none" />
                  <path d="M94 136 Q104 133 111 138" stroke="#9A5B2F" strokeWidth="2" fill="none" />
                </svg>
              </div>

              {/* Mobile / Quick ZOOM Toggle Button */}
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  playClick();
                  setZoomToggle((z) => !z);
                }}
                className={`absolute right-3 bottom-3 z-30 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-md transition-colors cursor-pointer ${
                  isZoomed
                    ? "bg-[#FF7A18] text-white"
                    : "bg-white/95 text-[#18181B] hover:bg-white"
                }`}
              >
                {isZoomed ? (
                  <ZoomOut className="h-4 w-4" />
                ) : (
                  <ZoomIn className="h-4 w-4" />
                )}
                <span>{t.games.shooting.zoomBtn}</span>
              </button>
            </div>
          )}

          {/* ENDING / DECLINED SCENE: Vendor Reaction */}
          {(scene === "ended" || scene === "declined") && (
            <div className="relative h-full w-full">
              <FallbackImage
                src="/images/tir-vendor.jpg"
                alt={t.games.shooting.title}
                className="h-full w-full object-cover"
                fallback={
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FF7A18] to-[#EA6A0B] text-white text-5xl">
                    🎪
                  </div>
                }
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

              {/* Score Summary Pill */}
              <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 sm:top-5 sm:left-5 sm:right-5">
                <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white/95 px-4 py-2 text-xs font-bold text-[#18181B] shadow-md sm:text-sm">
                  <span>
                    {t.games.shooting.finalScoreLabel}:{" "}
                    <strong className="text-[#EA6A0B] tabular-nums">{score}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    {t.games.shooting.hitsLabel}:{" "}
                    <strong className="tabular-nums">{hits}/10</strong>
                  </span>
                  <span>•</span>
                  <span>
                    {t.games.shooting.accuracyLabel}:{" "}
                    <strong className="tabular-nums">{accuracyPct}%</strong>
                  </span>
                </div>
              </div>

              <div className="absolute inset-x-3 bottom-3 flex flex-col gap-3 sm:inset-x-6 sm:bottom-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-lg rounded-2xl border-2 border-[#ECE7DF] bg-white/95 px-4 py-3 text-sm font-semibold leading-snug text-[#18181B] shadow-lg sm:px-5 sm:py-3.5 sm:text-base">
                  “
                  {scene === "ended"
                    ? getVendorEndMessage()
                    : t.games.shooting.declineReply}
                  ”
                </div>

                {scene === "ended" ? (
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={startFreshGame}
                      className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-[#FF7A18] px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-[#EA6A0B] cursor-pointer sm:text-base"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>{t.games.shooting.yesBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setScene("declined");
                      }}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-[#ECE7DF] bg-white px-6 py-3 text-sm font-bold text-[#18181B] shadow-lg transition-colors hover:bg-[#FAF8F5] cursor-pointer sm:text-base"
                    >
                      {t.games.shooting.noBtn}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-[#ECE7DF] bg-white px-4 py-3 text-sm font-bold text-[#18181B] shadow-lg transition-colors hover:bg-[#FFF3E8] cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          <span>{t.copied}</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-4 w-4" />
                          <span>{t.share}</span>
                        </>
                      )}
                    </button>

                    <Link
                      href="/"
                      onClick={() => playClick()}
                      className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-[#FF7A18] px-5 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-[#EA6A0B]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>{t.backHome.replace("← ", "")}</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {scene === "playing" && (
          <p className="mt-2.5 text-center text-xs text-[#71717A]">
            {t.games.shooting.zoomHint}
          </p>
        )}
      </section>
    </div>
  );
}
