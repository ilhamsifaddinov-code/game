"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  CloudFog,
  Flag,
  Footprints,
  Lightbulb,
  RefreshCw,
  Share2,
  Sparkles,
  Timer,
  Trophy,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { GameIntroBar } from "@/components/GameIntroBar";
import {
  DIFFICULTY_GRID_SIZE,
  findShortestPath,
  generateMaze,
  hasWall,
  type GeneratedMaze,
  type GridPoint,
  type MazeDifficulty,
  type MoveDir,
} from "@/lib/mazeGen";
import { playClick, playMazeBump, playMazeStep, playWin } from "@/lib/sound";
import {
  getBestMazeScore,
  saveBestMazeScore,
  type MazeBestRecord,
} from "@/lib/storage";

function formatStopwatch(ms: number): string {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSec = Math.floor(totalTenths / 10);
  const secs = totalSec % 60;
  const mins = Math.floor(totalSec / 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export default function MazeGamePage() {
  const { t } = useApp();
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="flex flex-1 flex-col pb-12">
        <GameIntroBar
          title={t.games.maze.title}
          intro={t.games.maze.intro}
          rules={t.games.maze.rules}
        />
        <section className="mx-auto w-full max-w-2xl px-4 sm:px-6">
          <div className="aspect-square w-full max-w-[540px] mx-auto rounded-3xl border border-[#ECE7DF] bg-white shadow-sm" />
        </section>
      </div>
    );
  }

  return <MazeGameClient />;
}

function MazeGameClient() {
  const { t } = useApp();
  const [difficulty, setDifficulty] = useState<MazeDifficulty>("hard");
  const [fogEnabled, setFogEnabled] = useState(false);
  const [maze, setMaze] = useState<GeneratedMaze>(() =>
    generateMaze(DIFFICULTY_GRID_SIZE.hard)
  );
  const [moves, setMoves] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [won, setWon] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestVersion, setBestVersion] = useState(0);
  const [hintCooldown, setHintCooldown] = useState(0);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<{
    maze: GeneratedMaze;
    px: number;
    py: number;
    visX: number;
    visY: number;
    trail: GridPoint[];
    moves: number;
    startedAt: number | null;
    elapsedMs: number;
    won: boolean;
    fog: boolean;
    difficulty: MazeDifficulty;
    hintCells: GridPoint[];
    hintVisibleUntil: number;
    hintCooldownUntil: number;
    heldDir: MoveDir | null;
    nextHoldStepAt: number;
    queuedDir: MoveDir | null;
    queuedUntil: number;
    draggingPointerId: number | null;
    lastDragCell: GridPoint | null;
  }>({
    maze,
    px: maze.start.x,
    py: maze.start.y,
    visX: maze.start.x,
    visY: maze.start.y,
    trail: [{ x: maze.start.x, y: maze.start.y }],
    moves: 0,
    startedAt: null,
    elapsedMs: 0,
    won: false,
    fog: false,
    difficulty: "hard",
    hintCells: [],
    hintVisibleUntil: 0,
    hintCooldownUntil: 0,
    heldDir: null,
    nextHoldStepAt: 0,
    queuedDir: null,
    queuedUntil: 0,
    draggingPointerId: null,
    lastDragCell: null,
  });

  useEffect(() => {
    simRef.current.fog = fogEnabled;
  }, [fogEnabled]);

  useEffect(() => {
    simRef.current.difficulty = difficulty;
  }, [difficulty]);

  const bestRecord: MazeBestRecord | null =
    bestVersion >= 0 ? getBestMazeScore(difficulty) : null;

  const startFreshMaze = useCallback((diff: MazeDifficulty) => {
    const nextMaze = generateMaze(DIFFICULTY_GRID_SIZE[diff]);
    setDifficulty(diff);
    setMaze(nextMaze);
    setMoves(0);
    setElapsedMs(0);
    setWon(false);
    setIsNewRecord(false);
    setHintCooldown(0);
    setCopied(false);

    const s = simRef.current;
    s.maze = nextMaze;
    s.difficulty = diff;
    s.px = nextMaze.start.x;
    s.py = nextMaze.start.y;
    s.visX = nextMaze.start.x;
    s.visY = nextMaze.start.y;
    s.trail = [{ x: nextMaze.start.x, y: nextMaze.start.y }];
    s.moves = 0;
    s.startedAt = null;
    s.elapsedMs = 0;
    s.won = false;
    s.hintCells = [];
    s.hintVisibleUntil = 0;
    s.hintCooldownUntil = 0;
    s.heldDir = null;
    s.queuedDir = null;
    s.draggingPointerId = null;
    s.lastDragCell = null;
  }, []);

  const attemptStep = useCallback((dir: MoveDir, silentBump = false): boolean => {
    const s = simRef.current;
    if (s.won) return false;

    const cell = s.maze.cells[s.py][s.px];
    if (hasWall(cell, dir)) {
      if (!silentBump) {
        playMazeBump();
      }
      return false;
    }

    const dx = dir === "right" ? 1 : dir === "left" ? -1 : 0;
    const dy = dir === "down" ? 1 : dir === "up" ? -1 : 0;
    const nx = s.px + dx;
    const ny = s.py + dy;

    if (nx < 0 || nx >= s.maze.size || ny < 0 || ny >= s.maze.size) {
      return false;
    }

    if (s.startedAt === null) {
      s.startedAt = performance.now();
    }

    s.px = nx;
    s.py = ny;
    s.moves += 1;
    setMoves(s.moves);
    playMazeStep();

    // Update breadcrumb trail cleanly (backtracking erases the dead-end tail!)
    const existingIdx = s.trail.findIndex((pt) => pt.x === nx && pt.y === ny);
    if (existingIdx !== -1) {
      s.trail = s.trail.slice(0, existingIdx + 1);
    } else {
      s.trail = [...s.trail, { x: nx, y: ny }];
    }

    // Check victory
    if (nx === s.maze.finish.x && ny === s.maze.finish.y) {
      const finalMs =
        s.startedAt !== null ? Math.round(performance.now() - s.startedAt) : 0;
      s.elapsedMs = finalMs;
      s.won = true;
      s.heldDir = null;
      setElapsedMs(finalMs);
      setWon(true);

      const newRec = saveBestMazeScore(s.difficulty, finalMs, s.moves);
      setIsNewRecord(newRec);
      setBestVersion((v) => v + 1);
      playWin();
    }

    return true;
  }, []);

  const triggerHint = useCallback(() => {
    const s = simRef.current;
    if (s.won) return;
    const now = performance.now();
    if (now < s.hintCooldownUntil) return;

    const path = findShortestPath(
      s.maze,
      { x: s.px, y: s.py },
      s.maze.finish
    );
    // Highlight next 6 steps (excluding current cell)
    s.hintCells = path.slice(1, 7);
    s.hintVisibleUntil = now + 2500;
    s.hintCooldownUntil = now + 10000;
    setHintCooldown(10);
    playClick();
  }, []);

  // Keyboard controls (Arrows / WASD, hold-to-glide + slight corner buffer)
  useEffect(() => {
    const keyToDir = (code: string): MoveDir | null => {
      if (code === "ArrowUp" || code === "KeyW") return "up";
      if (code === "ArrowRight" || code === "KeyD") return "right";
      if (code === "ArrowDown" || code === "KeyS") return "down";
      if (code === "ArrowLeft" || code === "KeyA") return "left";
      return null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const dir = keyToDir(e.code);
      if (!dir) return;
      e.preventDefault();
      if (simRef.current.won) return;

      if (!e.repeat) {
        const moved = attemptStep(dir);
        if (!moved) {
          // Corner assistance: queue desired turn briefly so pressing slightly early rounds corners cleanly
          simRef.current.queuedDir = dir;
          simRef.current.queuedUntil = performance.now() + 170;
        }
        simRef.current.heldDir = dir;
        simRef.current.nextHoldStepAt = performance.now() + 145;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const dir = keyToDir(e.code);
      if (!dir) return;
      if (simRef.current.heldDir === dir) {
        simRef.current.heldDir = null;
      }
    };

    const onBlur = () => {
      simRef.current.heldDir = null;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [attemptStep]);

  // Main 60fps simulation & crisp Retina Canvas render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastUiSync = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const s = simRef.current;

      // Held key / D-Pad glide + queued corner turn assistance
      if (!s.won) {
        if (s.queuedDir && now <= s.queuedUntil) {
          if (attemptStep(s.queuedDir, true)) {
            s.queuedDir = null;
          }
        } else if (s.queuedDir) {
          s.queuedDir = null;
        }

        if (s.heldDir && now >= s.nextHoldStepAt) {
          attemptStep(s.heldDir, true);
          s.nextHoldStepAt = now + 95;
        }
      }

      // Smooth visual orb interpolation
      const lerpFactor = Math.min(1, dt * 22);
      s.visX += (s.px - s.visX) * lerpFactor;
      s.visY += (s.py - s.visY) * lerpFactor;

      // Periodic lightweight HUD clock + cooldown sync (~15fps for tenths precision)
      if (now - lastUiSync >= 65) {
        lastUiSync = now;
        if (!s.won && s.startedAt !== null) {
          setElapsedMs(Math.round(now - s.startedAt));
        }
        const remHint =
          s.hintCooldownUntil > now
            ? Math.ceil((s.hintCooldownUntil - now) / 1000)
            : 0;
        setHintCooldown((prev) => (prev !== remHint ? remHint : prev));
      }

      // Render crisp Maze Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const cssW = Math.max(240, Math.floor(rect.width));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetPx = Math.floor(cssW * dpr);

        if (canvas.width !== targetPx || canvas.height !== targetPx) {
          canvas.width = targetPx;
          canvas.height = targetPx;
        }

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          const n = s.maze.size;
          const pad = 10;
          const boardSize = cssW - pad * 2;
          const cellSize = boardSize / n;

          // Pure white corridor floor
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, cssW, cssW);

          // 1. Start cell soft green highlight + dot
          const sx = pad + (s.maze.start.x + 0.5) * cellSize;
          const sy = pad + (s.maze.start.y + 0.5) * cellSize;
          ctx.fillStyle = "rgba(22, 163, 74, 0.14)";
          ctx.fillRect(
            pad + s.maze.start.x * cellSize + 1,
            pad + s.maze.start.y * cellSize + 1,
            cellSize - 2,
            cellSize - 2
          );
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(3.5, cellSize * 0.24), 0, Math.PI * 2);
          ctx.fillStyle = "#16A34A";
          ctx.fill();

          // 2. Finish cell soft mandarin highlight + pulsing target marker
          const fx = pad + (s.maze.finish.x + 0.5) * cellSize;
          const fy = pad + (s.maze.finish.y + 0.5) * cellSize;
          const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
          ctx.fillStyle = "rgba(255, 122, 24, 0.16)";
          ctx.fillRect(
            pad + s.maze.finish.x * cellSize + 1,
            pad + s.maze.finish.y * cellSize + 1,
            cellSize - 2,
            cellSize - 2
          );
          ctx.beginPath();
          ctx.arc(
            fx,
            fy,
            Math.max(4, cellSize * (0.28 + pulse * 0.06)),
            0,
            Math.PI * 2
          );
          ctx.fillStyle = "#FF7A18";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(fx, fy, Math.max(2, cellSize * 0.13), 0, Math.PI * 2);
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();

          // 3. Breadcrumb trail tracing player's clean non-backtracked path
          if (s.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(
              pad + (s.trail[0].x + 0.5) * cellSize,
              pad + (s.trail[0].y + 0.5) * cellSize
            );
            for (let i = 1; i < s.trail.length; i++) {
              ctx.lineTo(
                pad + (s.trail[i].x + 0.5) * cellSize,
                pad + (s.trail[i].y + 0.5) * cellSize
              );
            }
            ctx.strokeStyle = "rgba(255, 122, 24, 0.28)";
            ctx.lineWidth = Math.max(2.5, cellSize * 0.34);
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.stroke();
          }

          // 4. Optional Hint pulsing amber dots (2.5s window)
          if (now < s.hintVisibleUntil && s.hintCells.length > 0) {
            const hintAlpha =
              0.45 + 0.5 * Math.sin(now * 0.012);
            ctx.fillStyle = `rgba(245, 158, 11, ${hintAlpha.toFixed(2)})`;
            for (const hc of s.hintCells) {
              ctx.beginPath();
              ctx.arc(
                pad + (hc.x + 0.5) * cellSize,
                pad + (hc.y + 0.5) * cellSize,
                Math.max(2.8, cellSize * 0.22),
                0,
                Math.PI * 2
              );
              ctx.fill();
            }
          }

          // 5. Crisp rounded dark charcoal maze walls
          ctx.beginPath();
          for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
              const cell = s.maze.cells[y][x];
              const x0 = pad + x * cellSize;
              const y0 = pad + y * cellSize;
              const x1 = x0 + cellSize;
              const y1 = y0 + cellSize;

              if (cell.top) {
                ctx.moveTo(x0, y0);
                ctx.lineTo(x1, y0);
              }
              if (cell.left) {
                ctx.moveTo(x0, y0);
                ctx.lineTo(x0, y1);
              }
              // Draw outer right/bottom walls on boundary cells
              if (x === n - 1 && cell.right) {
                ctx.moveTo(x1, y0);
                ctx.lineTo(x1, y1);
              }
              if (y === n - 1 && cell.bottom) {
                ctx.moveTo(x0, y1);
                ctx.lineTo(x1, y1);
              }
            }
          }
          ctx.strokeStyle = "#18181B";
          ctx.lineWidth = Math.max(1.8, Math.min(3.4, cellSize * 0.14));
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke();

          // 6. Player Mandarin-Orange Orb with soft glow
          const ox = pad + (s.visX + 0.5) * cellSize;
          const oy = pad + (s.visY + 0.5) * cellSize;
          const orbR = Math.max(4, cellSize * 0.31);

          const glow = ctx.createRadialGradient(ox, oy, orbR * 0.3, ox, oy, orbR * 2.1);
          glow.addColorStop(0, "rgba(255, 122, 24, 0.42)");
          glow.addColorStop(1, "rgba(255, 122, 24, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(ox, oy, orbR * 2.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
          ctx.fillStyle = "#FF7A18";
          ctx.fill();
          ctx.lineWidth = Math.max(1.2, cellSize * 0.08);
          ctx.strokeStyle = "#FFFFFF";
          ctx.stroke();

          // 7. Optional subtle Fog mode (OFF by default)
          if (s.fog) {
            const fogRadius = cellSize * 3.8;
            const fogGrad = ctx.createRadialGradient(
              ox,
              oy,
              cellSize * 1.35,
              ox,
              oy,
              fogRadius
            );
            fogGrad.addColorStop(0, "rgba(24, 24, 27, 0)");
            fogGrad.addColorStop(0.65, "rgba(24, 24, 27, 0.68)");
            fogGrad.addColorStop(1, "rgba(24, 24, 27, 0.94)");
            ctx.fillStyle = fogGrad;
            ctx.fillRect(0, 0, cssW, cssW);
          }

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [attemptStep]);

  // Pointer drag directly along open corridors (works on Desktop mouse drag & Mobile touch drag!)
  const pointerToCell = (clientX: number, clientY: number): GridPoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const pad = 10;
    const boardSize = rect.width - pad * 2;
    if (boardSize <= 0) return null;
    const n = simRef.current.maze.size;
    const gx = Math.floor(((clientX - rect.left - pad) / boardSize) * n);
    const gy = Math.floor(((clientY - rect.top - pad) / boardSize) * n);
    if (gx < 0 || gx >= n || gy < 0 || gy >= n) return null;
    return { x: gx, y: gy };
  };

  const stepTowardDraggedCell = (target: GridPoint) => {
    const s = simRef.current;
    if (s.won) return;
    if (target.x === s.px && target.y === s.py) return;

    // Only walk along short open paths (up to 6 cells away) so fast drags glide round corridors without jumping walls!
    const dist = Math.abs(target.x - s.px) + Math.abs(target.y - s.py);
    if (dist === 1) {
      const dir: MoveDir =
        target.x > s.px
          ? "right"
          : target.x < s.px
          ? "left"
          : target.y > s.py
          ? "down"
          : "up";
      attemptStep(dir);
      return;
    }

    if (dist <= 6) {
      const path = findShortestPath(s.maze, { x: s.px, y: s.py }, target);
      if (path.length >= 2 && path.length <= 7) {
        for (let i = 1; i < path.length; i++) {
          const cur = path[i - 1];
          const nxt = path[i];
          const dir: MoveDir =
            nxt.x > cur.x
              ? "right"
              : nxt.x < cur.x
              ? "left"
              : nxt.y > cur.y
              ? "down"
              : "up";
          if (!attemptStep(dir, true) || simRef.current.won) break;
        }
      }
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    simRef.current.draggingPointerId = e.pointerId;
    const cell = pointerToCell(e.clientX, e.clientY);
    if (cell) {
      simRef.current.lastDragCell = cell;
      stepTowardDraggedCell(cell);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (simRef.current.draggingPointerId !== e.pointerId) return;
    const cell = pointerToCell(e.clientX, e.clientY);
    if (!cell) return;
    const prev = simRef.current.lastDragCell;
    if (prev && prev.x === cell.x && prev.y === cell.y) return;
    simRef.current.lastDragCell = cell;
    stepTowardDraggedCell(cell);
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (simRef.current.draggingPointerId === e.pointerId) {
      simRef.current.draggingPointerId = null;
      simRef.current.lastDragCell = null;
    }
  };

  const startHoldDir = (dir: MoveDir) => {
    attemptStep(dir);
    simRef.current.heldDir = dir;
    simRef.current.nextHoldStepAt = performance.now() + 145;
  };

  const stopHoldDir = (dir: MoveDir) => {
    if (simRef.current.heldDir === dir) {
      simRef.current.heldDir = null;
    }
  };

  const diffLabels: Record<MazeDifficulty, string> = {
    easy: t.games.maze.diffEasy,
    medium: t.games.maze.diffMedium,
    hard: t.games.maze.diffHard,
  };

  const handleShare = async () => {
    playClick();
    const text = t.games.maze.shareTemplate(
      diffLabels[difficulty],
      formatStopwatch(elapsedMs),
      moves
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

  return (
    <div className="flex flex-1 flex-col pb-12">
      <GameIntroBar
        title={t.games.maze.title}
        intro={t.games.maze.intro}
        rules={t.games.maze.rules}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
              <Trophy className="h-3.5 w-3.5 text-[#FF7A18]" />
              {t.games.maze.bestLabel} ({diffLabels[difficulty]}):{" "}
              <strong className="text-[#EA6A0B] tabular-nums">
                {bestRecord ? formatStopwatch(bestRecord.bestTimeMs) : "—"}
              </strong>
            </span>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        {/* Top Controls Row: Difficulty Tiers + Fog Toggle + New Maze */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-2xl border border-[#ECE7DF] bg-white p-1 shadow-xs">
            {(["easy", "medium", "hard"] as MazeDifficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  playClick();
                  startFreshMaze(d);
                }}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-extrabold transition-colors cursor-pointer ${
                  difficulty === d
                    ? "bg-[#FF7A18] text-white shadow-xs"
                    : "text-[#52525B] hover:bg-[#FAF8F5] hover:text-[#18181B]"
                }`}
              >
                {diffLabels[d]} ({DIFFICULTY_GRID_SIZE[d]}×{DIFFICULTY_GRID_SIZE[d]})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                setFogEnabled((f) => !f);
              }}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                fogEnabled
                  ? "border-[#18181B] bg-[#18181B] text-white"
                  : "border-[#ECE7DF] bg-white text-[#52525B] hover:border-[#FF7A18]/50 hover:text-[#18181B]"
              }`}
            >
              <CloudFog className="h-3.5 w-3.5" />
              <span>{t.games.maze.fogLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                startFreshMaze(difficulty);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3 py-1.5 text-xs font-bold text-[#18181B] shadow-xs transition-colors hover:border-[#FF7A18] hover:bg-[#FFF3E8] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#FF7A18]" />
              <span>{t.games.maze.newMazeBtn}</span>
            </button>
          </div>
        </div>

        {/* Compact HUD Bar: Timer, Moves, Start/Finish legend, Hint */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#ECE7DF] bg-white px-3.5 py-2.5 shadow-xs">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#18181B] tabular-nums">
              <Timer className="h-4 w-4 text-[#FF7A18]" />
              <span>{t.games.maze.timeLabel}:</span>
              <strong className="text-sm text-[#EA6A0B]">
                {formatStopwatch(elapsedMs)}
              </strong>
            </span>

            <span className="h-4 w-px bg-[#ECE7DF]" />

            <span className="inline-flex items-center gap-1.5 text-[#18181B] tabular-nums">
              <Footprints className="h-4 w-4 text-[#52525B]" />
              <span>{t.games.maze.movesLabel}:</span>
              <strong>{moves}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
              {t.games.maze.startTag}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-[#EA6A0B]">
              <Flag className="h-3 w-3 text-[#FF7A18]" />
              {t.games.maze.finishTag}
            </span>

            <button
              type="button"
              disabled={hintCooldown > 0 || won}
              onClick={triggerHint}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                hintCooldown > 0
                  ? "border-[#ECE7DF] bg-[#FAF8F5] text-[#71717A]"
                  : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5 text-[#FF7A18]" />
              <span>
                {hintCooldown > 0
                  ? `${t.games.maze.hintBtn} (${hintCooldown}s)`
                  : t.games.maze.hintBtn}
              </span>
            </button>
          </div>
        </div>

        {/* Crisp HTML5 Maze Canvas Stage */}
        <div className="relative mx-auto w-full max-w-[540px]">
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            className="block aspect-square w-full rounded-3xl border-2 border-[#ECE7DF] bg-white shadow-sm touch-none select-none cursor-grab active:cursor-grabbing"
            style={{ touchAction: "none", WebkitUserSelect: "none" }}
          />

          {/* Victory Modal Overlay */}
          {won && (
            <div className="absolute inset-0 z-20 flex items-center justify-center rounded-3xl bg-[#18181B]/45 p-4 backdrop-blur-[2px]">
              <div className="w-full max-w-sm rounded-3xl border border-[#ECE7DF] bg-white p-6 text-center shadow-2xl">
                {isNewRecord && (
                  <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-extrabold text-[#EA6A0B]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {t.games.maze.newRecord}
                  </span>
                )}
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3E8] text-[#FF7A18]">
                  <Trophy className="h-7 w-7" />
                </div>
                <h2 className="mt-3 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B]">
                  {t.games.maze.winTitle}
                </h2>
                <p className="mt-1 text-xs text-[#52525B]">
                  {t.games.maze.winSubtitle}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                    <div className="text-[11px] font-bold text-[#71717A]">
                      {t.games.maze.timeLabel}
                    </div>
                    <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#FF7A18] tabular-nums">
                      {formatStopwatch(elapsedMs)}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                    <div className="text-[11px] font-bold text-[#71717A]">
                      {t.games.maze.movesLabel}
                    </div>
                    <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#18181B] tabular-nums">
                      {moves}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      startFreshMaze(difficulty);
                    }}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#FF7A18] px-4 py-2 text-sm font-bold text-white shadow-xs hover:bg-[#EA6A0B] cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                    {t.games.maze.newMazeBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-[#ECE7DF] bg-white px-4 py-2 text-sm font-bold text-[#18181B] hover:border-[#FF7A18]/50 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-600" />
                        {t.copied}
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4 text-[#FF7A18]" />
                        {t.share}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Compact Thumb D-Pad Below Maze (always usable on touch & click) */}
        <div className="mt-4 flex flex-col items-center">
          <div className="grid grid-cols-3 gap-2 select-none">
            <div />
            <button
              type="button"
              aria-label="Tepaga"
              onPointerDown={() => startHoldDir("up")}
              onPointerUp={() => stopHoldDir("up")}
              onPointerCancel={() => stopHoldDir("up")}
              onPointerLeave={() => stopHoldDir("up")}
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-[#ECE7DF] bg-white text-[#18181B] shadow-xs active:scale-95 active:bg-[#FFF3E8] active:border-[#FF7A18] cursor-pointer touch-manipulation"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
            <div />

            <button
              type="button"
              aria-label="Chapga"
              onPointerDown={() => startHoldDir("left")}
              onPointerUp={() => stopHoldDir("left")}
              onPointerCancel={() => stopHoldDir("left")}
              onPointerLeave={() => stopHoldDir("left")}
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-[#ECE7DF] bg-white text-[#18181B] shadow-xs active:scale-95 active:bg-[#FFF3E8] active:border-[#FF7A18] cursor-pointer touch-manipulation"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="Pastga"
              onPointerDown={() => startHoldDir("down")}
              onPointerUp={() => stopHoldDir("down")}
              onPointerCancel={() => stopHoldDir("down")}
              onPointerLeave={() => stopHoldDir("down")}
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-[#ECE7DF] bg-white text-[#18181B] shadow-xs active:scale-95 active:bg-[#FFF3E8] active:border-[#FF7A18] cursor-pointer touch-manipulation"
            >
              <ArrowDown className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="O‘ngga"
              onPointerDown={() => startHoldDir("right")}
              onPointerUp={() => stopHoldDir("right")}
              onPointerCancel={() => stopHoldDir("right")}
              onPointerLeave={() => stopHoldDir("right")}
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-[#ECE7DF] bg-white text-[#18181B] shadow-xs active:scale-95 active:bg-[#FFF3E8] active:border-[#FF7A18] cursor-pointer touch-manipulation"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-3 text-center text-xs font-medium text-[#71717A]">
            {t.games.maze.controlsHint}
          </p>
        </div>
      </section>
    </div>
  );
}
