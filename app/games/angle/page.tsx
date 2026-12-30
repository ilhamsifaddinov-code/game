"use client";

import React, {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Check,
  Compass,
  RotateCcw,
  Share2,
  Trophy,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { GameIntroBar } from "@/components/GameIntroBar";
import {
  playClick,
  playRevealChime,
  playSliderTick,
  playWin,
} from "@/lib/sound";
import {
  getBestAngleScore,
  saveBestAngleScore,
  type AngleBestRecord,
} from "@/lib/storage";

interface AnglePuzzle {
  startDeg: number; // random orientation 0..359
  targetDeg: number; // 15..345
}

interface AngleResult {
  startDeg: number;
  targetDeg: number;
  guessDeg: number;
  diffDeg: number;
  points: number;
}

type AnglePhase = "guessing" | "revealed" | "summary";

const TOTAL_ROUNDS = 5;

function createDeck(): AnglePuzzle[] {
  return Array.from({ length: TOTAL_ROUNDS }).map(() => ({
    startDeg: Math.floor(Math.random() * 360),
    targetDeg: 15 + Math.floor(Math.random() * 331), // 15..345
  }));
}

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  sweepDeg: number
): string {
  const clamped = Math.max(0, Math.min(359.9, sweepDeg));
  if (clamped <= 0.1) return "";
  const p1 = polarToCartesian(cx, cy, r, startDeg);
  const p2 = polarToCartesian(cx, cy, r, startDeg + clamped);
  const largeArcFlag = clamped > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${p1.x} ${p1.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${p2.x} ${p2.y} Z`;
}

function describeArcStrokePath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  sweepDeg: number
): string {
  const clamped = Math.max(0, Math.min(359.9, sweepDeg));
  if (clamped <= 0.1) return "";
  const p1 = polarToCartesian(cx, cy, r, startDeg);
  const p2 = polarToCartesian(cx, cy, r, startDeg + clamped);
  const largeArcFlag = clamped > 180 ? 1 : 0;
  return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${p2.x} ${p2.y}`;
}

export default function AngleGamePage() {
  const { t } = useApp();

  const [deck, setDeck] = useState<AnglePuzzle[]>(() =>
    Array.from({ length: TOTAL_ROUNDS }).map((_, i) => ({
      startDeg: (i * 53 + 25) % 360,
      targetDeg: [65, 135, 220, 42, 295][i],
    }))
  );
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<AnglePhase>("guessing");
  const [guessDeg, setGuessDeg] = useState(90);
  const [results, setResults] = useState<AngleResult[]>([]);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestVersion, setBestVersion] = useState(0);
  const [copied, setCopied] = useState(false);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const bestRecord: AngleBestRecord | null =
    isClient && bestVersion >= 0 ? getBestAngleScore() : null;

  // Pick randomized puzzles on mount via rAF
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setDeck(createDeck());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const currentPuzzle = deck[roundIdx] ?? { startDeg: 30, targetDeg: 120 };

  const updateGuess = useCallback((nextVal: number, playSound = true) => {
    const clamped = Math.max(0, Math.min(360, Math.round(nextVal)));
    setGuessDeg(clamped);
    if (playSound) playSliderTick();
  }, []);

  const handleSubmit = () => {
    if (phase !== "guessing") return;
    const diff = Math.abs(guessDeg - currentPuzzle.targetDeg);
    const points = Math.max(0, Math.round(100 - Math.min(100, diff * 2.5)));

    const roundResult: AngleResult = {
      startDeg: currentPuzzle.startDeg,
      targetDeg: currentPuzzle.targetDeg,
      guessDeg,
      diffDeg: diff,
      points,
    };

    setResults((prev) => [...prev, roundResult]);
    setPhase("revealed");

    if (diff === 0) {
      playWin();
    } else {
      playRevealChime();
    }
  };

  const handleNext = () => {
    playClick();
    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      const total = results.reduce((s, r) => s + r.points, 0);
      const avgErr =
        results.reduce((s, r) => s + r.diffDeg, 0) / Math.max(results.length, 1);
      const newRec = saveBestAngleScore(total, Number(avgErr.toFixed(1)));
      setIsNewRecord(newRec);
      setBestVersion((v) => v + 1);
      if (newRec) playWin();
      setPhase("summary");
    } else {
      setRoundIdx((i) => i + 1);
      setGuessDeg(90);
      setPhase("guessing");
    }
  };

  const handleRestart = () => {
    playClick();
    setDeck(createDeck());
    setRoundIdx(0);
    setGuessDeg(90);
    setResults([]);
    setIsNewRecord(false);
    setCopied(false);
    setPhase("guessing");
  };

  const latestResult = results[results.length - 1];
  const totalScore = results.reduce((s, r) => s + r.points, 0);
  const avgDiff =
    results.length > 0
      ? (results.reduce((s, r) => s + r.diffDeg, 0) / results.length).toFixed(1)
      : "0.0";

  const getFeedbackMsg = (diff: number) => {
    if (diff === 0) return t.games.angle.exactHitMsg;
    if (diff <= 8) return t.games.angle.greatHitMsg;
    if (diff <= 20) return t.games.angle.goodHitMsg;
    return t.games.angle.offHitMsg;
  };

  const handleShare = async () => {
    playClick();
    const text = t.games.angle.shareTemplate(totalScore, avgDiff);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // SVG Protractor coordinates
  const CX = 160;
  const CY = 160;
  const R_RAY = 122;
  const R_TARGET_ARC = 64;
  const R_GUESS_ARC = 86;

  const ray1End = polarToCartesian(CX, CY, R_RAY, currentPuzzle.startDeg);
  const ray2End = polarToCartesian(
    CX,
    CY,
    R_RAY,
    currentPuzzle.startDeg + currentPuzzle.targetDeg
  );
  const guessRayEnd = polarToCartesian(
    CX,
    CY,
    R_RAY - 10,
    currentPuzzle.startDeg + guessDeg
  );

  return (
    <div className="flex flex-1 flex-col pb-12">
      <GameIntroBar
        title={t.games.angle.title}
        intro={t.games.angle.intro}
        rules={t.games.angle.rules}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
              <Trophy className="h-3.5 w-3.5 text-[#FF7A18]" />
              {t.games.angle.bestScoreLabel}:{" "}
              <strong className="text-[#EA6A0B] tabular-nums">
                {bestRecord ? `${bestRecord.bestScore}/500` : "—"}
              </strong>
            </span>
            {bestRecord && (
              <span className="inline-flex items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
                {t.games.angle.bestAvgErrorLabel}:{" "}
                <strong className="tabular-nums">
                  {bestRecord.bestAvgError}°
                </strong>
              </span>
            )}
          </div>
        }
      />

      <section className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#ECE7DF] bg-white p-5 shadow-sm sm:p-7">
          {phase !== "summary" ? (
            <>
              {/* Round Progress Pill */}
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF3E8] px-3 py-1.5 text-xs font-bold text-[#EA6A0B] tabular-nums">
                  <Compass className="h-4 w-4 text-[#FF7A18]" />
                  {t.games.angle.roundLabel(roundIdx + 1, TOTAL_ROUNDS)}
                </span>

                <span className="text-xs font-bold text-[#52525B] tabular-nums">
                  {t.games.angle.totalScoreLabel}:{" "}
                  <strong className="text-[#18181B]">{totalScore}</strong>
                </span>
              </div>

              {/* Circular Protractor SVG Stage */}
              <div className="mx-auto flex max-w-[300px] items-center justify-center sm:max-w-[320px]">
                <svg
                  viewBox="0 0 320 320"
                  className="h-auto w-full select-none"
                  aria-label="Angle estimator protractor"
                >
                  {/* Protractor outer circle */}
                  <circle
                    cx={CX}
                    cy={CY}
                    r={R_RAY + 16}
                    fill="#FAF8F5"
                    stroke="#ECE7DF"
                    strokeWidth="2"
                  />

                  {/* Subtle tick marks around perimeter every 15° */}
                  {Array.from({ length: 24 }).map((_, idx) => {
                    const deg = idx * 15;
                    const pOuter = polarToCartesian(CX, CY, R_RAY + 15, deg);
                    const pInner = polarToCartesian(
                      CX,
                      CY,
                      deg % 45 === 0 ? R_RAY + 4 : R_RAY + 9,
                      deg
                    );
                    return (
                      <line
                        key={idx}
                        x1={pInner.x}
                        y1={pInner.y}
                        x2={pOuter.x}
                        y2={pOuter.y}
                        stroke={deg % 45 === 0 ? "#D6CEC2" : "#E6E0D6"}
                        strokeWidth={deg % 45 === 0 ? "2" : "1.2"}
                      />
                    );
                  })}

                  {/* Soft Mandarin Orange Target Angle Sector & Arc */}
                  <path
                    d={describeSectorPath(
                      CX,
                      CY,
                      R_TARGET_ARC,
                      currentPuzzle.startDeg,
                      currentPuzzle.targetDeg
                    )}
                    fill="rgba(255, 122, 24, 0.22)"
                  />
                  <path
                    d={describeArcStrokePath(
                      CX,
                      CY,
                      R_TARGET_ARC,
                      currentPuzzle.startDeg,
                      currentPuzzle.targetDeg
                    )}
                    fill="none"
                    stroke="#FF7A18"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Revealed User Guess Overlay Arc & Ray */}
                  {phase === "revealed" && latestResult && (
                    <>
                      <path
                        d={describeArcStrokePath(
                          CX,
                          CY,
                          R_GUESS_ARC,
                          currentPuzzle.startDeg,
                          latestResult.guessDeg
                        )}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="4"
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                      />
                      <line
                        x1={CX}
                        y1={CY}
                        x2={guessRayEnd.x}
                        y2={guessRayEnd.y}
                        stroke="#10B981"
                        strokeWidth="3"
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {/* Two Crisp Dark Target Rays */}
                  <line
                    x1={CX}
                    y1={CY}
                    x2={ray1End.x}
                    y2={ray1End.y}
                    stroke="#18181B"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <line
                    x1={CX}
                    y1={CY}
                    x2={ray2End.x}
                    y2={ray2End.y}
                    stroke="#18181B"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />

                  {/* Vertex dot */}
                  <circle
                    cx={CX}
                    cy={CY}
                    r="6"
                    fill="#FF7A18"
                    stroke="#18181B"
                    strokeWidth="2.5"
                  />
                </svg>
              </div>

              {/* Controls / Reveal Feedback */}
              {phase === "guessing" ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] px-4 py-3">
                    <span className="text-sm font-semibold text-[#52525B]">
                      {t.games.angle.yourGuessLabel}:
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        max={360}
                        inputMode="numeric"
                        aria-label={t.games.angle.yourGuessLabel}
                        value={guessDeg}
                        onChange={(e) =>
                          updateGuess(
                            parseInt(e.target.value || "0", 10),
                            false
                          )
                        }
                        className="min-h-[44px] w-20 rounded-xl border border-[#ECE7DF] bg-white px-2 text-center font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#FF7A18] tabular-nums focus:border-[#FF7A18] focus:outline-none"
                      />
                      <span className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#FF7A18]">
                        °
                      </span>
                    </div>
                  </div>

                  {/* Smooth Range Slider */}
                  <div className="px-1">
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={guessDeg}
                      onChange={(e) =>
                        updateGuess(parseInt(e.target.value, 10), true)
                      }
                      aria-label={t.games.angle.yourGuessLabel}
                      className="h-3 w-full cursor-pointer appearance-none rounded-full bg-[#FFF3E8] accent-[#FF7A18]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] font-bold text-[#71717A] tabular-nums">
                      <span>0°</span>
                      <span>90°</span>
                      <span>180°</span>
                      <span>270°</span>
                      <span>360°</span>
                    </div>
                  </div>

                  {/* Fine-tune buttons (>= 44px touch targets) */}
                  <div className="grid grid-cols-4 gap-2">
                    {[-5, -1, 1, 5].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() => updateGuess(guessDeg + delta, true)}
                        className="min-h-[44px] rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] text-sm font-bold text-[#18181B] tabular-nums transition-colors hover:border-[#FF7A18]/40 hover:bg-[#FFF3E8] hover:text-[#EA6A0B] active:scale-95 cursor-pointer"
                      >
                        {delta > 0 ? `+${delta}°` : `${delta}°`}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="min-h-[50px] w-full rounded-2xl bg-[#FF7A18] px-6 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#EA6A0B] active:scale-[0.99] cursor-pointer"
                  >
                    {t.games.angle.checkBtn}
                  </button>
                </div>
              ) : (
                latestResult && (
                  <div className="mt-4 space-y-4">
                    <div className="text-center">
                      <p className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#18181B]">
                        {getFeedbackMsg(latestResult.diffDeg)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <div className="rounded-2xl border border-[#ECE7DF] bg-[#FFF8F1] p-3 text-center">
                        <div className="text-[11px] font-semibold text-[#71717A]">
                          {t.games.angle.actualLabel}
                        </div>
                        <div className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#EA6A0B] tabular-nums">
                          {latestResult.targetDeg}°
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#ECE7DF] bg-emerald-50/70 p-3 text-center">
                        <div className="text-[11px] font-semibold text-[#71717A]">
                          {t.games.angle.guessLabel}
                        </div>
                        <div className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-emerald-700 tabular-nums">
                          {latestResult.guessDeg}°
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3 text-center">
                        <div className="text-[11px] font-semibold text-[#71717A]">
                          {t.games.angle.diffLabel}
                        </div>
                        <div className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#18181B] tabular-nums">
                          {latestResult.diffDeg}°
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3 text-center">
                        <div className="text-[11px] font-semibold text-[#71717A]">
                          {t.games.angle.pointsLabel}
                        </div>
                        <div className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#FF7A18] tabular-nums">
                          +{latestResult.points}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      className="min-h-[50px] w-full rounded-2xl bg-[#FF7A18] px-6 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#EA6A0B] active:scale-[0.99] cursor-pointer"
                    >
                      {roundIdx + 1 >= TOTAL_ROUNDS
                        ? t.games.angle.finishBtn
                        : t.games.angle.nextBtn}
                    </button>
                  </div>
                )
              )}
            </>
          ) : (
            /* Round 5 Summary */
            <div className="text-center">
              {isNewRecord && (
                <span className="mb-2 inline-block rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-bold text-[#EA6A0B]">
                  🏆 {t.games.angle.newRecord}
                </span>
              )}

              <h2 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] sm:text-3xl">
                {t.games.angle.summaryTitle}
              </h2>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#ECE7DF] bg-[#FFF8F1] p-4">
                  <div className="text-xs font-semibold text-[#71717A]">
                    {t.games.angle.totalScoreLabel}
                  </div>
                  <div className="mt-1 font-[family-name:var(--font-fredoka)] text-3xl font-bold text-[#EA6A0B] tabular-nums">
                    {totalScore}{" "}
                    <span className="text-lg text-[#71717A]">/ 500</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-4">
                  <div className="text-xs font-semibold text-[#71717A]">
                    {t.games.angle.avgErrorLabel}
                  </div>
                  <div className="mt-1 font-[family-name:var(--font-fredoka)] text-3xl font-bold text-[#18181B] tabular-nums">
                    {avgDiff}°
                  </div>
                </div>
              </div>

              {/* 5-round breakdown */}
              <div className="mt-4 space-y-2 text-left">
                {results.map((r, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3.5 py-2.5 text-xs font-bold tabular-nums sm:text-sm"
                  >
                    <span className="text-[#52525B]">#{idx + 1}</span>
                    <span className="text-[#18181B]">
                      {t.games.angle.actualLabel}: {r.targetDeg}°
                    </span>
                    <span className="text-emerald-700">
                      {t.games.angle.guessLabel}: {r.guessDeg}°
                    </span>
                    <span className="text-[#71717A]">±{r.diffDeg}°</span>
                    <span className="text-[#EA6A0B]">+{r.points}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#EA6A0B] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.games.angle.playAgain}</span>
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
        </div>
      </section>
    </div>
  );
}
