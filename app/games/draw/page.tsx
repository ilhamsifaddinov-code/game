"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Check,
  Clock,
  Download,
  Eraser,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  Share2,
  SkipForward,
  Sparkles,
  Trophy,
  Undo2,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { GameIntroBar } from "@/components/GameIntroBar";
import {
  DOODLE_PROMPTS,
  classifyDoodle,
  getGhostTemplate,
  type DoodleGuess,
  type DoodlePrompt,
  type Point,
} from "@/lib/doodleClassifier";
import {
  playClick,
  playMarkerScratch,
  playTimeUp,
  playWin,
} from "@/lib/sound";
import {
  getBestDrawScore,
  recordDrawProgress,
  type DrawBestRecord,
} from "@/lib/storage";

interface TimedPoint extends Point {
  t: number; // ms since drawing started
  w: number; // stroke width at segment
}

interface TimedStroke {
  points: TimedPoint[];
  color: string;
}

interface CompletedRound {
  prompt: DoodlePrompt;
  strokes: TimedStroke[];
  canvasWidth: number;
  canvasHeight: number;
  guessed: boolean;
  confidence: number;
  topGuessId: string | null;
  timeTakenSec: number;
}

type DrawMode = "classic" | "free";
type Phase = "playing" | "feedback" | "summary";

const CLASSIC_TOTAL = 6;
const ROUND_SECONDS = 20;
const MATCH_THRESHOLD = 36;

const CONFETTI_PIECES = [
  { left: "12%", delay: "0ms", color: "#FF7A18" },
  { left: "26%", delay: "70ms", color: "#FDBA74" },
  { left: "40%", delay: "30ms", color: "#EA6A0B" },
  { left: "54%", delay: "100ms", color: "#18181B" },
  { left: "68%", delay: "50ms", color: "#FF7A18" },
  { left: "84%", delay: "120ms", color: "#FB923C" },
];

function pickClassicDeck(): DoodlePrompt[] {
  const copy = [...DOODLE_PROMPTS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, CLASSIC_TOTAL);
}

function drawSmoothStroke(
  ctx: CanvasRenderingContext2D,
  s: TimedStroke,
  maxPoints?: number
) {
  const pts = maxPoints !== undefined ? s.points.slice(0, maxPoints) : s.points;
  if (pts.length === 0) return;

  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, (pts[0].w || 5) / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const prevMidX = i === 1 ? p0.x : (pts[i - 2].x + p0.x) / 2;
    const prevMidY = i === 1 ? p0.y : (pts[i - 2].y + p0.y) / 2;
    const midX = i === pts.length - 1 ? p1.x : (p0.x + p1.x) / 2;
    const midY = i === pts.length - 1 ? p1.y : (p0.y + p1.y) / 2;

    ctx.lineWidth = p1.w || 5.2;
    ctx.beginPath();
    ctx.moveTo(prevMidX, prevMidY);
    ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
    ctx.stroke();
  }
}

function SketchThumbnail({
  item,
  lang,
  replayHint,
  onClick,
}: {
  item: CompletedRound;
  lang: "uz" | "kaa";
  replayHint: string;
  onClick: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 240;
    const h = 160;
    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);

    const sx = w / Math.max(item.canvasWidth, 1);
    const sy = h / Math.max(item.canvasHeight, 1);
    const scale = Math.min(sx, sy);
    const ox = (w - item.canvasWidth * scale) / 2;
    const oy = (h - item.canvasHeight * scale) / 2;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    for (const s of item.strokes) {
      drawSmoothStroke(ctx, s);
    }
    ctx.restore();
  }, [item]);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#FF7A18]/50 hover:shadow-md cursor-pointer"
    >
      <div className="relative aspect-[3/2] w-full bg-[#FFFDF9] border-b border-[#ECE7DF]">
        <canvas ref={canvasRef} className="h-full w-full block" />
        <span
          className={`absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shadow-xs ${
            item.guessed
              ? "bg-emerald-500 text-white"
              : "bg-rose-500 text-white"
          }`}
        >
          {item.guessed ? "✓" : "✕"}
        </span>
        <span className="absolute bottom-1.5 right-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-[#EA6A0B] opacity-0 transition-opacity group-hover:opacity-100">
          ▶ {replayHint}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 p-2.5">
        <span className="truncate font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#18181B]">
          {item.prompt.emoji} {item.prompt.labels[lang]}
        </span>
        <span className="shrink-0 text-[11px] font-bold text-[#71717A] tabular-nums">
          {item.confidence}% • {item.timeTakenSec}s
        </span>
      </div>
    </button>
  );
}

export default function DrawGamePage() {
  const { lang, t } = useApp();

  const [mode, setMode] = useState<DrawMode>("classic");
  const [deck, setDeck] = useState<DoodlePrompt[]>(() =>
    DOODLE_PROMPTS.slice(0, CLASSIC_TOTAL)
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("playing");
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [roundGuessed, setRoundGuessed] = useState(false);
  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState<CompletedRound[]>([]);

  const [brushColor, setBrushColor] = useState<"#18181B" | "#FF7A18">("#18181B");
  const [strokes, setStrokes] = useState<TimedStroke[]>([]);
  const [guesses, setGuesses] = useState<DoodleGuess[]>([]);
  const [hintActive, setHintActive] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [bestVersion, setBestVersion] = useState(0);
  const [copied, setCopied] = useState(false);

  // 3x Timelapse Replay modal state
  const [replayItem, setReplayItem] = useState<CompletedRound | null>(null);
  const [isReplayingFree, setIsReplayingFree] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const replayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const activeStrokeRef = useRef<TimedStroke | null>(null);
  const strokesRef = useRef<TimedStroke[]>([]);
  const phaseRef = useRef<Phase>("playing");
  const modeRef = useRef<DrawMode>("classic");
  const promptRef = useRef<DoodlePrompt>(deck[0]);
  const timeLeftRef = useRef(ROUND_SECONDS);
  const streakRef = useRef(0);
  const roundStartMsRef = useRef<number>(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentPrompt = deck[roundIdx] ?? DOODLE_PROMPTS[0];

  useEffect(() => {
    strokesRef.current = strokes;
  }, [strokes]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    promptRef.current = currentPrompt;
  }, [currentPrompt]);
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);
  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const bestRecord: DrawBestRecord | null =
    isClient && bestVersion >= 0 ? getBestDrawScore() : null;

  // Initialize randomized classic deck on mount via rAF
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setDeck(pickClassicDeck());
      roundStartMsRef.current = performance.now();
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const redrawCanvas = useCallback(
    (
      allStrokes: TimedStroke[],
      live?: TimedStroke | null,
      showGhost?: boolean
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Optional 2s ghost outline hint
      if (showGhost && modeRef.current === "classic") {
        const ghostStrokes = getGhostTemplate(promptRef.current.id);
        const box = Math.min(rect.width, rect.height) * 0.72;
        const ox = (rect.width - box) / 2;
        const oy = (rect.height - box) / 2;

        ctx.save();
        ctx.strokeStyle = "rgba(255, 122, 24, 0.38)";
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 6]);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        for (const gs of ghostStrokes) {
          if (gs.length < 2) continue;
          ctx.beginPath();
          ctx.moveTo(ox + gs[0].x * box, oy + gs[0].y * box);
          for (let i = 1; i < gs.length; i++) {
            ctx.lineTo(ox + gs[i].x * box, oy + gs[i].y * box);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      for (const s of allStrokes) drawSmoothStroke(ctx, s);
      if (live) drawSmoothStroke(ctx, live);

      ctx.restore();
    },
    []
  );

  useEffect(() => {
    if (!isReplayingFree) {
      redrawCanvas(strokes, null, hintActive);
    }
    const onResize = () => {
      if (!isReplayingFree) {
        redrawCanvas(strokesRef.current, null, hintActive);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [strokes, hintActive, isReplayingFree, redrawCanvas]);

  const finishRound = useCallback(
    (guessed: boolean, finalGuesses: DoodleGuess[]) => {
      if (phaseRef.current !== "playing") return;
      if (debounceRef.current) clearTimeout(debounceRef.current);

      const canvas = canvasRef.current;
      const rect = canvas?.getBoundingClientRect();
      const cw = rect?.width ?? 600;
      const ch = rect?.height ?? 300;
      const elapsedSec = Math.max(
        1,
        Math.min(
          ROUND_SECONDS,
          Math.round(ROUND_SECONDS - timeLeftRef.current) || 1
        )
      );

      const targetMatch = finalGuesses.find(
        (g) => g.id === promptRef.current.id
      );
      const confidence = guessed
        ? finalGuesses[0]?.confidence ?? 60
        : targetMatch?.confidence ?? finalGuesses[0]?.confidence ?? 0;

      const completed: CompletedRound = {
        prompt: promptRef.current,
        strokes: strokesRef.current,
        canvasWidth: cw,
        canvasHeight: ch,
        guessed,
        confidence,
        topGuessId: finalGuesses[0]?.id ?? null,
        timeTakenSec: elapsedSec,
      };

      setRoundGuessed(guessed);
      setPhase("feedback");
      phaseRef.current = "feedback";

      if (guessed) {
        playWin();
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 1400);
        const nextStreak = streakRef.current + 1;
        setStreak(nextStreak);
        recordDrawProgress({ streak: nextStreak, guessedIncrement: 1 });
        setBestVersion((v) => v + 1);
      } else {
        playTimeUp();
        setStreak(0);
      }

      setHistory((prev) => {
        const nextHistory = [...prev, completed];
        if (nextHistory.length >= CLASSIC_TOTAL) {
          const totalGuessedInRound = nextHistory.filter(
            (r) => r.guessed
          ).length;
          recordDrawProgress({ roundGuessed: totalGuessedInRound });
          setBestVersion((v) => v + 1);
        }

        advanceTimerRef.current = setTimeout(() => {
          if (nextHistory.length >= CLASSIC_TOTAL) {
            setPhase("summary");
          } else {
            setRoundIdx((idx) => idx + 1);
            setStrokes([]);
            strokesRef.current = [];
            setGuesses([]);
            setTimeLeft(ROUND_SECONDS);
            timeLeftRef.current = ROUND_SECONDS;
            roundStartMsRef.current = performance.now();
            setHintActive(false);
            setPhase("playing");
          }
        }, 1600);

        return nextHistory;
      });
    },
    []
  );

  // Classic 20s countdown timer
  useEffect(() => {
    if (mode !== "classic" || phase !== "playing") return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (phaseRef.current === "playing" && modeRef.current === "classic") {
            const latest = classifyDoodle(
              strokesRef.current.map((s) => s.points)
            );
            finishRound(false, latest);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [mode, phase, roundIdx, finishRound]);

  const runAnalysis = useCallback(
    (nextStrokes: TimedStroke[]) => {
      if (phaseRef.current !== "playing") return;
      if (nextStrokes.length === 0) {
        setGuesses([]);
        return;
      }

      const result = classifyDoodle(nextStrokes.map((s) => s.points));
      setGuesses(result);

      if (
        modeRef.current === "classic" &&
        result.length > 0 &&
        result[0].id === promptRef.current.id &&
        result[0].confidence >= MATCH_THRESHOLD
      ) {
        finishRound(true, result);
      }
    },
    [finishRound]
  );

  const scheduleAnalysis = useCallback(
    (nextStrokes: TimedStroke[]) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        runAnalysis(nextStrokes);
      }, 200);
    },
    [runAnalysis]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, []);

  const getCanvasPoint = (
    e: React.PointerEvent<HTMLCanvasElement>
  ): TimedPoint => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0, t: 0, w: 5.5 };
    const rect = canvas.getBoundingClientRect();
    if (roundStartMsRef.current === 0) {
      roundStartMsRef.current = performance.now();
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      t: Math.max(0, performance.now() - roundStartMsRef.current),
      w: 5.5,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "playing" || isReplayingFree) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    const newStroke: TimedStroke = {
      points: [pt],
      color: brushColor,
    };
    activeStrokeRef.current = newStroke;
    redrawCanvas(strokesRef.current, newStroke, hintActive);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (
      !isDrawingRef.current ||
      !activeStrokeRef.current ||
      phase !== "playing" ||
      isReplayingFree
    ) {
      return;
    }
    const pt = getCanvasPoint(e);
    const pts = activeStrokeRef.current.points;
    const prev = pts[pts.length - 1];
    const dist = prev ? Math.hypot(pt.x - prev.x, pt.y - prev.y) : 0;
    if (!prev || dist >= 2.2) {
      const dt = Math.max(1, pt.t - (prev?.t ?? pt.t));
      const speed = dist / dt; // px per ms
      pt.w = Math.max(3.2, Math.min(7.2, 6.8 - speed * 1.4));
      pts.push(pt);
      playMarkerScratch(speed * 10);
      redrawCanvas(strokesRef.current, activeStrokeRef.current, hintActive);
    }
  };

  const finishStroke = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    isDrawingRef.current = false;
    const completed = activeStrokeRef.current;
    activeStrokeRef.current = null;
    const nextStrokes = [...strokesRef.current, completed];
    strokesRef.current = nextStrokes;
    setStrokes(nextStrokes);
    scheduleAnalysis(nextStrokes);
  };

  const handleUndo = () => {
    if (phase !== "playing" || strokes.length === 0 || isReplayingFree) return;
    playClick();
    const next = strokes.slice(0, -1);
    setStrokes(next);
    scheduleAnalysis(next);
  };

  const handleClear = () => {
    if (phase !== "playing" || strokes.length === 0 || isReplayingFree) return;
    playClick();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setStrokes([]);
    setGuesses([]);
  };

  const handleHint = () => {
    if (phase !== "playing" || mode !== "classic" || isReplayingFree) return;
    playClick();
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    setHintActive(true);
    hintTimerRef.current = setTimeout(() => setHintActive(false), 2000);
  };

  const handleSkip = () => {
    if (phase !== "playing" || mode !== "classic") return;
    playClick();
    const latest = classifyDoodle(strokesRef.current.map((s) => s.points));
    finishRound(false, latest);
  };

  const startFreshClassic = () => {
    playClick();
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setMode("classic");
    setDeck(pickClassicDeck());
    setRoundIdx(0);
    setHistory([]);
    setStrokes([]);
    strokesRef.current = [];
    setGuesses([]);
    setTimeLeft(ROUND_SECONDS);
    timeLeftRef.current = ROUND_SECONDS;
    roundStartMsRef.current = performance.now();
    setHintActive(false);
    setShowConfetti(false);
    setCopied(false);
    setPhase("playing");
  };

  const switchMode = (nextMode: DrawMode) => {
    if (nextMode === mode && phase === "playing") return;
    playClick();
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setMode(nextMode);
    setStrokes([]);
    strokesRef.current = [];
    setGuesses([]);
    setHintActive(false);
    setIsReplayingFree(false);
    roundStartMsRef.current = performance.now();
    if (nextMode === "classic") {
      setDeck(pickClassicDeck());
      setRoundIdx(0);
      setHistory([]);
      setTimeLeft(ROUND_SECONDS);
      timeLeftRef.current = ROUND_SECONDS;
    }
    setPhase("playing");
  };

  // 3x Speed Timelapse Replay inside modal for any Summary Card
  useEffect(() => {
    if (!replayItem) return;
    const canvas = replayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 480;
    const h = 300;
    canvas.width = w;
    canvas.height = h;

    const sx = w / Math.max(replayItem.canvasWidth, 1);
    const sy = h / Math.max(replayItem.canvasHeight, 1);
    const scale = Math.min(sx, sy);
    const ox = (w - replayItem.canvasWidth * scale) / 2;
    const oy = (h - replayItem.canvasHeight * scale) / 2;

    // Flatten strokes into sequential points normalized from t0
    const allPts: Array<{ sIdx: number; pIdx: number; t: number }> = [];
    let t0 = Infinity;
    replayItem.strokes.forEach((s) =>
      s.points.forEach((p) => {
        if (p.t < t0) t0 = p.t;
      })
    );
    if (!Number.isFinite(t0)) t0 = 0;

    replayItem.strokes.forEach((s, sIdx) => {
      s.points.forEach((p, pIdx) => {
        allPts.push({ sIdx, pIdx, t: (p.t - t0) / 3 }); // 3x speed
      });
    });

    const startNow = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startNow;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      let lastVisible = 0;
      while (lastVisible < allPts.length && allPts[lastVisible].t <= elapsed) {
        lastVisible++;
      }

      const countsPerStroke = new Map<number, number>();
      for (let i = 0; i < lastVisible; i++) {
        const { sIdx, pIdx } = allPts[i];
        countsPerStroke.set(sIdx, Math.max(countsPerStroke.get(sIdx) ?? 0, pIdx + 1));
      }

      replayItem.strokes.forEach((s, sIdx) => {
        const count = countsPerStroke.get(sIdx) ?? 0;
        if (count > 0) drawSmoothStroke(ctx, s, count);
      });

      ctx.restore();

      if (lastVisible < allPts.length) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [replayItem]);

  // Free Draw 3x Replay right on main canvas
  const triggerFreeReplay = () => {
    if (strokes.length === 0 || isReplayingFree) return;
    playClick();
    setIsReplayingFree(true);
    const snapshot = [...strokes];

    const allPts: Array<{ sIdx: number; pIdx: number; t: number }> = [];
    let t0 = Infinity;
    snapshot.forEach((s) =>
      s.points.forEach((p) => {
        if (p.t < t0) t0 = p.t;
      })
    );
    if (!Number.isFinite(t0)) t0 = 0;

    snapshot.forEach((s, sIdx) => {
      s.points.forEach((p, pIdx) => {
        allPts.push({ sIdx, pIdx, t: (p.t - t0) / 3 });
      });
    });

    const startNow = performance.now();
    const step = (now: number) => {
      const elapsed = now - startNow;
      let lastVisible = 0;
      while (lastVisible < allPts.length && allPts[lastVisible].t <= elapsed) {
        lastVisible++;
      }

      const countsPerStroke = new Map<number, number>();
      for (let i = 0; i < lastVisible; i++) {
        const { sIdx, pIdx } = allPts[i];
        countsPerStroke.set(sIdx, Math.max(countsPerStroke.get(sIdx) ?? 0, pIdx + 1));
      }

      const partial: TimedStroke[] = [];
      snapshot.forEach((s, sIdx) => {
        const count = countsPerStroke.get(sIdx) ?? 0;
        if (count > 0) {
          partial.push({ ...s, points: s.points.slice(0, count) });
        }
      });

      redrawCanvas(partial, null, false);

      if (lastVisible < allPts.length) {
        requestAnimationFrame(step);
      } else {
        setIsReplayingFree(false);
      }
    };

    requestAnimationFrame(step);
  };

  // Download PNG (6-card Summary PNG in Classic Summary, or current sketch in Free Draw)
  const handleDownloadPng = () => {
    playClick();
    if (mode === "classic" && phase === "summary") {
      const out = document.createElement("canvas");
      out.width = 960;
      out.height = 720;
      const ctx = out.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#FAF8F5";
      ctx.fillRect(0, 0, out.width, out.height);

      ctx.fillStyle = "#18181B";
      ctx.font = "bold 30px sans-serif";
      const guessedCount = history.filter((r) => r.guessed).length;
      ctx.fillText(
        `just. — ${t.games.draw.title} (${guessedCount}/${CLASSIC_TOTAL})`,
        36,
        52
      );

      const cols = 3;
      const cardW = 280;
      const cardH = 260;
      const gap = 24;
      const startX = 36;
      const startY = 84;

      history.forEach((item, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const x = startX + c * (cardW + gap);
        const y = startY + r * (cardH + gap);

        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#ECE7DF";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 16);
        ctx.fill();
        ctx.stroke();

        const pad = 12;
        const drawAreaW = cardW - pad * 2;
        const drawAreaH = 190;
        const sx = drawAreaW / Math.max(item.canvasWidth, 1);
        const sy = drawAreaH / Math.max(item.canvasHeight, 1);
        const scale = Math.min(sx, sy);
        const ox = x + pad + (drawAreaW - item.canvasWidth * scale) / 2;
        const oy = y + pad + (drawAreaH - item.canvasHeight * scale) / 2;

        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(scale, scale);
        for (const s of item.strokes) drawSmoothStroke(ctx, s);
        ctx.restore();

        ctx.fillStyle = item.guessed ? "#16A34A" : "#E11D48";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText(
          `${item.guessed ? "✓" : "✕"} ${item.prompt.labels[lang]} (${item.confidence}%)`,
          x + 14,
          y + cardH - 22
        );
      });

      const link = document.createElement("a");
      link.download = "just-chiz-va-top.png";
      link.href = out.toDataURL("image/png");
      link.click();
      return;
    }

    // Free draw single sketch PNG
    const canvas = canvasRef.current;
    if (!canvas) return;
    const out = document.createElement("canvas");
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFDF9";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
    const link = document.createElement("a");
    link.download = "just-sketch.png";
    link.href = out.toDataURL("image/png");
    link.click();
  };

  const handleShare = async () => {
    playClick();
    const guessedCount = history.filter((r) => r.guessed).length;
    const text = t.games.draw.shareTemplate(guessedCount, CLASSIC_TOTAL);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getPromptLabel = (id: string) => {
    const item = DOODLE_PROMPTS.find((p) => p.id === id);
    return item ? `${item.emoji} ${item.labels[lang]}` : id;
  };

  const topGuess = guesses[0];
  const topGuessWord = topGuess
    ? DOODLE_PROMPTS.find((p) => p.id === topGuess.id)?.labels[lang] ?? ""
    : "";

  const guessedTotalInClassic = history.filter((r) => r.guessed).length;

  return (
    <div className="flex flex-1 flex-col pb-12">
      <GameIntroBar
        title={t.games.draw.title}
        intro={t.games.draw.intro}
        rules={t.games.draw.rules}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
              <Trophy className="h-3.5 w-3.5 text-[#FF7A18]" />
              {t.games.draw.bestRoundLabel}:{" "}
              <strong className="text-[#EA6A0B] tabular-nums">
                {bestRecord ? `${bestRecord.bestRoundGuessed}/${CLASSIC_TOTAL}` : "—"}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
              <Flame className="h-3.5 w-3.5 text-[#FF7A18]" />
              <strong className="tabular-nums">{bestRecord?.bestStreak ?? 0}</strong>
              <span className="text-[#71717A]">•</span>
              <span>
                {t.games.draw.totalGuessedLabel}:{" "}
                <strong className="tabular-nums">
                  {bestRecord?.totalGuessed ?? 0}
                </strong>
              </span>
            </span>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#ECE7DF] bg-white p-4 shadow-sm sm:p-6">
          {/* Confetti on round win */}
          {showConfetti && (
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-20 h-36 overflow-hidden"
              aria-hidden="true"
            >
              {CONFETTI_PIECES.map((piece, idx) => (
                <span
                  key={idx}
                  style={{
                    left: piece.left,
                    animationDelay: piece.delay,
                    backgroundColor: piece.color,
                  }}
                  className="animate-confetti absolute top-2 h-3 w-2 rounded-xs"
                />
              ))}
            </div>
          )}

          {/* Mode Tabs */}
          <div className="mb-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => switchMode("classic")}
              className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
                mode === "classic"
                  ? "bg-[#FF7A18] text-white shadow-xs"
                  : "border border-[#ECE7DF] bg-[#FAF8F5] text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              {t.games.draw.modeClassic}
            </button>
            <button
              type="button"
              onClick={() => switchMode("free")}
              className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
                mode === "free"
                  ? "bg-[#FF7A18] text-white shadow-xs"
                  : "border border-[#ECE7DF] bg-[#FAF8F5] text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              {t.games.draw.modeFree}
            </button>
          </div>

          {/* SUMMARY GALLERY (after 6 Classic rounds) */}
          {mode === "classic" && phase === "summary" ? (
            <div>
              <div className="mb-5 text-center">
                <h2 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] sm:text-3xl">
                  {t.games.draw.summaryTitle(guessedTotalInClassic, CLASSIC_TOTAL)}
                </h2>
                <p className="mt-1 text-xs text-[#52525B] sm:text-sm">
                  {t.games.draw.summarySubtitle}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {history.map((item, idx) => (
                  <SketchThumbnail
                    key={`${item.prompt.id}-${idx}`}
                    item={item}
                    lang={lang}
                    replayHint={t.games.draw.clickToReplayHint}
                    onClick={() => {
                      playClick();
                      setReplayItem(item);
                    }}
                  />
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={startFreshClassic}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#FF7A18] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#EA6A0B] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.games.draw.playAgain}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] px-4 py-3 text-sm font-bold text-[#18181B] transition-colors hover:border-[#FF7A18]/40 hover:bg-[#FFF3E8] cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{t.games.draw.savePng}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#ECE7DF] bg-white px-4 py-3 text-sm font-bold text-[#18181B] transition-colors hover:bg-[#FFF3E8] cursor-pointer"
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
          ) : (
            /* ACTIVE CANVAS STAGE (Classic Playing/Feedback or Free Draw) */
            <>
              {/* Prompt & Stats Header */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] px-3.5 py-2.5">
                {mode === "classic" ? (
                  <>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="rounded-lg bg-[#FFF3E8] px-2 py-0.5 text-xs font-bold text-[#EA6A0B] tabular-nums">
                        {t.games.draw.roundProgress(roundIdx + 1, CLASSIC_TOTAL)}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                        {t.games.draw.drawPromptLabel}
                      </span>
                      <span className="truncate font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B] sm:text-xl">
                        {currentPrompt.emoji} {currentPrompt.labels[lang]}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-bold tabular-nums sm:text-sm">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 border border-[#ECE7DF] text-[#18181B]">
                        <Flame className="h-3.5 w-3.5 text-[#FF7A18]" />
                        {streak}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${
                          timeLeft <= 5 && phase === "playing"
                            ? "bg-rose-100 text-rose-700 animate-pulse"
                            : "bg-[#FFF3E8] text-[#EA6A0B]"
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {timeLeft}s
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
                      🎨 {t.games.draw.freeDrawTitle}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={strokes.length === 0 || isReplayingFree}
                        onClick={triggerFreeReplay}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#ECE7DF] bg-white px-2.5 py-1 text-xs font-bold text-[#18181B] hover:bg-[#FFF3E8] disabled:opacity-40 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 text-[#FF7A18]" />
                        <span>
                          {isReplayingFree
                            ? t.games.draw.replaying
                            : t.games.draw.replay}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={strokes.length === 0}
                        onClick={handleDownloadPng}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#ECE7DF] bg-white px-2.5 py-1 text-xs font-bold text-[#18181B] hover:bg-[#FFF3E8] disabled:opacity-40 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5 text-[#FF7A18]" />
                        <span>{t.games.draw.savePng}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Sketch Pad Canvas */}
              <div
                className="relative w-full overflow-hidden rounded-2xl border-2 border-dashed border-[#DFD8CE] bg-[#FFFDF9] shadow-inner"
                style={{
                  backgroundImage:
                    "radial-gradient(#ECE7DF 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              >
                <canvas
                  ref={canvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={finishStroke}
                  onPointerCancel={finishStroke}
                  className="block h-[260px] w-full touch-none cursor-crosshair sm:h-[310px]"
                />

                {/* Brief Inter-Round Celebration / Miss Overlay */}
                {phase === "feedback" && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/90 p-5 text-center backdrop-blur-xs">
                    <span
                      className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
                        roundGuessed
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {roundGuessed
                        ? t.games.draw.foundBadge
                        : t.games.draw.timeUpBadge}
                    </span>

                    <h3 className="mt-2.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B]">
                      {roundGuessed
                        ? t.games.draw.aiFound(currentPrompt.labels[lang])
                        : t.games.draw.timeUpTitle}
                    </h3>

                    {!roundGuessed && topGuess && (
                      <p className="mt-1.5 text-sm text-[#52525B]">
                        {t.games.draw.closestMatchLabel}{" "}
                        <strong className="text-[#18181B]">
                          {getPromptLabel(topGuess.id)} ({topGuess.confidence}%)
                        </strong>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Compact Mobile-First Toolbar */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setBrushColor("#18181B");
                    }}
                    aria-label={t.games.draw.inkDark}
                    className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-all cursor-pointer ${
                      brushColor === "#18181B"
                        ? "border-[#18181B] bg-[#FAF8F5] ring-2 ring-[#18181B]/20"
                        : "border-[#ECE7DF] bg-white"
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full bg-[#18181B]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setBrushColor("#FF7A18");
                    }}
                    aria-label={t.games.draw.inkMandarin}
                    className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-all cursor-pointer ${
                      brushColor === "#FF7A18"
                        ? "border-[#FF7A18] bg-[#FFF3E8] ring-2 ring-[#FF7A18]/25"
                        : "border-[#ECE7DF] bg-white"
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full bg-[#FF7A18]" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    disabled={phase !== "playing" || strokes.length === 0 || isReplayingFree}
                    onClick={handleUndo}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3 py-2 text-xs font-bold text-[#18181B] transition-colors hover:bg-[#FFF3E8] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Undo2 className="h-4 w-4" />
                    <span>{t.games.draw.undo}</span>
                  </button>

                  <button
                    type="button"
                    disabled={phase !== "playing" || strokes.length === 0 || isReplayingFree}
                    onClick={handleClear}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3 py-2 text-xs font-bold text-[#18181B] transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Eraser className="h-4 w-4" />
                    <span>{t.games.draw.clear}</span>
                  </button>

                  {mode === "classic" && (
                    <>
                      <button
                        type="button"
                        disabled={phase !== "playing"}
                        onClick={handleHint}
                        className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 ${
                          hintActive
                            ? "border-[#FF7A18] bg-[#FFF3E8] text-[#EA6A0B]"
                            : "border-[#ECE7DF] bg-white text-[#18181B] hover:border-[#FF7A18]/40 hover:bg-[#FFF3E8]"
                        }`}
                      >
                        <Lightbulb className="h-4 w-4 text-[#FF7A18]" />
                        <span>{t.games.draw.hint}</span>
                      </button>

                      <button
                        type="button"
                        disabled={phase !== "playing"}
                        onClick={handleSkip}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-xs font-bold text-[#52525B] transition-colors hover:border-[#FF7A18]/40 hover:text-[#EA6A0B] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <SkipForward className="h-4 w-4" />
                        <span>{t.games.draw.skip}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Live Animated AI Speech Bubble + Top-3 Confidence Bars */}
              <div className="mt-4 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#EA6A0B] sm:text-sm">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#FF7A18]" />
                  <span>
                    {topGuessWord
                      ? roundGuessed
                        ? t.games.draw.aiFound(topGuessWord)
                        : t.games.draw.aiThinking(topGuessWord)
                      : t.games.draw.aiIdle}
                  </span>
                </div>

                {guesses.length === 0 ? (
                  <p className="mt-2 text-xs text-[#71717A] sm:text-sm">
                    {t.games.draw.startDrawingHint}
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    {guesses.map((g, idx) => {
                      const isTarget =
                        mode === "classic" && g.id === currentPrompt.id;
                      return (
                        <div key={g.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-bold sm:text-sm">
                            <span
                              className={
                                isTarget
                                  ? "text-emerald-700"
                                  : idx === 0
                                  ? "text-[#18181B]"
                                  : "text-[#52525B]"
                              }
                            >
                              {idx + 1}. {getPromptLabel(g.id)}
                            </span>
                            <span className="tabular-nums text-[#52525B]">
                              {g.confidence}%
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full border border-[#ECE7DF] bg-white">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isTarget
                                  ? "bg-emerald-500"
                                  : idx === 0
                                  ? "bg-[#FF7A18]"
                                  : "bg-[#FDBA74]"
                              }`}
                              style={{ width: `${Math.max(4, g.confidence)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* 3x Timelapse Replay Modal for Summary Gallery */}
      {replayItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setReplayItem(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl border border-[#ECE7DF] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#18181B]">
                  {replayItem.prompt.emoji} {replayItem.prompt.labels[lang]}
                </span>
                <span className="rounded-full bg-[#FFF3E8] px-2.5 py-0.5 text-xs font-bold text-[#EA6A0B]">
                  3x
                </span>
              </div>
              <button
                type="button"
                onClick={() => setReplayItem(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#ECE7DF] bg-[#FAF8F5] text-[#52525B] hover:text-[#18181B] cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border-2 border-dashed border-[#DFD8CE] bg-[#FFFDF9]">
              <canvas
                ref={replayCanvasRef}
                className="block h-auto w-full aspect-[480/300]"
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[#52525B]">
              <span>
                {replayItem.guessed ? "✓" : "✕"} {replayItem.confidence}%
              </span>
              <button
                type="button"
                onClick={() => setReplayItem({ ...replayItem })}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#FFF3E8] px-3 py-1.5 font-bold text-[#EA6A0B] hover:bg-[#FF7A18] hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.games.draw.replay}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
