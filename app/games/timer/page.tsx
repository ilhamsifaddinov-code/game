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
  Play,
  RotateCcw,
  Share2,
  Shuffle,
  Square,
  Trophy,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { GameIntroBar } from "@/components/GameIntroBar";
import { playClick, playStart, playStop, playWin } from "@/lib/sound";
import {
  getBestTimerScore,
  saveBestTimerScore,
  type TimerBestRecord,
  type TimerModeKey,
} from "@/lib/storage";

type TimerPhase = "idle" | "running" | "result";

const CONFETTI_PIECES = [
  { left: "10%", delay: "0ms", color: "#FF7A18" },
  { left: "22%", delay: "60ms", color: "#FDBA74" },
  { left: "34%", delay: "120ms", color: "#EA6A0B" },
  { left: "46%", delay: "40ms", color: "#18181B" },
  { left: "58%", delay: "90ms", color: "#FF7A18" },
  { left: "70%", delay: "140ms", color: "#FB923C" },
  { left: "82%", delay: "20ms", color: "#F59E0B" },
  { left: "90%", delay: "110ms", color: "#EA6A0B" },
];

function pickRandomTarget(): number {
  // Picks between 3.00s and 15.00s in 0.50s increments (e.g., 4.50, 7.00, 12.50)
  const steps = Math.floor(Math.random() * 25); // 0..24
  return 3 + steps * 0.5;
}

export default function TimerGamePage() {
  const { t } = useApp();
  const [mode, setMode] = useState<TimerModeKey>(5);
  const [randomTarget, setRandomTarget] = useState<number>(7.5);
  const [phase, setPhase] = useState<TimerPhase>("idle");
  const [finalTime, setFinalTime] = useState<number | null>(null);
  const [bestVersion, setBestVersion] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [copied, setCopied] = useState(false);

  const startTimeRef = useRef<number>(0);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Pick a fresh random target on first client mount via rAF
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setRandomTarget(pickRandomTarget());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const targetSeconds = mode === "random" ? randomTarget : mode;

  const bestRecord: TimerBestRecord | null =
    isClient && bestVersion >= 0 ? getBestTimerScore(mode) : null;

  const stopTimer = useCallback(() => {
    const now = performance.now();
    const actual = (now - startTimeRef.current) / 1000;
    const diff = actual - targetSeconds;
    const accuracy = Math.max(0, 100 - (Math.abs(diff) / targetSeconds) * 100);

    setFinalTime(actual);
    setPhase("result");

    const record: TimerBestRecord = {
      accuracy,
      actualSeconds: actual,
      targetSeconds,
      diffSeconds: diff,
      updatedAt: Date.now(),
    };
    const beatBest = saveBestTimerScore(mode, record);
    setIsNewRecord(beatBest);
    setBestVersion((v) => v + 1);

    if (accuracy >= 97) {
      playWin();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1600);
    } else {
      playStop();
    }
  }, [mode, targetSeconds]);

  const startTimer = useCallback(() => {
    setShowConfetti(false);
    setIsNewRecord(false);
    setCopied(false);
    setFinalTime(null);
    startTimeRef.current = performance.now();
    setPhase("running");
    playStart();
  }, []);

  const resetTimer = useCallback(() => {
    playClick();
    if (mode === "random") {
      setRandomTarget(pickRandomTarget());
    }
    setPhase("idle");
    setFinalTime(null);
    setIsNewRecord(false);
    setShowConfetti(false);
    setCopied(false);
  }, [mode]);

  const handleModeChange = (nextMode: TimerModeKey) => {
    if (phase === "running") return;
    playClick();
    setMode(nextMode);
    if (nextMode === "random") {
      setRandomTarget(pickRandomTarget());
    }
    setPhase("idle");
    setFinalTime(null);
    setIsNewRecord(false);
    setShowConfetti(false);
    setCopied(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      e.preventDefault();

      if (phase === "idle") {
        startTimer();
      } else if (phase === "running") {
        stopTimer();
      } else if (phase === "result") {
        resetTimer();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, startTimer, stopTimer, resetTimer]);

  const accuracy =
    finalTime !== null
      ? Math.max(0, 100 - (Math.abs(finalTime - targetSeconds) / targetSeconds) * 100)
      : 0;
  const diff = finalTime !== null ? finalTime - targetSeconds : 0;
  const formattedDiff = `${diff >= 0 ? "+" : "-"}${Math.abs(diff).toFixed(2)}s`;

  const getFeedback = () => {
    if (accuracy >= 99) return t.games.timer.feedbackPerfect;
    if (accuracy >= 97) return t.games.timer.feedbackGreat;
    if (accuracy >= 90) return t.games.timer.feedbackClose;
    return t.games.timer.feedbackOff;
  };

  const handleShare = async () => {
    if (finalTime === null) return;
    playClick();
    const text = t.games.timer.shareTemplate(
      targetSeconds.toFixed(2),
      finalTime.toFixed(2),
      accuracy.toFixed(1)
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
        title={t.games.timer.title}
        intro={t.games.timer.intro}
        rules={t.games.timer.rules}
        rightSlot={
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-xs font-semibold text-[#18181B] shadow-xs">
            <Trophy className="h-4 w-4 text-[#FF7A18]" />
            <span>{t.games.timer.bestScoreLabel}:</span>
            <span className="font-bold text-[#EA6A0B] tabular-nums">
              {bestRecord
                ? `${bestRecord.accuracy.toFixed(1)}% (${bestRecord.actualSeconds.toFixed(2)}s)`
                : t.games.timer.noBestYet}
            </span>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#ECE7DF] bg-white p-5 shadow-sm sm:p-8">
          {/* Mandarin confetti burst on >= 97% */}
          {showConfetti && (
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-20 h-40 overflow-hidden"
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

          {/* Mode Toggle: 5.00s | 10.00s | Random */}
          <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              {t.games.timer.modeLabel}:
            </span>
            {([5, 10] as const).map((m) => (
              <button
                key={m}
                type="button"
                disabled={phase === "running"}
                onClick={() => handleModeChange(m)}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold tabular-nums transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
                  mode === m
                    ? "bg-[#FF7A18] text-white shadow-xs"
                    : "border border-[#ECE7DF] bg-[#FAF8F5] text-[#52525B] hover:border-[#FF7A18]/40 hover:text-[#18181B]"
                }`}
              >
                {m}.00s
              </button>
            ))}

            <button
              type="button"
              disabled={phase === "running"}
              onClick={() => handleModeChange("random")}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
                mode === "random"
                  ? "bg-[#FF7A18] text-white shadow-xs"
                  : "border border-[#ECE7DF] bg-[#FAF8F5] text-[#52525B] hover:border-[#FF7A18]/40 hover:text-[#18181B]"
              }`}
            >
              <Shuffle className="h-4 w-4" />
              <span>{t.games.timer.modeRandom}</span>
            </button>
          </div>

          {/* Target Prompt Banner (always clearly states what time to hit — especially for Random) */}
          <div className="mb-6 rounded-2xl border border-[#FFE1C7] bg-[#FFF8F1] px-4 py-3 text-center">
            <div className="inline-flex items-center gap-2 font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B] sm:text-xl">
              <Clock className="h-5 w-5 text-[#FF7A18]" />
              <span className="tabular-nums">
                {t.games.timer.targetPrompt(targetSeconds.toFixed(2))}
              </span>
            </div>
            {mode === "random" && (
              <p className="mt-0.5 text-xs font-medium text-[#EA6A0B]">
                {t.games.timer.newTargetHint}
              </p>
            )}
          </div>

          {/* Clean Blind Timer Stage (ZERO progress ring, ZERO elapsed clock while running) */}
          <div
            onClick={() => {
              if (phase === "idle") startTimer();
              else if (phase === "running") stopTimer();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (phase === "idle") startTimer();
                else if (phase === "running") stopTimer();
              }
            }}
            aria-label={
              phase === "running" ? t.games.timer.stop : t.games.timer.start
            }
            className={`mx-auto flex min-h-[190px] max-w-md flex-col items-center justify-center rounded-3xl border-2 border-dashed p-6 text-center transition-all select-none ${
              phase === "running"
                ? "border-[#FF7A18] bg-[#FFF8F1] cursor-pointer active:scale-[0.99]"
                : phase === "idle"
                ? "border-[#ECE7DF] bg-[#FAF8F5] hover:border-[#FF7A18]/50 cursor-pointer active:scale-[0.99]"
                : "border-[#ECE7DF] bg-[#FAF8F5]"
            }`}
          >
            {phase === "idle" && (
              <div className="flex flex-col items-center">
                <span className="font-[family-name:var(--font-fredoka)] text-5xl font-bold tracking-tight text-[#18181B] tabular-nums sm:text-6xl">
                  {targetSeconds.toFixed(2)}
                  <span className="text-2xl text-[#FF7A18]">s</span>
                </span>
                <p className="mt-3 text-sm font-medium text-[#52525B]">
                  {t.games.timer.readyHint}
                </p>
              </div>
            )}

            {phase === "running" && (
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#FF7A18] animate-ping" />
                  <span className="font-[family-name:var(--font-fredoka)] text-3xl font-bold text-[#EA6A0B] sm:text-4xl">
                    {t.games.timer.runningTitle}
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold text-[#52525B]">
                  {t.games.timer.runningHiddenHint}
                </p>
              </div>
            )}

            {phase === "result" && finalTime !== null && (
              <div className="flex flex-col items-center">
                {isNewRecord && (
                  <span className="mb-2 rounded-full bg-[#FFF3E8] px-3 py-0.5 text-xs font-bold text-[#EA6A0B]">
                    🏆 {t.games.timer.newRecord}
                  </span>
                )}
                <span className="font-[family-name:var(--font-fredoka)] text-5xl font-bold tracking-tight text-[#18181B] tabular-nums sm:text-6xl">
                  {finalTime.toFixed(2)}
                  <span className="text-2xl text-[#FF7A18]">s</span>
                </span>
                <p className="mt-2.5 text-sm font-medium text-[#52525B]">
                  {getFeedback()}
                </p>
              </div>
            )}
          </div>

          {/* Result Metrics */}
          {phase === "result" && finalTime !== null && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3.5 text-center">
                <div className="text-xs font-semibold text-[#71717A]">
                  {t.games.timer.accuracyLabel}
                </div>
                <div
                  className={`mt-1 font-[family-name:var(--font-fredoka)] text-2xl font-bold tabular-nums ${
                    accuracy >= 97 ? "text-emerald-600" : "text-[#FF7A18]"
                  }`}
                >
                  {accuracy.toFixed(1)}%
                </div>
              </div>

              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3.5 text-center">
                <div className="text-xs font-semibold text-[#71717A]">
                  {t.games.timer.diffLabel}
                </div>
                <div
                  className={`mt-1 font-[family-name:var(--font-fredoka)] text-2xl font-bold tabular-nums ${
                    Math.abs(diff) <= 0.2 ? "text-emerald-600" : "text-[#18181B]"
                  }`}
                >
                  {formattedDiff}
                </div>
              </div>
            </div>
          )}

          {/* Primary Action Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {phase === "idle" && (
              <button
                type="button"
                onClick={startTimer}
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-6 py-3.5 text-base font-bold text-white shadow-sm transition-all hover:bg-[#EA6A0B] active:scale-[0.98] cursor-pointer"
              >
                <Play className="h-5 w-5 fill-current" />
                {t.games.timer.start}
              </button>
            )}

            {phase === "running" && (
              <button
                type="button"
                onClick={stopTimer}
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#18181B] px-6 py-3.5 text-base font-bold text-white shadow-sm transition-all hover:bg-[#27272A] active:scale-[0.98] cursor-pointer"
              >
                <Square className="h-5 w-5 fill-current" />
                {t.games.timer.stop}
              </button>
            )}

            {phase === "result" && (
              <>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-5 py-3 text-base font-bold text-white shadow-sm transition-all hover:bg-[#EA6A0B] active:scale-[0.98] cursor-pointer"
                >
                  <RotateCcw className="h-5 w-5" />
                  {t.games.timer.retry}
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] px-5 py-3 text-base font-bold text-[#18181B] transition-all hover:border-[#FF7A18]/40 hover:bg-[#FFF3E8] hover:text-[#EA6A0B] active:scale-[0.98] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-5 w-5 text-emerald-600" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Share2 className="h-5 w-5" />
                      {t.share}
                    </>
                  )}
                </button>
              </>
            )}
          </div>

          <p className="mt-3 text-center text-xs text-[#71717A]">
            {t.games.timer.spaceHint}
          </p>
        </div>
      </section>
    </div>
  );
}
