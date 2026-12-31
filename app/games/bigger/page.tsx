"use client";

import React, {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Share2,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { GameIntroBar } from "@/components/GameIntroBar";
import {
  BIGGER_ITEMS,
  pickRoundPairs,
  type BiggerItemId,
  type BiggerItemSpec,
  type BiggerPairDef,
} from "@/lib/biggerData";
import { playClick, playRevealChime, playSliderTick, playWin } from "@/lib/sound";
import {
  getBestBiggerScore,
  saveBestBiggerScore,
  type BiggerBestRecord,
} from "@/lib/storage";

type StepPhase = "step1_pick" | "step2_scale" | "step3_reveal" | "summary";

interface RoundResult {
  pair: BiggerPairDef;
  pickedSide: "a" | "b";
  pickedCorrectBigger: boolean;
  guessScale: number;
  trueRatio: number;
  accuracy: number;
  points: number;
}

const TOTAL_ROUNDS = 5;

function formatMeters(val: number): string {
  return Number.isInteger(val) ? `${val} m` : `${val.toFixed(val < 10 ? 2 : 1)} m`;
}

function SilhouetteSvg({
  item,
  variant,
  className = "",
  style,
}: {
  item: BiggerItemSpec;
  variant: "black" | "ghost";
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox={`0 0 ${item.vbWidth} ${item.vbHeight}`}
      preserveAspectRatio="xMidYMid meet"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d={item.pathD}
        fillRule="evenodd"
        fill={variant === "ghost" ? "rgba(255, 122, 24, 0.14)" : "#18181B"}
        stroke={variant === "ghost" ? "#FF7A18" : "none"}
        strokeWidth={variant === "ghost" ? 2.2 : 0}
        strokeDasharray={variant === "ghost" ? "6 4" : undefined}
        vectorEffect={variant === "ghost" ? "non-scaling-stroke" : undefined}
      />
    </svg>
  );
}

export default function BiggerGamePage() {
  const { t } = useApp();
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="flex flex-1 flex-col pb-12" style={{ touchAction: "pan-y" }}>
        <GameIntroBar
          title={t.games.bigger.title}
          intro={t.games.bigger.intro}
          rules={t.games.bigger.rules}
        />
        <section className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <div className="min-h-[380px] rounded-3xl border border-[#ECE7DF] bg-white p-6 shadow-sm" />
        </section>
      </div>
    );
  }

  return <BiggerGameClient />;
}

function BiggerGameClient() {
  const { t } = useApp();
  const [pairs, setPairs] = useState<BiggerPairDef[]>(() => pickRoundPairs(TOTAL_ROUNDS));
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<StepPhase>("step1_pick");
  const [pickedSide, setPickedSide] = useState<"a" | "b">("a");
  const [guessScale, setGuessScale] = useState<number>(1.8);
  const [revealAnimate, setRevealAnimate] = useState(false);
  const [history, setHistory] = useState<RoundResult[]>([]);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestVersion, setBestVersion] = useState(0);
  const [copied, setCopied] = useState(false);

  const bestRecord: BiggerBestRecord | null =
    bestVersion >= 0 ? getBestBiggerScore() : null;

  const getItemName = useCallback(
    (id: BiggerItemId) => t.games.bigger.items[id],
    [t]
  );

  const currentPair = pairs[roundIdx] ?? pairs[0];
  const itemA = BIGGER_ITEMS[currentPair.a];
  const itemB = BIGGER_ITEMS[currentPair.b];
  const isLengthMode = itemA.measure === "length";

  const refItem = pickedSide === "a" ? itemB : itemA;
  const selItem = pickedSide === "a" ? itemA : itemB;
  const trueRatio = selItem.value / refItem.value;
  const pickedCorrectBigger = selItem.value >= refItem.value;

  // Trigger smooth reveal animation slightly after entering Step 3
  useEffect(() => {
    if (phase !== "step3_reveal") {
      return;
    }
    const raf = requestAnimationFrame(() => {
      setRevealAnimate(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const handleStep1Pick = (side: "a" | "b") => {
    playClick();
    setPickedSide(side);
    setGuessScale(1.6);
    setRevealAnimate(false);
    setPhase("step2_scale");
  };

  const updateSlider = (next: number) => {
    const clamped = Math.max(0.5, Math.min(6.5, Number(next.toFixed(2))));
    if (clamped !== guessScale) {
      playSliderTick();
      setGuessScale(clamped);
    }
  };

  const handleReady = () => {
    // Symmetric log-ratio accuracy
    const logErr = Math.abs(Math.log(Math.max(0.05, guessScale) / trueRatio));
    const baseAcc = Math.max(0, Math.min(100, Math.round(100 * Math.exp(-logErr * 1.45))));
    const points = pickedCorrectBigger
      ? baseAcc
      : Math.max(0, baseAcc - 25);

    const entry: RoundResult = {
      pair: currentPair,
      pickedSide,
      pickedCorrectBigger,
      guessScale,
      trueRatio,
      accuracy: baseAcc,
      points,
    };

    setHistory((prev) => [...prev, entry]);
    setRevealAnimate(false);
    setPhase("step3_reveal");

    if (points >= 90) {
      playWin();
    } else {
      playRevealChime();
    }
  };

  const handleNext = () => {
    playClick();
    if (roundIdx + 1 >= TOTAL_ROUNDS) {
      const totalPts = history.reduce((sum, r) => sum + r.points, 0);
      const avgAcc =
        history.length > 0
          ? Math.round(
              history.reduce((sum, r) => sum + r.accuracy, 0) / history.length
            )
          : 0;
      const recordBroken = saveBestBiggerScore(totalPts, avgAcc);
      setIsNewRecord(recordBroken);
      setBestVersion((v) => v + 1);
      setPhase("summary");
      if (recordBroken) playWin();
    } else {
      setRoundIdx((i) => i + 1);
      setRevealAnimate(false);
      setPhase("step1_pick");
    }
  };

  const restartGame = () => {
    playClick();
    setPairs(pickRoundPairs(TOTAL_ROUNDS));
    setRoundIdx(0);
    setPickedSide("a");
    setGuessScale(1.6);
    setRevealAnimate(false);
    setHistory([]);
    setIsNewRecord(false);
    setCopied(false);
    setPhase("step1_pick");
  };

  const lastResult = history[history.length - 1];
  const totalScore = history.reduce((s, r) => s + r.points, 0);
  const avgAccuracy =
    history.length > 0
      ? Math.round(history.reduce((s, r) => s + r.accuracy, 0) / history.length)
      : 0;

  const handleShare = async () => {
    playClick();
    const text = t.games.bigger.shareTemplate(totalScore, avgAccuracy);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Compute safe proportional visual sizes so silhouettes NEVER clip inside the stage
  const getHeightRoundMetrics = () => {
    const stageH = 260;
    const maxAllowedRatio =
      phase === "step3_reveal"
        ? Math.max(1.4, guessScale, trueRatio)
        : Math.max(1.8, guessScale);

    // Keep reference fairly stable for small scales, then zoom out smoothly for large ratios
    const refPx = Math.min(stageH * 0.42, (stageH * 0.86) / maxAllowedRatio);
    const guessPx = refPx * guessScale;
    const realPx = refPx * (revealAnimate ? trueRatio : guessScale);

    // Ensure aspect-wide items (like Giza pyramid or Registon) never exceed column width (~160px on mobile)
    const refWidth = refPx * (refItem.vbWidth / refItem.vbHeight);
    const maxSelScaleW = Math.max(guessScale, phase === "step3_reveal" ? trueRatio : 1);
    const selWidthAtMax =
      refPx * maxSelScaleW * (selItem.vbWidth / selItem.vbHeight);

    let fitFactor = 1;
    if (refWidth > 140) fitFactor = Math.min(fitFactor, 140 / refWidth);
    if (selWidthAtMax > 175) fitFactor = Math.min(fitFactor, 175 / selWidthAtMax);

    return {
      refPx: refPx * fitFactor,
      guessPx: guessPx * fitFactor,
      realPx: realPx * fitFactor,
    };
  };

  const getLengthRoundMetrics = () => {
    const maxTrackPx = 280; // safe inside mobile 390px card padding
    const maxFactor =
      phase === "step3_reveal"
        ? Math.max(1.3, guessScale, trueRatio)
        : Math.max(1.5, guessScale);

    const refWidthPx = Math.min(maxTrackPx * 0.45, (maxTrackPx * 0.92) / maxFactor);
    const guessWidthPx = refWidthPx * guessScale;
    const realWidthPx = refWidthPx * (revealAnimate ? trueRatio : guessScale);

    // Also clamp extreme vertical bloat on tall aspect items (e.g. football field)
    const refH = refWidthPx * (refItem.vbHeight / refItem.vbWidth);
    const selMaxH =
      refWidthPx *
      Math.max(guessScale, phase === "step3_reveal" ? trueRatio : 1) *
      (selItem.vbHeight / selItem.vbWidth);
    let fitFactor = 1;
    if (refH > 95) fitFactor = Math.min(fitFactor, 95 / refH);
    if (selMaxH > 135) fitFactor = Math.min(fitFactor, 135 / selMaxH);

    return {
      refWidthPx: refWidthPx * fitFactor,
      guessWidthPx: guessWidthPx * fitFactor,
      realWidthPx: realWidthPx * fitFactor,
    };
  };

  const hMetrics = getHeightRoundMetrics();
  const lMetrics = getLengthRoundMetrics();

  const biggerOfPair = itemA.value >= itemB.value ? itemA : itemB;
  const smallerOfPair = itemA.value >= itemB.value ? itemB : itemA;
  const displayTrueFactor = (biggerOfPair.value / smallerOfPair.value).toFixed(2);

  const feedbackText =
    lastResult && lastResult.points >= 88
      ? t.games.bigger.feedbackAwesome
      : lastResult && lastResult.points >= 65
      ? t.games.bigger.feedbackClose
      : t.games.bigger.feedbackOff;

  return (
    <div className="flex flex-1 flex-col pb-12" style={{ touchAction: "pan-y" }}>
      <GameIntroBar
        title={t.games.bigger.title}
        intro={t.games.bigger.intro}
        rules={t.games.bigger.rules}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {phase !== "summary" && (
              <span className="inline-flex items-center gap-1 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
                <Ruler className="h-3.5 w-3.5 text-[#FF7A18]" />
                {t.games.bigger.roundLabel(roundIdx + 1, TOTAL_ROUNDS)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3 py-2 text-[#18181B] shadow-xs">
              <Trophy className="h-3.5 w-3.5 text-[#FF7A18]" />
              {t.games.bigger.bestScoreLabel}:{" "}
              <strong className="text-[#EA6A0B] tabular-nums">
                {bestRecord ? `${bestRecord.bestScore}/500` : "—"}
              </strong>
            </span>
          </div>
        }
      />

      <section className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        {phase !== "summary" ? (
          <div className="rounded-3xl border border-[#ECE7DF] bg-white p-4 shadow-sm sm:p-6">
            {/* Step Banner Header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-extrabold text-[#EA6A0B]">
                  {isLengthMode
                    ? t.games.bigger.step1LengthTag
                    : t.games.bigger.step1HeightTag}
                </span>
                <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B] sm:text-xl">
                  {phase === "step1_pick"
                    ? t.games.bigger.step1Prompt
                    : phase === "step2_scale"
                    ? t.games.bigger.step2Prompt(getItemName(selItem.id))
                    : t.games.bigger.compareLine(
                        getItemName(biggerOfPair.id),
                        formatMeters(biggerOfPair.value),
                        getItemName(smallerOfPair.id),
                        formatMeters(smallerOfPair.value),
                        displayTrueFactor
                      )}
                </h2>
              </div>

              {phase === "step2_scale" && (
                <span className="rounded-xl border border-[#FF7A18]/35 bg-[#FFF3E8] px-3 py-1 text-xs font-extrabold text-[#EA6A0B] tabular-nums">
                  {t.games.bigger.guessScaleLabel(guessScale.toFixed(2))}
                </span>
              )}
            </div>

            {/* === STEP 1: SIDE-BY-SIDE IDENTICAL INITIAL VISUAL HEIGHT/WIDTH === */}
            {phase === "step1_pick" && (
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                {(
                  [
                    { side: "a" as const, spec: itemA },
                    { side: "b" as const, spec: itemB },
                  ] as const
                ).map(({ side, spec }) => (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleStep1Pick(side)}
                    className="group flex min-h-[240px] sm:min-h-[280px] flex-col items-center justify-between rounded-2xl border-2 border-[#ECE7DF] bg-[#FAF8F5] p-4 transition-all duration-200 hover:-translate-y-1 hover:border-[#FF7A18] hover:bg-[#FFF3E8]/50 hover:shadow-md active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex w-full flex-1 items-end justify-center overflow-hidden pb-3 pt-2">
                      {isLengthMode ? (
                        <div className="flex h-full w-full items-center justify-center">
                          <div className="flex w-[84%] max-w-[190px] items-center justify-start border-l-2 border-[#D6CFC5] pl-1">
                            <SilhouetteSvg
                              item={spec}
                              variant="black"
                              className="w-full max-h-[135px] transition-transform duration-200 group-hover:scale-[1.03]"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex h-[155px] sm:h-[180px] w-full items-end justify-center border-b-2 border-[#D6CFC5]">
                          <SilhouetteSvg
                            item={spec}
                            variant="black"
                            style={{
                              height: "145px",
                              width: `${145 * (spec.vbWidth / spec.vbHeight)}px`,
                              maxWidth: "100%",
                            }}
                            className="transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}
                    </div>

                    <span className="mt-2 inline-flex min-h-[40px] items-center justify-center rounded-xl bg-white px-3.5 py-1.5 font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#18181B] shadow-xs ring-1 ring-[#ECE7DF] group-hover:bg-[#FF7A18] group-hover:text-white group-hover:ring-[#FF7A18] sm:text-base">
                      {getItemName(spec.id)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* === STEP 2 & STEP 3 VISUAL STAGE === */}
            {(phase === "step2_scale" || phase === "step3_reveal") && (
              <>
                {!isLengthMode ? (
                  /* HEIGHT STAGE: Shared Horizontal Ground Baseline */
                  <div className="relative flex h-[290px] sm:h-[320px] w-full items-end justify-around overflow-hidden rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] px-3 pt-6 pb-8">
                    {/* Shared ground line */}
                    <div className="pointer-events-none absolute inset-x-4 bottom-8 h-0.5 bg-[#D6CFC5]" />

                    {/* Reference Silhouette (Fixed) */}
                    <div className="relative z-10 flex flex-col items-center">
                      <SilhouetteSvg
                        item={refItem}
                        variant="black"
                        style={{
                          height: `${hMetrics.refPx}px`,
                          width: `${hMetrics.refPx * (refItem.vbWidth / refItem.vbHeight)}px`,
                        }}
                        className="transition-all duration-150"
                      />
                      <span className="absolute -bottom-6 whitespace-nowrap text-[11px] font-bold text-[#52525B] sm:text-xs">
                        {getItemName(refItem.id)}
                        {phase === "step3_reveal" && (
                          <strong className="ml-1 text-[#18181B]">
                            ({formatMeters(refItem.value)})
                          </strong>
                        )}
                      </span>
                    </div>

                    {/* Selected Silhouette (Scaled in Step 2; Ghost + Animated Real in Step 3) */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className="relative flex items-end justify-center"
                        style={
                          phase === "step3_reveal"
                            ? {
                                height: `${Math.max(hMetrics.guessPx, hMetrics.realPx)}px`,
                                minWidth: `${Math.max(
                                  hMetrics.guessPx * (selItem.vbWidth / selItem.vbHeight),
                                  hMetrics.realPx * (selItem.vbWidth / selItem.vbHeight)
                                )}px`,
                              }
                            : undefined
                        }
                      >
                        {/* Mandarin Dashed Ghost ("Sizniki") during Step 3 */}
                        {phase === "step3_reveal" && (
                          <>
                            <span
                              className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#FFF3E8] px-1.5 py-0.5 text-[10px] font-extrabold text-[#EA6A0B] ring-1 ring-[#FF7A18]/40 z-20"
                              style={{
                                bottom: `${Math.max(hMetrics.guessPx, hMetrics.realPx) + 6}px`,
                              }}
                            >
                              {t.games.bigger.yoursGhostLabel} ({guessScale.toFixed(2)}×)
                            </span>
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
                              <SilhouetteSvg
                                item={selItem}
                                variant="ghost"
                                style={{
                                  height: `${hMetrics.guessPx}px`,
                                  width: `${
                                    hMetrics.guessPx * (selItem.vbWidth / selItem.vbHeight)
                                  }px`,
                                }}
                              />
                            </div>
                          </>
                        )}

                        {/* Live Scaled (Step 2) or Animated True-Scale Silhouette (Step 3) */}
                        <div
                          className={
                            phase === "step3_reveal"
                              ? "absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center"
                              : "flex flex-col items-center"
                          }
                        >
                          <SilhouetteSvg
                            item={selItem}
                            variant="black"
                            style={{
                              height: `${
                                phase === "step3_reveal"
                                  ? hMetrics.realPx
                                  : hMetrics.guessPx
                              }px`,
                              width: `${
                                (phase === "step3_reveal"
                                  ? hMetrics.realPx
                                  : hMetrics.guessPx) *
                                (selItem.vbWidth / selItem.vbHeight)
                              }px`,
                            }}
                            className={
                              phase === "step3_reveal"
                                ? "transition-all duration-700 ease-out opacity-90"
                                : "transition-all duration-75"
                            }
                          />
                        </div>
                      </div>

                      <span className="absolute -bottom-6 whitespace-nowrap text-[11px] font-bold text-[#18181B] sm:text-xs">
                        {getItemName(selItem.id)}
                        {phase === "step3_reveal" && (
                          <strong className="ml-1 text-[#EA6A0B]">
                            ({formatMeters(selItem.value)})
                          </strong>
                        )}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* LENGTH STAGE: Shared Left-Aligned Start Line */
                  <div className="relative flex min-h-[270px] sm:min-h-[300px] w-full flex-col justify-center gap-6 overflow-hidden rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] py-5 pl-6 pr-4 sm:pl-10">
                    {/* Vertical left start line */}
                    <div className="pointer-events-none absolute top-4 bottom-4 left-6 sm:left-10 w-0.5 bg-[#D6CFC5]" />

                    {/* Reference Length Row */}
                    <div className="relative z-10 flex flex-col items-start pl-2">
                      <span className="mb-1.5 text-[11px] font-bold text-[#52525B] sm:text-xs">
                        {getItemName(refItem.id)}
                        {phase === "step3_reveal" && (
                          <strong className="ml-1 text-[#18181B]">
                            ({formatMeters(refItem.value)})
                          </strong>
                        )}
                      </span>
                      <SilhouetteSvg
                        item={refItem}
                        variant="black"
                        style={{
                          width: `${lMetrics.refWidthPx}px`,
                          height: `${
                            lMetrics.refWidthPx * (refItem.vbHeight / refItem.vbWidth)
                          }px`,
                        }}
                        className="transition-all duration-150"
                      />
                    </div>

                    {/* Selected / Scaled / Ghost + Real Length Row */}
                    <div className="relative z-10 flex flex-col items-start pl-2">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#18181B] sm:text-xs">
                        <span>{getItemName(selItem.id)}</span>
                        {phase === "step3_reveal" && (
                          <>
                            <strong className="text-[#EA6A0B]">
                              ({formatMeters(selItem.value)})
                            </strong>
                            <span className="rounded-md bg-[#FFF3E8] px-1.5 py-0.5 text-[10px] font-extrabold text-[#EA6A0B] ring-1 ring-[#FF7A18]/40">
                              {t.games.bigger.yoursGhostLabel}: {guessScale.toFixed(2)}×
                            </span>
                          </>
                        )}
                      </div>

                      <div className="relative flex items-center">
                        {phase === "step3_reveal" && (
                          <SilhouetteSvg
                            item={selItem}
                            variant="ghost"
                            style={{
                              width: `${lMetrics.guessWidthPx}px`,
                              height: `${
                                lMetrics.guessWidthPx *
                                (selItem.vbHeight / selItem.vbWidth)
                              }px`,
                            }}
                          />
                        )}

                        <div
                          className={
                            phase === "step3_reveal"
                              ? "absolute left-0 top-1/2 -translate-y-1/2"
                              : ""
                          }
                        >
                          <SilhouetteSvg
                            item={selItem}
                            variant="black"
                            style={{
                              width: `${
                                phase === "step3_reveal"
                                  ? lMetrics.realWidthPx
                                  : lMetrics.guessWidthPx
                              }px`,
                              height: `${
                                (phase === "step3_reveal"
                                  ? lMetrics.realWidthPx
                                  : lMetrics.guessWidthPx) *
                                (selItem.vbHeight / selItem.vbWidth)
                              }px`,
                            }}
                            className={
                              phase === "step3_reveal"
                                ? "transition-all duration-700 ease-out opacity-90"
                                : "transition-all duration-75"
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* === STEP 2 CONTROLS: SLIDER + MOBILE FINE BUTTONS + TAYYOR! === */}
                {phase === "step2_scale" && (
                  <div className="mt-5 space-y-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => updateSlider(guessScale - 0.1)}
                        aria-label="Kichraytirish"
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] text-[#18181B] hover:border-[#FF7A18] active:scale-95 cursor-pointer"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <input
                        type="range"
                        min={0.5}
                        max={6.5}
                        step={0.05}
                        value={guessScale}
                        onChange={(e) => updateSlider(parseFloat(e.target.value))}
                        className="h-2.5 flex-1 cursor-pointer accent-[#FF7A18]"
                      />

                      <button
                        type="button"
                        onClick={() => updateSlider(guessScale + 0.1)}
                        aria-label="Kattalashtirish"
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] text-[#18181B] hover:border-[#FF7A18] active:scale-95 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleReady}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-6 py-3 text-base font-extrabold text-white shadow-sm transition-colors hover:bg-[#EA6A0B] active:scale-[0.99] cursor-pointer"
                    >
                      <Check className="h-5 w-5" />
                      {t.games.bigger.readyBtn}
                    </button>
                  </div>
                )}

                {/* === STEP 3 REVEAL FEEDBACK & NEXT BUTTON === */}
                {phase === "step3_reveal" && lastResult && (
                  <div className="mt-5 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
                            {feedbackText}
                          </span>
                          {!lastResult.pickedCorrectBigger && (
                            <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                              {t.games.bigger.wrongPickPenalty}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#52525B] tabular-nums">
                          {t.games.bigger.diffRatioLabel}:{" "}
                          <strong className="text-[#18181B]">
                            {lastResult.guessScale.toFixed(2)}×
                          </strong>{" "}
                          vs{" "}
                          <strong className="text-[#EA6A0B]">
                            {lastResult.trueRatio.toFixed(2)}×
                          </strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-xl border border-[#ECE7DF] bg-white px-3 py-1.5 text-center">
                          <div className="text-[10px] font-bold text-[#71717A]">
                            {t.games.bigger.pointsLabel}
                          </div>
                          <div className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#FF7A18] tabular-nums">
                            +{lastResult.points}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleNext}
                          className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-[#FF7A18] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#EA6A0B] cursor-pointer"
                        >
                          <span>
                            {roundIdx + 1 >= TOTAL_ROUNDS
                              ? t.games.bigger.finishBtn
                              : t.games.bigger.nextBtn}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          /* === 5-ROUND SUMMARY SCREEN === */
          <div className="rounded-3xl border border-[#ECE7DF] bg-white p-6 text-center shadow-sm sm:p-8">
            {isNewRecord && (
              <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-extrabold text-[#EA6A0B]">
                <Sparkles className="h-3.5 w-3.5" />
                {t.games.bigger.newRecord}
              </span>
            )}

            <h2 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] sm:text-3xl">
              {t.games.bigger.summaryTitle}
            </h2>

            <div className="mx-auto mt-5 grid max-w-lg grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                <div className="text-[11px] font-bold text-[#71717A]">
                  {t.games.bigger.totalScoreLabel}
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#FF7A18] tabular-nums sm:text-3xl">
                  {totalScore}
                  <span className="text-sm font-semibold text-[#71717A]">/500</span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-3">
                <div className="text-[11px] font-bold text-[#71717A]">
                  {t.games.bigger.avgAccuracyLabel}
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] tabular-nums sm:text-3xl">
                  {avgAccuracy}%
                </div>
              </div>

              <div className="rounded-2xl border border-[#ECE7DF] bg-[#FFF3E8] p-3">
                <div className="text-[11px] font-bold text-[#EA6A0B]">
                  {t.games.bigger.bestScoreLabel}
                </div>
                <div className="mt-0.5 font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#EA6A0B] tabular-nums sm:text-3xl">
                  {bestRecord ? bestRecord.bestScore : totalScore}
                </div>
              </div>
            </div>

            {/* Compact 5-pair breakdown */}
            <div className="mx-auto mt-5 max-w-lg space-y-2 text-left">
              {history.map((r, i) => {
                const aSpec = BIGGER_ITEMS[r.pair.a];
                const bSpec = BIGGER_ITEMS[r.pair.b];
                const big = aSpec.value >= bSpec.value ? aSpec : bSpec;
                const small = aSpec.value >= bSpec.value ? bSpec : aSpec;
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3.5 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-bold text-[#18181B]">
                        {i + 1}. {getItemName(big.id)} ({formatMeters(big.value)}) vs{" "}
                        {getItemName(small.id)} ({formatMeters(small.value)})
                      </div>
                      <div className="text-[11px] text-[#71717A] tabular-nums">
                        {r.guessScale.toFixed(2)}× vs {r.trueRatio.toFixed(2)}× •{" "}
                        {r.accuracy}%
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 font-extrabold text-[#EA6A0B] ring-1 ring-[#ECE7DF] tabular-nums">
                      +{r.points}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={restartGame}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#FF7A18] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#EA6A0B] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {t.games.bigger.playAgain}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-[#ECE7DF] bg-white px-5 py-2.5 text-sm font-bold text-[#18181B] transition-colors hover:border-[#FF7A18]/50 hover:bg-[#FFF3E8]/50 cursor-pointer"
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
      </section>
    </div>
  );
}
