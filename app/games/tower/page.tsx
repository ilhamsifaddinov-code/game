"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Building2,
  Check,
  Flame,
  Heart,
  RotateCcw,
  Share2,
  Trophy,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { GameIntroBar } from "@/components/GameIntroBar";
import {
  playClick,
  playTowerLand,
  playTowerMiss,
  playTowerRelease,
  playWin,
} from "@/lib/sound";
import {
  getBestTowerScore,
  saveBestTowerScore,
  type TowerBestRecord,
} from "@/lib/storage";

type TowerPhase = "idle" | "playing" | "gameover";

interface StackedFloor {
  localOffsetX: number; // offset from base center (180)
  y: number; // world Y (upward is negative from baseY)
  hueVariant: number;
}

interface FallingBlock {
  x: number;
  y: number;
  vy: number;
  vx: number;
  rot: number;
  vRot: number;
  missed: boolean;
  hueVariant: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface UmbrellaGlider {
  x: number;
  y: number;
  vx: number;
  vy: number;
  swayPhase: number;
}

interface FloatingBanner {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const LOGICAL_W = 360;
const LOGICAL_H = 480;
const BLOCK_W = 110;
const BLOCK_H = 44;
const BASE_W = 148;
const BASE_H = 38;
const GROUND_Y = 432;
const PIVOT_X = LOGICAL_W / 2;
const ROPE_LEN = 104;
const PERFECT_TOLERANCE = 9;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function mixColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(lerp(c1[0], c2[0], k));
  const g = Math.round(lerp(c1[1], c2[1], k));
  const b = Math.round(lerp(c1[2], c2[2], k));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function TowerGamePage() {
  const { t } = useApp();

  const [phase, setPhase] = useState<TowerPhase>("idle");
  const [floorsCount, setFloorsCount] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestVersion, setBestVersion] = useState(0);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<TowerPhase>("idle");

  // Mutable simulation state inside ref for smooth 60fps canvas rendering
  const simRef = useRef({
    stack: [] as StackedFloor[],
    falling: null as FallingBlock | null,
    tumbleBlocks: [] as FallingBlock[],
    particles: [] as SparkParticle[],
    gliders: [] as UmbrellaGlider[],
    banners: [] as FloatingBanner[],
    swingTime: 0,
    craneAngle: 0,
    nextHue: 0,
    cameraY: 0,
    targetCameraY: 0,
    cameraPop: 0,
    wobbleAmp: 0,
    floors: 0,
    score: 0,
    combo: 0,
    lives: 3,
    perfectText: "ANIQ!",
    missText: "Tushib ketdi!",
  });

  useEffect(() => {
    simRef.current.perfectText = t.games.tower.perfectText;
    simRef.current.missText = t.games.tower.missText;
  }, [t.games.tower.perfectText, t.games.tower.missText]);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const bestRecord: TowerBestRecord | null =
    isClient && bestVersion >= 0 ? getBestTowerScore() : null;

  const resetSim = useCallback(() => {
    simRef.current = {
      ...simRef.current,
      stack: [],
      falling: null,
      tumbleBlocks: [],
      particles: [],
      gliders: [],
      banners: [],
      swingTime: 0,
      craneAngle: 0,
      nextHue: 0,
      cameraY: 0,
      targetCameraY: 0,
      cameraPop: 0,
      wobbleAmp: 0,
      floors: 0,
      score: 0,
      combo: 0,
      lives: 3,
    };
    setFloorsCount(0);
    setScore(0);
    setCombo(0);
    setLives(3);
    setIsNewRecord(false);
    setCopied(false);
  }, []);

  const startGame = useCallback(() => {
    playClick();
    resetSim();
    phaseRef.current = "playing";
    setPhase("playing");
  }, [resetSim]);

  const dropCurrentFloor = useCallback(() => {
    if (phaseRef.current === "idle") {
      startGame();
      return;
    }
    if (phaseRef.current !== "playing") return;
    const sim = simRef.current;
    if (sim.falling) return;

    playTowerRelease();
    const pivotWorldY = -sim.cameraY - 12;
    const hookX = PIVOT_X + Math.sin(sim.craneAngle) * ROPE_LEN;
    const hookY = pivotWorldY + Math.cos(sim.craneAngle) * ROPE_LEN;

    sim.falling = {
      x: hookX,
      y: hookY + BLOCK_H / 2,
      vy: 90,
      vx: 0,
      rot: sim.craneAngle * 0.25,
      vRot: 0,
      missed: false,
      hueVariant: sim.nextHue,
    };
    sim.nextHue = (sim.nextHue + 1) % 3;
  }, [startGame]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      e.preventDefault();
      if (phaseRef.current === "gameover") {
        startGame();
      } else {
        dropCurrentFloor();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dropCurrentFloor, startGame]);

  // Main 60fps Canvas loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const drawBlock = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      w: number,
      h: number,
      rot: number,
      hueVariant: number,
      isFoundation = false
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      if (isFoundation) {
        // Solid stone & mandarin base foundation
        ctx.fillStyle = "#3F3F46";
        ctx.strokeStyle = "#18181B";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, [6, 6, 2, 2]);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FF7A18";
        ctx.fillRect(-w / 2 + 4, -h / 2 + 3, w - 8, 6);

        // Entrance arch
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.roundRect(-14, -2, 28, h / 2 + 2, [10, 10, 0, 0]);
        ctx.fill();
        ctx.restore();
        return;
      }

      const bodyColors = ["#FFF3E8", "#FDE6CE", "#FFF8F1"];
      const trimColors = ["#FF7A18", "#EA6A0B", "#FB923C"];
      const bodyFill = bodyColors[hueVariant % bodyColors.length];
      const trimFill = trimColors[hueVariant % trimColors.length];

      // Main apartment block
      ctx.fillStyle = bodyFill;
      ctx.strokeStyle = "#7C2D12";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 4);
      ctx.fill();
      ctx.stroke();

      // Roof cornice trim
      ctx.fillStyle = trimFill;
      ctx.fillRect(-w / 2 + 1, -h / 2 + 1, w - 2, 7);

      // Warm glowing windows (3 across)
      const winW = 18;
      const winH = 16;
      const winY = -3;
      for (const wx of [-32, 0, 32]) {
        ctx.fillStyle = "#FEF08A";
        ctx.strokeStyle = "#9A3412";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(wx - winW / 2, winY - winH / 2 + 4, winW, winH, 2.5);
        ctx.fill();
        ctx.stroke();

        // Window pane cross
        ctx.beginPath();
        ctx.moveTo(wx, winY - winH / 2 + 4);
        ctx.lineTo(wx, winY + winH / 2 + 4);
        ctx.stroke();
      }

      // Subtle balcony railing at bottom
      ctx.fillStyle = "#7C2D12";
      ctx.fillRect(-w / 2 + 8, h / 2 - 5, w - 16, 2.5);

      ctx.restore();
    };

    const drawBackground = (
      ctx: CanvasRenderingContext2D,
      camY: number,
      timeSec: number
    ) => {
      // Progress from 0 (ground) -> 1 (high sky) -> 2 (sunset) -> 3 (twilight stars)
      const alt = Math.max(0, camY / 380);

      let topCol: string;
      let botCol: string;

      if (alt < 1) {
        topCol = mixColor([186, 230, 253], [125, 211, 252], alt);
        botCol = mixColor([250, 248, 245], [224, 242, 254], alt);
      } else if (alt < 2) {
        const k = alt - 1;
        topCol = mixColor([125, 211, 252], [251, 146, 60], k);
        botCol = mixColor([224, 242, 254], [254, 215, 170], k);
      } else {
        const k = Math.min(1, alt - 2);
        topCol = mixColor([251, 146, 60], [30, 27, 75], k);
        botCol = mixColor([254, 215, 170], [67, 56, 202], k);
      }

      const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
      grad.addColorStop(0, topCol);
      grad.addColorStop(1, botCol);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Twilight stars when high up
      if (alt > 1.8) {
        const starAlpha = Math.min(0.95, (alt - 1.8) * 1.1);
        ctx.fillStyle = `rgba(255, 255, 255, ${starAlpha})`;
        for (let i = 0; i < 24; i++) {
          const sx = ((i * 73 + 29) % (LOGICAL_W - 20)) + 10;
          const sy = ((i * 137 + 19) % 300) + 12;
          const twinkle = 1 + Math.sin(timeSec * 3 + i) * 0.45;
          ctx.beginPath();
          ctx.arc(sx, sy, twinkle * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Drifting fluffy clouds
      const cloudAlpha = Math.max(0.15, 0.85 - Math.max(0, alt - 1.8) * 0.6);
      ctx.fillStyle = `rgba(255, 255, 255, ${cloudAlpha})`;
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 115 + timeSec * (8 + i * 2)) % (LOGICAL_W + 90)) - 45;
        const cy = ((80 + i * 95 + camY * 0.25) % (LOGICAL_H + 60)) - 30;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.arc(cx + 16, cy - 5, 22, 0, Math.PI * 2);
        ctx.arc(cx + 34, cy + 2, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant city silhouette near ground
      const cityOffset = camY * 0.55;
      if (cityOffset < 260) {
        const baseScreenY = GROUND_Y + BASE_H / 2 + cityOffset;
        ctx.fillStyle = "#E4DDD2";
        const bWidths = [34, 48, 28, 52, 36, 44, 38, 46, 34];
        const bHeights = [72, 110, 58, 128, 84, 96, 66, 108, 76];
        let bx = 0;
        for (let i = 0; i < bWidths.length; i++) {
          ctx.fillRect(
            bx,
            baseScreenY - bHeights[i],
            bWidths[i] - 2,
            bHeights[i] + 100
          );
          bx += bWidths[i];
        }

        // Ground lawn strip
        ctx.fillStyle = "#D6CEBF";
        ctx.fillRect(0, baseScreenY - 4, LOGICAL_W, 120);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const sim = simRef.current;

      // Update camera smoothly
      sim.cameraY = lerp(sim.cameraY, sim.targetCameraY, Math.min(1, dt * 6));
      sim.cameraPop = lerp(sim.cameraPop, 0, Math.min(1, dt * 12));

      // Swing crane pendulum
      const speedRamp = Math.min(1.6, Math.floor(sim.floors / 5) * 0.24);
      const swingSpeed = 2.05 + speedRamp;
      const maxAngle = 0.52;
      sim.swingTime += dt;
      sim.craneAngle = Math.sin(sim.swingTime * swingSpeed) * maxAngle;

      // Compute gentle tower sway offset
      const swayOffset =
        sim.wobbleAmp > 0.05
          ? Math.sin(sim.swingTime * 2.1) * sim.wobbleAmp
          : 0;

      // Update falling active block
      if (sim.falling && phaseRef.current === "playing") {
        const f = sim.falling;
        f.vy += 1750 * dt;
        f.y += f.vy * dt;
        f.rot = lerp(f.rot, 0, Math.min(1, dt * 10));

        // Determine target landing surface
        const topFloor = sim.stack[sim.stack.length - 1];
        const targetSurfaceY = topFloor
          ? topFloor.y - BLOCK_H
          : GROUND_Y - BASE_H / 2 - BLOCK_H / 2;
        const targetCenterX = topFloor
          ? PIVOT_X + topFloor.localOffsetX + swayOffset
          : PIVOT_X;
        const landingTolerance = topFloor ? BLOCK_W * 0.58 : BASE_W * 0.52;

        if (f.y >= targetSurfaceY) {
          const dx = f.x - targetCenterX;

          if (Math.abs(dx) <= landingTolerance) {
            // Landed!
            const isFirst = !topFloor;
            const isPerfect = !isFirst && Math.abs(dx) <= PERFECT_TOLERANCE;
            const snappedX = isPerfect ? targetCenterX : f.x;
            const newLocalOffset = snappedX - PIVOT_X - swayOffset;

            sim.stack.push({
              localOffsetX: newLocalOffset,
              y: targetSurfaceY,
              hueVariant: f.hueVariant,
            });

            sim.floors += 1;
            setFloorsCount(sim.floors);

            if (isPerfect) {
              sim.combo += 1;
              sim.score += 100 + sim.combo * 50;
              sim.cameraPop = 6;
              playTowerLand(true, sim.combo);

              // Golden sparkle burst
              for (let i = 0; i < 14; i++) {
                const a = (Math.PI * 2 * i) / 14;
                const spd = 45 + Math.random() * 85;
                sim.particles.push({
                  x: snappedX,
                  y: targetSurfaceY + BLOCK_H / 2,
                  vx: Math.cos(a) * spd,
                  vy: Math.sin(a) * spd - 35,
                  life: 0.65,
                  maxLife: 0.65,
                  color: i % 2 === 0 ? "#FACC15" : "#FF7A18",
                  size: 3.5,
                });
              }

              sim.banners.push({
                x: snappedX,
                y: targetSurfaceY - 12,
                text: `${sim.perfectText} x${sim.combo}`,
                color: "#EA6A0B",
                life: 0.9,
              });

              // Occasional decorative red-umbrella villager on streak!
              if (sim.combo >= 2 && sim.combo % 2 === 0) {
                sim.gliders.push({
                  x: snappedX < PIVOT_X ? LOGICAL_W - 44 : 44,
                  y: -sim.cameraY + 20,
                  vx: snappedX < PIVOT_X ? -18 : 18,
                  vy: 42,
                  swayPhase: Math.random() * Math.PI * 2,
                });
              }
            } else {
              sim.combo = 0;
              const pts = isFirst
                ? 100
                : Math.max(30, 100 - Math.round(Math.abs(dx) * 1.1));
              sim.score += pts;
              playTowerLand(false, 0);

              if (!isFirst) {
                sim.wobbleAmp = Math.min(
                  26,
                  sim.wobbleAmp + Math.abs(dx) * 0.14 + (sim.floors % 5 === 0 ? 1.5 : 0)
                );
              }
            }

            // Extra subtle sway every 5 floors
            if (sim.floors % 5 === 0) {
              sim.wobbleAmp = Math.min(26, sim.wobbleAmp + 1.8);
            }

            setCombo(sim.combo);
            setScore(sim.score);
            sim.falling = null;

            // Scroll camera upward as tower grows past 3rd floor
            const desiredScreenY = GROUND_Y - 110;
            if (targetSurfaceY + sim.targetCameraY < desiredScreenY) {
              sim.targetCameraY = desiredScreenY - targetSurfaceY;
            }
          } else {
            // Complete miss -> tumble off screen
            playTowerMiss();
            sim.combo = 0;
            setCombo(0);
            sim.tumbleBlocks.push({
              ...f,
              vx: dx > 0 ? 75 : -75,
              vRot: dx > 0 ? 4.2 : -4.2,
              missed: true,
            });
            sim.falling = null;

            sim.banners.push({
              x: Math.max(60, Math.min(LOGICAL_W - 60, f.x)),
              y: targetSurfaceY - 18,
              text: sim.missText,
              color: "#E11D48",
              life: 0.9,
            });

            sim.lives -= 1;
            setLives(sim.lives);

            if (sim.lives <= 0) {
              const newRec = saveBestTowerScore(sim.floors, sim.score);
              setIsNewRecord(newRec);
              setBestVersion((v) => v + 1);
              if (newRec) playWin();
              phaseRef.current = "gameover";
              setPhase("gameover");
            }
          }
        }
      }

      // Update tumbling missed blocks
      sim.tumbleBlocks = sim.tumbleBlocks.filter((tb) => {
        tb.vy += 1200 * dt;
        tb.x += tb.vx * dt;
        tb.y += tb.vy * dt;
        tb.rot += tb.vRot * dt;
        return tb.y + sim.cameraY < LOGICAL_H + 120;
      });

      // Update sparkle particles
      sim.particles = sim.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt;
        p.life -= dt;
        return p.life > 0;
      });

      // Update red-umbrella gliders
      sim.gliders = sim.gliders.filter((g) => {
        g.swayPhase += dt * 3;
        g.x += (g.vx + Math.sin(g.swayPhase) * 14) * dt;
        g.y += g.vy * dt;
        return g.y + sim.cameraY < LOGICAL_H + 60;
      });

      // Update floating banners
      sim.banners = sim.banners.filter((b) => {
        b.y -= 28 * dt;
        b.life -= dt;
        return b.life > 0;
      });

      // RENDER
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const targetW = Math.round(LOGICAL_W * dpr);
          const targetH = Math.round(LOGICAL_H * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          ctx.save();
          ctx.scale(dpr, dpr);

          drawBackground(ctx, sim.cameraY, now / 1000);

          ctx.save();
          ctx.translate(0, sim.cameraY + sim.cameraPop);

          // Draw foundation
          drawBlock(ctx, PIVOT_X, GROUND_Y, BASE_W, BASE_H, 0, 0, true);

          // Draw stacked floors with proportional tower sway
          sim.stack.forEach((fl, idx) => {
            const heightFactor = (idx + 1) / Math.max(sim.stack.length, 1);
            const floorX = PIVOT_X + fl.localOffsetX + swayOffset * heightFactor;
            drawBlock(
              ctx,
              floorX,
              fl.y,
              BLOCK_W,
              BLOCK_H,
              (swayOffset * 0.002) * heightFactor,
              fl.hueVariant
            );
          });

          // Draw tumbling missed blocks
          for (const tb of sim.tumbleBlocks) {
            drawBlock(ctx, tb.x, tb.y, BLOCK_W, BLOCK_H, tb.rot, tb.hueVariant);
          }

          // Draw active falling block
          if (sim.falling) {
            drawBlock(
              ctx,
              sim.falling.x,
              sim.falling.y,
              BLOCK_W,
              BLOCK_H,
              sim.falling.rot,
              sim.falling.hueVariant
            );
          }

          // Draw swinging crane + pending floor block
          if (phaseRef.current === "playing" && !sim.falling) {
            const pivotWorldY = -sim.cameraY - 12;
            const hookX = PIVOT_X + Math.sin(sim.craneAngle) * ROPE_LEN;
            const hookY = pivotWorldY + Math.cos(sim.craneAngle) * ROPE_LEN;

            // Steel cable
            ctx.strokeStyle = "#334155";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(PIVOT_X, pivotWorldY);
            ctx.lineTo(hookX, hookY);
            ctx.stroke();

            // Crane hook
            ctx.fillStyle = "#FF7A18";
            ctx.strokeStyle = "#18181B";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(hookX, hookY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            drawBlock(
              ctx,
              hookX,
              hookY + BLOCK_H / 2 + 2,
              BLOCK_W,
              BLOCK_H,
              sim.craneAngle * 0.25,
              sim.nextHue
            );
          }

          // Draw decorative red-umbrella cartoon villagers
          for (const g of sim.gliders) {
            ctx.save();
            ctx.translate(g.x, g.y);
            // Red umbrella canopy
            ctx.fillStyle = "#EF4444";
            ctx.strokeStyle = "#7F1D1D";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, -10, 12, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Handle
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(0, 2);
            ctx.stroke();
            // Tiny villager body & head
            ctx.fillStyle = "#FF7A18";
            ctx.fillRect(-3.5, 2, 7, 9);
            ctx.fillStyle = "#FDE68A";
            ctx.beginPath();
            ctx.arc(0, -1, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Draw sparkle particles
          for (const p of sim.particles) {
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;

          // Draw floating banners
          for (const b of sim.banners) {
            ctx.globalAlpha = Math.max(0, Math.min(1, b.life * 1.4));
            ctx.font = "bold 16px sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "#FFFFFF";
            ctx.fillText(b.text, b.x + 1, b.y + 1);
            ctx.fillStyle = b.color;
            ctx.fillText(b.text, b.x, b.y);
          }
          ctx.globalAlpha = 1;

          ctx.restore();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleShare = async () => {
    playClick();
    const text = t.games.tower.shareTemplate(floorsCount, score);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-1 flex-col pb-12">
      <GameIntroBar
        title={t.games.tower.title}
        intro={t.games.tower.intro}
        rules={t.games.tower.rules}
        rightSlot={
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-xs font-semibold text-[#18181B] shadow-xs">
            <Trophy className="h-4 w-4 text-[#FF7A18]" />
            <span>{t.games.tower.bestLabel}:</span>
            <span className="font-bold text-[#EA6A0B] tabular-nums">
              {bestRecord
                ? `${bestRecord.bestFloors} (${bestRecord.bestScore})`
                : "—"}
            </span>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-[440px] px-4">
        {/* Live HUD Bar */}
        <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-[#ECE7DF] bg-white px-3.5 py-2.5 shadow-xs">
          <div className="flex items-center gap-3 text-xs font-bold tabular-nums sm:text-sm">
            <span className="inline-flex items-center gap-1 text-[#18181B]">
              <Building2 className="h-4 w-4 text-[#FF7A18]" />
              {t.games.tower.floorsLabel}:{" "}
              <strong className="text-base">{floorsCount}</strong>
            </span>
            <span className="text-[#EA6A0B]">
              {t.games.tower.scoreLabel}:{" "}
              <strong className="text-base">{score}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {combo >= 2 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FFF3E8] px-2 py-0.5 text-[11px] font-extrabold text-[#EA6A0B] border border-[#FF7A18]/30">
                <Flame className="h-3 w-3 text-[#FF7A18]" />
                x{combo}
              </span>
            )}
            <div className="flex items-center gap-1" aria-label={`${lives} / 3`}>
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition-all ${
                    i < lives
                      ? "fill-rose-500 text-rose-500"
                      : "fill-[#ECE7DF] text-[#ECE7DF]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Interactive 3:4 Canvas Stage */}
        <div
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            if (phase !== "gameover") dropCurrentFloor();
          }}
          className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-[#ECE7DF] bg-[#FAF8F5] shadow-md select-none touch-manipulation cursor-pointer"
        >
          <canvas ref={canvasRef} className="block h-full w-full" />

          {/* Idle Overlay */}
          {phase === "idle" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 p-6 text-center backdrop-blur-[1px]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startGame();
                }}
                className="min-h-[52px] rounded-2xl bg-[#FF7A18] px-7 py-3.5 font-[family-name:var(--font-fredoka)] text-xl font-bold text-white shadow-lg transition-transform hover:bg-[#EA6A0B] active:scale-95 cursor-pointer"
              >
                {t.games.tower.tapToStart}
              </button>
            </div>
          )}

          {/* Game Over Overlay */}
          {phase === "gameover" && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 p-6 text-center backdrop-blur-xs cursor-default"
            >
              {isNewRecord && (
                <span className="mb-2 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-bold text-[#EA6A0B]">
                  🏆 {t.games.tower.newRecord}
                </span>
              )}

              <h2 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] sm:text-3xl">
                {t.games.tower.gameOverTitle}
              </h2>

              <div className="mt-4 grid w-full max-w-xs grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                  <div className="text-xs font-semibold text-[#71717A]">
                    {t.games.tower.finalFloors}
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] tabular-nums">
                    {floorsCount}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                  <div className="text-xs font-semibold text-[#71717A]">
                    {t.games.tower.finalScore}
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#EA6A0B] tabular-nums">
                    {score}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex w-full max-w-xs flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-4 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#EA6A0B] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.games.tower.playAgain}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[#ECE7DF] bg-white px-4 py-3 text-sm font-bold text-[#18181B] transition-colors hover:bg-[#FFF3E8] cursor-pointer"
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
              </div>
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-xs text-[#71717A]">
          {t.games.tower.tapToDropHint}
        </p>
      </section>
    </div>
  );
}
