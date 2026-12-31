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
  Flame,
  Gauge,
  MousePointerClick,
  RotateCcw,
  Share2,
  Sparkles,
  Timer,
  Trophy,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { GameIntroBar } from "@/components/GameIntroBar";
import { playClick, playCpsFinish, playTapPop } from "@/lib/sound";
import {
  getBestCpsScore,
  saveBestCpsScore,
  type CpsBestRecord,
  type CpsModeKey,
} from "@/lib/storage";

type CpsPhase = "idle" | "running" | "result";

interface TapRipple {
  id: number;
  x: number; // % inside pad
  y: number; // % inside pad
}

const MODES: CpsModeKey[] = [5, 10, 1];
const TRACK_GOAL_TAPS: Record<CpsModeKey, number> = {
  1: 11,
  5: 45,
  10: 85,
};

export default function CpsGamePage() {
  const { t } = useApp();
  const [mode, setMode] = useState<CpsModeKey>(5);
  const [phase, setPhase] = useState<CpsPhase>("idle");
  const [taps, setTaps] = useState(0);
  const [remainingSec, setRemainingSec] = useState(5);
  const [finalCps, setFinalCps] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestVersion, setBestVersion] = useState(0);
  const [copied, setCopied] = useState(false);
  const [tapPulse, setTapPulse] = useState(false);
  const [ripples, setRipples] = useState<TapRipple[]>([]);
  const [guardButtons, setGuardButtons] = useState(false);

  const phaseRef = useRef<CpsPhase>("idle");
  const modeRef = useRef<CpsModeKey>(5);
  const tapsRef = useRef(0);
  const startTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const rippleIdRef = useRef(0);
  const pulseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const guardTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const padRef = useRef<HTMLDivElement | null>(null);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const bestRecord: CpsBestRecord | null =
    isClient && bestVersion >= 0 ? getBestCpsScore(mode) : null;

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
      if (guardTimeoutRef.current) clearTimeout(guardTimeoutRef.current);
    };
  }, []);

  const finishRound = useCallback(() => {
    if (phaseRef.current !== "running") return;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const activeMode = modeRef.current;
    const totalTaps = tapsRef.current;
    const cps = Number((totalTaps / activeMode).toFixed(1));

    setRemainingSec(0);
    setFinalCps(cps);

    const recordBroken = saveBestCpsScore(activeMode, cps, totalTaps);
    setIsNewRecord(recordBroken);
    setBestVersion((v) => v + 1);

    setPhase("result");
    phaseRef.current = "result";

    // Brief tap guard so the final frantic click does not accidentally press "Play Again"
    setGuardButtons(true);
    if (guardTimeoutRef.current) clearTimeout(guardTimeoutRef.current);
    guardTimeoutRef.current = setTimeout(() => {
      setGuardButtons(false);
    }, 240);

    playCpsFinish(recordBroken);
  }, []);

  const startLoop = useCallback(() => {
    const tick = () => {
      if (phaseRef.current !== "running") return;
      const elapsedMs = performance.now() - startTimeRef.current;
      const totalMs = modeRef.current * 1000;
      const leftMs = Math.max(0, totalMs - elapsedMs);
      setRemainingSec(leftMs / 1000);

      if (leftMs <= 0) {
        finishRound();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [finishRound]);

  const spawnRipple = useCallback((clientX?: number, clientY?: number) => {
    let rx = 35 + Math.random() * 30;
    let ry = 35 + Math.random() * 30;
    if (
      typeof clientX === "number" &&
      typeof clientY === "number" &&
      padRef.current
    ) {
      const rect = padRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        rx = Math.max(10, Math.min(90, ((clientX - rect.left) / rect.width) * 100));
        ry = Math.max(12, Math.min(86, ((clientY - rect.top) / rect.height) * 100));
      }
    }
    const id = ++rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-10), { id, x: rx, y: ry }]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 520);
  }, []);

  const registerTap = useCallback(
    (clientX?: number, clientY?: number) => {
      const curPhase = phaseRef.current;
      if (curPhase === "result") return;

      if (curPhase === "idle") {
        startTimeRef.current = performance.now();
        tapsRef.current = 1;
        setTaps(1);
        setRemainingSec(modeRef.current);
        setIsNewRecord(false);
        setCopied(false);
        setPhase("running");
        phaseRef.current = "running";
        playTapPop(1);
        spawnRipple(clientX, clientY);
        setTapPulse(true);
        if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
        pulseTimeoutRef.current = setTimeout(() => setTapPulse(false), 75);
        startLoop();
        return;
      }

      if (curPhase === "running") {
        const elapsedMs = performance.now() - startTimeRef.current;
        if (elapsedMs >= modeRef.current * 1000) {
          finishRound();
          return;
        }
        const nextTaps = tapsRef.current + 1;
        tapsRef.current = nextTaps;
        setTaps(nextTaps);
        playTapPop(nextTaps);
        spawnRipple(clientX, clientY);
        setTapPulse(true);
        if (pulseTimeoutRef.current) clearTimeout(pulseTimeoutRef.current);
        pulseTimeoutRef.current = setTimeout(() => setTapPulse(false), 75);
      }
    },
    [finishRound, spawnRipple, startLoop]
  );

  const resetRound = useCallback(
    (targetMode?: CpsModeKey) => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (guardTimeoutRef.current) {
        clearTimeout(guardTimeoutRef.current);
        guardTimeoutRef.current = null;
      }
      const nextMode = targetMode ?? modeRef.current;
      setMode(nextMode);
      modeRef.current = nextMode;
      tapsRef.current = 0;
      setTaps(0);
      setRemainingSec(nextMode);
      setFinalCps(0);
      setIsNewRecord(false);
      setCopied(false);
      setRipples([]);
      setGuardButtons(false);
      setPhase("idle");
      phaseRef.current = "idle";
    },
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return;
      e.preventDefault();
      if (phaseRef.current === "result") {
        if (!guardButtons) {
          playClick();
          resetRound();
        }
      } else {
        registerTap();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [guardButtons, registerTap, resetRound]);

  const getRankInfo = (cps: number) => {
    if (cps < 4) {
      return {
        label: t.games.cps.rankTurtle,
        badgeClass: "border-zinc-200 bg-zinc-100 text-zinc-700",
      };
    }
    if (cps <= 6.4) {
      return {
        label: t.games.cps.rankGood,
        badgeClass: "border-sky-200 bg-sky-50 text-sky-700",
      };
    }
    if (cps <= 8.9) {
      return {
        label: t.games.cps.rankFast,
        badgeClass: "border-[#FF7A18]/35 bg-[#FFF3E8] text-[#EA6A0B]",
      };
    }
    return {
      label: t.games.cps.rankCyber,
      badgeClass: "border-amber-300 bg-amber-100 text-amber-800",
    };
  };

  const handleShare = async () => {
    playClick();
    const text = t.games.cps.shareTemplate(
      mode,
      taps,
      finalCps.toFixed(1)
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

  const goalTaps = TRACK_GOAL_TAPS[mode];
  const trackProgressPct = Math.min(100, Math.round((taps / goalTaps) * 100));
  const liveCps =
    phase === "running"
      ? Math.min(99.9, taps / Math.max(0.15, mode - remainingSec))
      : finalCps;
  const rocketActive = phase === "running" && taps > 0;
  const rank = getRankInfo(finalCps);

  return (
    <div className="flex flex-1 flex-col pb-12">
      <GameIntroBar
        title={t.games.cps.title}
        intro={t.games.cps.intro}
        rules={t.games.cps.rules}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
              <Trophy className="h-3.5 w-3.5 text-[#FF7A18]" />
              {t.games.cps.bestCpsLabel} ({mode}s):{" "}
              <strong className="text-[#EA6A0B] tabular-nums">
                {bestRecord
                  ? `${bestRecord.bestCps.toFixed(1)} ${t.games.cps.cpsUnit}`
                  : "—"}
              </strong>
            </span>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        {/* Mode Selector: 5s (default), 10s, 1s */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 rounded-2xl border border-[#ECE7DF] bg-white p-1 shadow-xs">
            <span className="px-2.5 text-xs font-bold text-[#71717A]">
              {t.games.cps.modeLabel}:
            </span>
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                disabled={phase === "running"}
                onClick={() => {
                  playClick();
                  resetRound(m);
                }}
                className={`min-h-[38px] rounded-xl px-3.5 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  mode === m
                    ? "bg-[#FF7A18] text-white shadow-xs"
                    : "text-[#52525B] hover:bg-[#FAF8F5] hover:text-[#18181B]"
                }`}
              >
                {m}s
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-3 rounded-2xl border border-[#ECE7DF] bg-white px-3.5 py-2 text-xs font-bold text-[#52525B] shadow-xs">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Timer className="h-3.5 w-3.5 text-[#FF7A18]" />
              {remainingSec.toFixed(2)}s
            </span>
            <span className="h-3.5 w-px bg-[#ECE7DF]" />
            <span className="inline-flex items-center gap-1 tabular-nums text-[#18181B]">
              <Gauge className="h-3.5 w-3.5 text-[#EA6A0B]" />
              {(phase === "idle" ? 0 : liveCps).toFixed(1)} {t.games.cps.cpsUnit}
            </span>
          </div>
        </div>

        {/* Race Track Bar at Top */}
        <div className="mb-4 rounded-2xl border border-[#ECE7DF] bg-white p-3.5 shadow-xs sm:p-4">
          <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[#71717A]">
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-[#FF7A18]" />
              {t.games.cps.tapsLabel}:{" "}
              <strong className="text-[#18181B] tabular-nums">{taps}</strong>
            </span>
            <span className="tabular-nums text-[#EA6A0B]">
              {trackProgressPct}%
            </span>
          </div>

          <div className="relative h-12 w-full overflow-hidden rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3 flex items-center">
            {/* Dashed road markings */}
            <div
              className="pointer-events-none absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 opacity-45"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, #D6CFC5 0 10px, transparent 10px 20px)",
              }}
            />

            {/* Progress fill track */}
            <div
              className="pointer-events-none absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#FFF3E8] to-[#FF7A18]/20 transition-all duration-100 ease-out"
              style={{ width: `${trackProgressPct}%` }}
            />

            {/* Finish checkered marker */}
            <div className="pointer-events-none absolute right-2 top-1.5 bottom-1.5 w-1.5 rounded-full bg-[#FF7A18]/30" />

            {/* Stylized SVG Rocket zooming left-to-right */}
            <div
              className="relative z-10 flex items-center transition-all duration-100 ease-out"
              style={{
                left: `calc(${trackProgressPct}% - ${trackProgressPct * 0.44}px)`,
              }}
            >
              {/* Subtle speed lines & puff sparks while tapping */}
              <div
                className={`mr-1 flex items-center gap-0.5 transition-opacity duration-150 ${
                  rocketActive ? "opacity-100" : "opacity-25"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full bg-[#F59E0B] ${
                    tapPulse ? "scale-150" : "scale-100"
                  } transition-transform`}
                />
                <span className="h-0.5 w-3 rounded-full bg-[#FDBA74]" />
              </div>

              <svg
                viewBox="0 0 64 36"
                className={`h-8 w-12 drop-shadow-xs transition-transform duration-75 ${
                  tapPulse ? "scale-110 -rotate-2" : "scale-100"
                }`}
                aria-hidden="true"
              >
                {/* Exhaust flame */}
                <path
                  d={
                    rocketActive
                      ? "M14 14 L1 18 L14 22 Z"
                      : "M14 15 L7 18 L14 21 Z"
                  }
                  fill="#F59E0B"
                />
                {/* Fins */}
                <path
                  d="M15 11 L9 4 L23 11 Z"
                  fill="#EA6A0B"
                  stroke="#18181B"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M15 25 L9 32 L23 25 Z"
                  fill="#EA6A0B"
                  stroke="#18181B"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                {/* Rocket hull */}
                <path
                  d="M16 10 C30 10, 44 12, 56 18 C44 24, 30 26, 16 26 L13 21 L13 15 Z"
                  fill="#FF7A18"
                  stroke="#18181B"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Nose cone */}
                <path
                  d="M44 13.4 C49 14.8, 53 16.4, 56 18 C53 19.6, 49 21.2, 44 22.6 Z"
                  fill="#18181B"
                />
                {/* Cockpit window */}
                <circle
                  cx="32"
                  cy="18"
                  r="4.2"
                  fill="#E0F2FE"
                  stroke="#18181B"
                  strokeWidth="1.8"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Tactile Tap Pad (Idle / Running) OR Result Screen */}
        {phase !== "result" ? (
          <div
            ref={padRef}
            role="button"
            tabIndex={0}
            onPointerDown={(e) => {
              if (e.pointerType === "mouse" && e.button !== 0) return;
              registerTap(e.clientX, e.clientY);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                registerTap();
              }
            }}
            className={`relative flex min-h-[220px] sm:min-h-[260px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border-2 p-6 text-center shadow-sm transition-transform duration-75 select-none cursor-pointer touch-manipulation ${
              phase === "idle"
                ? "border-[#EA6A0B] bg-gradient-to-br from-[#FF7A18] to-[#EA6A0B] text-white hover:brightness-105"
                : tapPulse
                ? "scale-[0.985] border-[#FF7A18] bg-[#FFF3E8] text-[#18181B]"
                : "border-[#FF7A18]/65 bg-white text-[#18181B]"
            }`}
            style={{ touchAction: "manipulation", WebkitUserSelect: "none" }}
          >
            {/* Floating "+1" ripple bursts on every tap */}
            {ripples.map((r) => (
              <span
                key={r.id}
                style={{ left: `${r.x}%`, top: `${r.y}%` }}
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 animate-ping font-[family-name:var(--font-fredoka)] text-xl font-extrabold text-[#FF7A18]"
              >
                +1
              </span>
            ))}

            {phase === "idle" ? (
              <>
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                  <MousePointerClick className="h-8 w-8 text-white" />
                </div>
                <h2 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold sm:text-3xl">
                  {t.games.cps.idleTitle}
                </h2>
                <p className="mt-1.5 text-sm font-medium text-white/90">
                  {t.games.cps.idleHint}
                </p>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-extrabold text-[#EA6A0B] tabular-nums">
                  <Timer className="h-3.5 w-3.5" />
                  {remainingSec.toFixed(2)}s
                </span>

                <div
                  className={`mt-3 font-[family-name:var(--font-fredoka)] text-6xl font-bold tracking-tight text-[#18181B] tabular-nums transition-transform duration-75 sm:text-7xl ${
                    tapPulse ? "scale-110 text-[#FF7A18]" : "scale-100"
                  }`}
                >
                  {taps}
                </div>
                <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#71717A]">
                  {t.games.cps.runningHint}
                </p>
              </>
            )}
          </div>
        ) : (
          /* Result Card */
          <div className="rounded-3xl border-2 border-[#ECE7DF] bg-white p-6 text-center shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {isNewRecord && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-extrabold text-[#EA6A0B]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.games.cps.newRecord}
                </span>
              )}
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-extrabold ${rank.badgeClass}`}
              >
                {rank.label}
              </span>
            </div>

            <div className="mt-4 font-[family-name:var(--font-fredoka)] text-5xl font-bold text-[#FF7A18] tabular-nums sm:text-6xl">
              {finalCps.toFixed(1)}{" "}
              <span className="text-xl font-bold text-[#EA6A0B] sm:text-2xl">
                {t.games.cps.cpsUnit}
              </span>
            </div>

            <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                <div className="text-[11px] font-bold text-[#71717A]">
                  {t.games.cps.totalTapsLabel}
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] tabular-nums">
                  {taps}
                </div>
              </div>

              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                <div className="text-[11px] font-bold text-[#71717A]">
                  {t.games.cps.modeLabel}
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] tabular-nums">
                  {mode}s
                </div>
              </div>

              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FFF3E8] p-3">
                <div className="text-[11px] font-bold text-[#EA6A0B]">
                  {t.games.cps.bestCpsLabel}
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#EA6A0B] tabular-nums">
                  {bestRecord ? bestRecord.bestCps.toFixed(1) : finalCps.toFixed(1)}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={guardButtons}
                onClick={() => {
                  playClick();
                  resetRound();
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#EA6A0B] cursor-pointer disabled:opacity-60"
              >
                <RotateCcw className="h-4 w-4" />
                {t.games.cps.playAgain}
              </button>

              <button
                type="button"
                disabled={guardButtons}
                onClick={handleShare}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#ECE7DF] bg-white px-5 py-2.5 text-sm font-bold text-[#18181B] transition-colors hover:border-[#FF7A18]/50 hover:bg-[#FFF3E8]/50 cursor-pointer disabled:opacity-60"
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
        )}

        <p className="mt-4 text-center text-xs font-medium text-[#71717A]">
          {t.games.cps.spaceHint}
        </p>
      </section>
    </div>
  );
}
