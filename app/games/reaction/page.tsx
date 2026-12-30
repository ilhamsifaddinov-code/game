"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AlertTriangle,
  Check,
  RotateCcw,
  Share2,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { GameIntroBar } from "@/components/GameIntroBar";
import {
  playClick,
  playErrorBuzz,
  playGreenSignal,
  playWin,
} from "@/lib/sound";
import {
  getBestReactionScore,
  saveBestReactionScore,
  type ReactionBestRecord,
} from "@/lib/storage";

type ReactionPhase =
  | "idle"
  | "waiting"
  | "too_early"
  | "go"
  | "result"
  | "summary";

const TOTAL_ROUNDS = 5;

export default function ReactionGamePage() {
  const { t } = useApp();
  const [phase, setPhase] = useState<ReactionPhase>("idle");
  const [attempts, setAttempts] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestVersion, setBestVersion] = useState(0);
  const [copied, setCopied] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const goStartRef = useRef<number>(0);
  const phaseRef = useRef<ReactionPhase>("idle");
  const attemptsRef = useRef<number[]>([]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const bestRecord: ReactionBestRecord | null =
    isClient && bestVersion >= 0 ? getBestReactionScore() : null;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const startWaiting = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    playClick();
    setPhase("waiting");
    phaseRef.current = "waiting";

    const delayMs = 1800 + Math.random() * 3000; // 1.8s to 4.8s
    timeoutRef.current = setTimeout(() => {
      goStartRef.current = performance.now();
      setPhase("go");
      phaseRef.current = "go";
      playGreenSignal();
    }, delayMs);
  }, []);

  const resetAll = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    playClick();
    setAttempts([]);
    attemptsRef.current = [];
    setLastMs(null);
    setIsNewRecord(false);
    setCopied(false);
    setPhase("idle");
    phaseRef.current = "idle";
  }, []);

  const handleStageAction = useCallback(() => {
    const curPhase = phaseRef.current;

    if (curPhase === "idle" || curPhase === "too_early" || curPhase === "result") {
      startWaiting();
      return;
    }

    if (curPhase === "waiting") {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      playErrorBuzz();
      setPhase("too_early");
      phaseRef.current = "too_early";
      return;
    }

    if (curPhase === "go") {
      const reactionMs = Math.max(
        1,
        Math.round(performance.now() - goStartRef.current)
      );
      setLastMs(reactionMs);

      const nextAttempts = [...attemptsRef.current, reactionMs];
      attemptsRef.current = nextAttempts;
      setAttempts(nextAttempts);

      const singleSave = saveBestReactionScore({ singleMs: reactionMs });
      let recordBroken = singleSave.newSingle;

      if (nextAttempts.length >= TOTAL_ROUNDS) {
        const avg = Math.round(
          nextAttempts.reduce((sum, v) => sum + v, 0) / nextAttempts.length
        );
        const avgSave = saveBestReactionScore({ avgMs: avg });
        if (avgSave.newAvg) recordBroken = true;
        setIsNewRecord(recordBroken);
        setBestVersion((v) => v + 1);
        setPhase("summary");
        phaseRef.current = "summary";
        if (recordBroken) {
          playWin();
        } else {
          playClick();
        }
      } else {
        setIsNewRecord(recordBroken);
        setBestVersion((v) => v + 1);
        setPhase("result");
        phaseRef.current = "result";
        if (recordBroken) {
          playWin();
        } else {
          playClick();
        }
      }
    }
  }, [startWaiting]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      e.preventDefault();
      if (phaseRef.current === "summary") {
        resetAll();
      } else {
        handleStageAction();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleStageAction, resetAll]);

  const getRankMessage = (ms: number) => {
    if (ms < 180) return t.games.reaction.rankCheetah;
    if (ms <= 249) return t.games.reaction.rankFast;
    if (ms <= 320) return t.games.reaction.rankHuman;
    return t.games.reaction.rankSleepy;
  };

  const avgMs =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, v) => s + v, 0) / attempts.length)
      : 0;
  const bestInRound = attempts.length > 0 ? Math.min(...attempts) : 0;

  const handleShare = async () => {
    playClick();
    const text = t.games.reaction.shareTemplate(avgMs, bestInRound);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const stageColorClasses =
    phase === "idle"
      ? "bg-[#FF7A18] hover:bg-[#EA6A0B] text-white border-[#EA6A0B]"
      : phase === "waiting"
      ? "bg-gradient-to-br from-rose-500 to-amber-600 text-white border-rose-600"
      : phase === "too_early"
      ? "bg-amber-100 text-[#18181B] border-amber-300"
      : phase === "go"
      ? "bg-emerald-500 text-white border-emerald-600"
      : "bg-white text-[#18181B] border-[#ECE7DF]";

  return (
    <div className="flex flex-1 flex-col pb-12">
      <GameIntroBar
        title={t.games.reaction.title}
        intro={t.games.reaction.intro}
        rules={t.games.reaction.rules}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
              <Zap className="h-3.5 w-3.5 text-[#FF7A18]" />
              {t.games.reaction.bestSingleLabel}:{" "}
              <strong className="text-[#EA6A0B] tabular-nums">
                {bestRecord?.bestSingleMs ? `${bestRecord.bestSingleMs} ms` : "—"}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
              <Trophy className="h-3.5 w-3.5 text-[#FF7A18]" />
              {t.games.reaction.bestAvgLabel}:{" "}
              <strong className="text-[#EA6A0B] tabular-nums">
                {bestRecord?.bestAvgMs ? `${bestRecord.bestAvgMs} ms` : "—"}
              </strong>
            </span>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        {/* 5-Attempt Progress Strip */}
        <div className="mb-3 grid grid-cols-5 gap-2">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => {
            const val = attempts[idx];
            const isCurrent =
              phase !== "summary" && idx === attempts.length;
            return (
              <div
                key={idx}
                className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors ${
                  val !== undefined
                    ? "border-[#FF7A18]/40 bg-[#FFF3E8]"
                    : isCurrent
                    ? "border-[#FF7A18] bg-white"
                    : "border-[#ECE7DF] bg-white/60"
                }`}
              >
                <span className="text-[10px] font-bold text-[#71717A]">
                  #{idx + 1}
                </span>
                <span className="text-xs font-extrabold text-[#18181B] tabular-nums sm:text-sm">
                  {val !== undefined ? `${val} ms` : "—"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Full-Card Clickable/Tappable Stage */}
        {phase !== "summary" ? (
          <div
            role="button"
            tabIndex={0}
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === "mouse") return;
              handleStageAction();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleStageAction();
            }}
            className={`flex min-h-[300px] sm:min-h-[340px] w-full flex-col items-center justify-center rounded-3xl border-2 p-6 text-center shadow-sm transition-colors duration-100 select-none cursor-pointer touch-manipulation active:scale-[0.995] ${stageColorClasses}`}
          >
            {phase === "idle" && (
              <>
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
                  <Zap className="h-9 w-9 text-white fill-white" />
                </div>
                <h2 className="font-[family-name:var(--font-fredoka)] text-3xl font-bold sm:text-4xl">
                  {t.games.reaction.idleTitle}
                </h2>
                <p className="mt-2 text-sm font-medium text-white/90">
                  {t.games.reaction.idleHint}
                </p>
              </>
            )}

            {phase === "waiting" && (
              <>
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
                  <Timer className="h-9 w-9 animate-pulse text-white" />
                </div>
                <h2 className="font-[family-name:var(--font-fredoka)] text-3xl font-bold sm:text-4xl">
                  {t.games.reaction.waitingTitle}
                </h2>
                <p className="mt-2 text-sm font-semibold text-white/90">
                  {t.games.reaction.waitingHint}
                </p>
              </>
            )}

            {phase === "too_early" && (
              <>
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-200 text-amber-800">
                  <AlertTriangle className="h-9 w-9" />
                </div>
                <h2 className="font-[family-name:var(--font-fredoka)] text-3xl font-bold text-[#18181B] sm:text-4xl">
                  {t.games.reaction.tooEarlyTitle}
                </h2>
                <p className="mt-2 text-sm font-medium text-[#52525B]">
                  {t.games.reaction.tooEarlyHint}
                </p>
              </>
            )}

            {phase === "go" && (
              <>
                <div className="mb-3 text-5xl">⚡</div>
                <h2 className="font-[family-name:var(--font-fredoka)] text-4xl font-bold tracking-wide sm:text-5xl">
                  {t.games.reaction.goTitle}
                </h2>
              </>
            )}

            {phase === "result" && lastMs !== null && (
              <>
                {isNewRecord && (
                  <span className="mb-2 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-bold text-[#EA6A0B]">
                    🏆 {t.games.reaction.newRecord}
                  </span>
                )}
                <span className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
                  {t.games.reaction.attemptLabel(attempts.length, TOTAL_ROUNDS)}
                </span>
                <div className="mt-1 font-[family-name:var(--font-fredoka)] text-5xl font-bold text-[#18181B] tabular-nums sm:text-6xl">
                  {lastMs} <span className="text-2xl text-[#FF7A18]">ms</span>
                </div>
                <p className="mt-2 text-base font-bold text-[#EA6A0B]">
                  {getRankMessage(lastMs)}
                </p>
                <p className="mt-4 text-xs font-medium text-[#71717A]">
                  {t.games.reaction.resultNextHint}
                </p>
              </>
            )}
          </div>
        ) : (
          /* 5-Round Summary Card */
          <div className="flex flex-col items-center rounded-3xl border border-[#ECE7DF] bg-white p-6 text-center shadow-sm sm:p-8">
            {isNewRecord && (
              <span className="mb-2 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-bold text-[#EA6A0B]">
                🏆 {t.games.reaction.newRecord}
              </span>
            )}
            <span className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
              {t.games.reaction.avgLabel}
            </span>
            <div className="mt-1 font-[family-name:var(--font-fredoka)] text-5xl font-bold text-[#18181B] tabular-nums sm:text-6xl">
              {avgMs} <span className="text-2xl text-[#FF7A18]">ms</span>
            </div>
            <p className="mt-2 text-base font-bold text-[#EA6A0B]">
              {getRankMessage(avgMs)}
            </p>

            <div className="mt-5 grid w-full max-w-sm grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                <div className="text-xs font-semibold text-[#71717A]">
                  {t.games.reaction.bestSingleLabel}
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#18181B] tabular-nums">
                  {bestInRound} ms
                </div>
              </div>
              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                <div className="text-xs font-semibold text-[#71717A]">
                  {t.games.reaction.bestAvgLabel}
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#EA6A0B] tabular-nums">
                  {bestRecord?.bestAvgMs ?? avgMs} ms
                </div>
              </div>
            </div>

            <div className="mt-6 flex w-full max-w-sm flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#EA6A0B] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.games.reaction.playAgain}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] px-5 py-3 text-sm font-bold text-[#18181B] transition-colors hover:bg-[#FFF3E8] cursor-pointer"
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

        <p className="mt-3 text-center text-xs text-[#71717A]">
          {t.games.reaction.spaceHint}
        </p>
      </section>
    </div>
  );
}
