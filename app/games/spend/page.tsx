"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Receipt,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { FallbackImage } from "@/components/FallbackImage";
import { GameIntroBar } from "@/components/GameIntroBar";
import { playBuy, playClick, playSell } from "@/lib/sound";
import {
  INITIAL_FORTUNE,
  SPEND_ITEMS,
  STOCK_ASSETS,
  formatCompactUSD,
  formatUSD,
} from "@/lib/spendData";
import {
  clearSpendState,
  getSavedSpendState,
  saveSpendState,
} from "@/lib/storage";

function useAnimatedNumber(target: number, durationMs = 380): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = currentRef.current;
    const diff = target - startVal;
    if (Math.abs(diff) < 1) {
      currentRef.current = target;
      const id = requestAnimationFrame(() => setDisplay(target));
      return () => cancelAnimationFrame(id);
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = startVal + diff * eased;
      currentRef.current = nextVal;
      setDisplay(nextVal);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [target, durationMs]);

  return display;
}

export default function SpendElonPage() {
  const { lang, t } = useApp();

  const [cash, setCash] = useState<number>(INITIAL_FORTUNE);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [shares, setShares] = useState<Record<string, number>>({});
  const [stockCostBasis, setStockCostBasis] = useState<Record<string, number>>(
    {}
  );
  const [hydrated, setHydrated] = useState(false);

  const [stockPrices, setStockPrices] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const s of STOCK_ASSETS) init[s.id] = s.basePrice;
    return init;
  });

  const [stockDeltas, setStockDeltas] = useState<Record<string, number>>({});
  const [stockLotSizes, setStockLotSizes] = useState<Record<string, number>>(
    () => {
      const init: Record<string, number> = {};
      for (const s of STOCK_ASSETS) init[s.id] = s.defaultLot;
      return init;
    }
  );

  const [receiptOpen, setReceiptOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load saved localStorage state once on mount via rAF callback
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const saved = getSavedSpendState();
      if (saved) {
        setCash(typeof saved.cash === "number" ? saved.cash : INITIAL_FORTUNE);
        setQuantities(saved.quantities ?? {});
        setShares(saved.shares ?? {});
        setStockCostBasis(saved.stockCostBasis ?? {});
      }
      setHydrated(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Save state whenever cash/items/shares change
  useEffect(() => {
    if (!hydrated) return;
    saveSpendState({
      cash,
      quantities,
      shares,
      stockCostBasis,
    });
  }, [cash, quantities, shares, stockCostBasis, hydrated]);

  // Gentle live stock price ticker every ~4s
  useEffect(() => {
    const interval = setInterval(() => {
      setStockPrices((prev) => {
        const next: Record<string, number> = {};
        const nextDeltas: Record<string, number> = {};
        for (const asset of STOCK_ASSETS) {
          const oldPrice = prev[asset.id] ?? asset.basePrice;
          // Gentle movement between -3.4% and +3.7%
          const pctChange = (Math.random() - 0.48) * 0.072;
          const minPrice = asset.basePrice * 0.35;
          const maxPrice = asset.basePrice * 3.5;
          const updated = Math.min(
            maxPrice,
            Math.max(minPrice, Math.round(oldPrice * (1 + pctChange) * 100) / 100)
          );
          next[asset.id] = updated;
          nextDeltas[asset.id] = ((updated - oldPrice) / oldPrice) * 100;
        }
        setStockDeltas(nextDeltas);
        return next;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const animatedCash = useAnimatedNumber(cash);

  const itemsTotalValue = useMemo(() => {
    return SPEND_ITEMS.reduce((sum, item) => {
      return sum + (quantities[item.id] ?? 0) * item.price;
    }, 0);
  }, [quantities]);

  const portfolioValue = useMemo(() => {
    return STOCK_ASSETS.reduce((sum, asset) => {
      const owned = shares[asset.id] ?? 0;
      const price = stockPrices[asset.id] ?? asset.basePrice;
      return sum + owned * price;
    }, 0);
  }, [shares, stockPrices]);

  const netWorth = cash + itemsTotalValue + portfolioValue;
  const spentFromCash = Math.max(0, INITIAL_FORTUNE - cash);
  const spentPct = Math.min(100, Math.max(0, (spentFromCash / INITIAL_FORTUNE) * 100));

  const buyItem = (id: string, price: number, amount = 1) => {
    if (amount <= 0 || cash < price) return;
    const maxAffordable = Math.floor(cash / price);
    const actualAmount = Math.min(amount, maxAffordable);
    if (actualAmount <= 0) return;

    playBuy();
    setCash((c) => c - actualAmount * price);
    setQuantities((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) + actualAmount,
    }));
  };

  const sellItem = (id: string, price: number, amount = 1) => {
    const owned = quantities[id] ?? 0;
    if (owned <= 0 || amount <= 0) return;
    const actualAmount = Math.min(amount, owned);

    playSell();
    setCash((c) => c + actualAmount * price);
    setQuantities((prev) => {
      const nextQty = owned - actualAmount;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  const setItemQuantity = (id: string, price: number, rawTarget: number) => {
    const cleanTarget = Math.max(0, Math.floor(Number.isFinite(rawTarget) ? rawTarget : 0));
    const currentQty = quantities[id] ?? 0;
    const maxPossible = currentQty + Math.floor(cash / price);
    const clampedTarget = Math.min(cleanTarget, maxPossible);
    const delta = clampedTarget - currentQty;
    if (delta === 0) return;

    if (delta > 0) {
      playBuy();
    } else {
      playSell();
    }

    setCash((c) => c - delta * price);
    setQuantities((prev) => {
      if (clampedTarget <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: clampedTarget };
    });
  };

  const buyStock = (id: string, lot: number) => {
    const price = stockPrices[id] ?? 1;
    const maxShares = Math.floor(cash / price);
    const actualLot = Math.min(lot, maxShares);
    if (actualLot <= 0) return;

    const cost = actualLot * price;
    playBuy();
    setCash((c) => c - cost);
    setShares((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + actualLot }));
    setStockCostBasis((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + cost }));
  };

  const sellStock = (id: string, lot: number) => {
    const owned = shares[id] ?? 0;
    if (owned <= 0) return;
    const actualLot = Math.min(lot, owned);
    const price = stockPrices[id] ?? 1;
    const proceeds = actualLot * price;

    playSell();
    setCash((c) => c + proceeds);
    setShares((prev) => {
      const rem = owned - actualLot;
      if (rem <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: rem };
    });
    setStockCostBasis((prev) => {
      const basis = prev[id] ?? 0;
      const ratioLeft = (owned - actualLot) / owned;
      const nextBasis = basis * ratioLeft;
      if (owned - actualLot <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: nextBasis };
    });
  };

  const handleReset = () => {
    playClick();
    clearSpendState();
    setCash(INITIAL_FORTUNE);
    setQuantities({});
    setShares({});
    setStockCostBasis({});
    setCopied(false);
  };

  const receiptItems = useMemo(() => {
    return SPEND_ITEMS.filter((item) => (quantities[item.id] ?? 0) > 0).map(
      (item) => ({
        id: item.id,
        name: item.name[lang],
        qty: quantities[item.id] ?? 0,
        total: (quantities[item.id] ?? 0) * item.price,
      })
    );
  }, [quantities, lang]);

  const receiptStocks = useMemo(() => {
    return STOCK_ASSETS.filter((s) => (shares[s.id] ?? 0) > 0).map((s) => {
      const qty = shares[s.id] ?? 0;
      const price = stockPrices[s.id] ?? s.basePrice;
      return {
        id: s.id,
        name: `${s.name} (${s.symbol})`,
        qty,
        total: qty * price,
      };
    });
  }, [shares, stockPrices]);

  const totalReceiptLines = receiptItems.length + receiptStocks.length;

  const buildReceiptText = () => {
    const lines: string[] = [t.games.spend.receiptHeader, ""];
    for (const r of receiptItems) {
      lines.push(`• ${r.name} × ${r.qty.toLocaleString("en-US")} = ${formatUSD(r.total)}`);
    }
    for (const s of receiptStocks) {
      lines.push(`• ${s.name} × ${s.qty.toLocaleString("en-US")} = ${formatUSD(s.total)}`);
    }
    lines.push("");
    lines.push(
      `${t.games.spend.totalSpentLabel}: ${formatUSD(itemsTotalValue + portfolioValue)}`
    );
    lines.push(`${t.games.spend.receiptFooter} ${formatUSD(cash)}`);
    return lines.join("\n");
  };

  const handleCopyReceipt = async () => {
    playClick();
    try {
      await navigator.clipboard.writeText(buildReceiptText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const renderReceiptContent = () => (
    <div className="rounded-2xl border-2 border-dashed border-[#E4DDD2] bg-[#FFFDF9] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#E4DDD2] pb-3">
        <div className="flex items-center gap-2">
          <Receipt className="h-5 w-5 text-[#FF7A18]" />
          <h3 className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#18181B]">
            {t.games.spend.receiptTitle}
          </h3>
        </div>
        <span className="rounded-full bg-[#FFF3E8] px-2.5 py-0.5 text-xs font-bold text-[#EA6A0B] tabular-nums">
          {totalReceiptLines}
        </span>
      </div>

      {totalReceiptLines === 0 ? (
        <p className="py-6 text-center text-sm text-[#71717A]">
          {t.games.spend.receiptEmpty}
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {receiptItems.map((item) => (
            <div
              key={item.id}
              className="flex items-baseline justify-between gap-3 text-sm"
            >
              <span className="font-medium text-[#18181B] truncate">
                {item.name}
                <span className="ml-1.5 font-bold text-[#FF7A18] tabular-nums">
                  ×{item.qty.toLocaleString("en-US")}
                </span>
              </span>
              <span className="shrink-0 font-bold text-[#18181B] tabular-nums">
                {formatUSD(item.total)}
              </span>
            </div>
          ))}

          {receiptStocks.map((st) => (
            <div
              key={st.id}
              className="flex items-baseline justify-between gap-3 text-sm"
            >
              <span className="font-medium text-[#18181B] truncate">
                📈 {st.name}
                <span className="ml-1.5 font-bold text-[#FF7A18] tabular-nums">
                  ×{st.qty.toLocaleString("en-US")}
                </span>
              </span>
              <span className="shrink-0 font-bold text-[#18181B] tabular-nums">
                {formatUSD(st.total)}
              </span>
            </div>
          ))}

          <div className="mt-4 border-t border-dashed border-[#E4DDD2] pt-3 flex items-center justify-between text-base font-bold">
            <span className="text-[#52525B]">{t.games.spend.totalSpentLabel}</span>
            <span className="text-[#EA6A0B] tabular-nums">
              {formatUSD(itemsTotalValue + portfolioValue)}
            </span>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleCopyReceipt}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#EA6A0B] active:scale-[0.99] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  {t.copied}
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  {t.games.spend.copyReceipt}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-1 flex-col pb-16">
      <GameIntroBar
        title={t.games.spend.title}
        intro={t.games.spend.intro}
        rules={t.games.spend.rules}
        rightSlot={
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3.5 py-2 text-xs font-bold text-[#52525B] shadow-xs transition-colors hover:border-[#FF7A18]/40 hover:bg-[#FFF3E8] hover:text-[#EA6A0B] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.games.spend.resetGame}</span>
          </button>
        }
      />

      {/* Sticky Top Balance Bar */}
      <div className="sticky top-0 z-30 border-y border-[#ECE7DF] bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#FF7A18] bg-[#FFF3E8]">
                <FallbackImage
                  src="/images/elon-musk.jpg"
                  alt="Elon Musk"
                  className="h-full w-full object-cover object-top"
                  fallback={
                    <div className="flex h-full w-full items-center justify-center text-lg">
                      🚀
                    </div>
                  }
                />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                  {t.games.spend.remainingLabel}
                </div>
                <div className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#FF7A18] tabular-nums sm:text-3xl truncate">
                  {formatUSD(animatedCash)}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 ml-auto">
              <div className="text-right">
                <div className="text-[11px] font-semibold text-[#71717A]">
                  {t.games.spend.netWorthLabel}
                </div>
                <div className="text-sm font-extrabold text-[#18181B] tabular-nums sm:text-base">
                  {formatCompactUSD(netWorth)}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setReceiptOpen(true);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#FFF3E8] px-3.5 py-2 text-xs font-bold text-[#EA6A0B] transition-colors hover:bg-[#FF7A18] hover:text-white cursor-pointer"
              >
                <Receipt className="h-4 w-4" />
                <span>{t.games.spend.receiptTitle}</span>
                {totalReceiptLines > 0 && (
                  <span className="rounded-full bg-[#FF7A18] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {totalReceiptLines}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* % Spent Progress Bar */}
          <div className="mt-2.5 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#FFF3E8]">
              <div
                className="h-full rounded-full bg-[#FF7A18] transition-all duration-300"
                style={{ width: `${Math.max(spentPct, spentPct > 0 ? 0.8 : 0)}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-bold text-[#52525B] tabular-nums">
              {spentPct.toFixed(2)}% {t.games.spend.spentPercentLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-6xl space-y-10 px-4 pt-6 sm:px-6">
        {/* Interactive Live Stocks Section */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#18181B] sm:text-2xl">
                  {t.games.spend.stocksSectionTitle}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t.games.spend.liveTickerBadge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#52525B] sm:text-sm">
                {t.games.spend.stocksSubtitle}
              </p>
            </div>

            {portfolioValue > 0 && (
              <div className="rounded-xl border border-[#ECE7DF] bg-white px-3 py-1.5 text-xs font-semibold text-[#52525B]">
                {t.games.spend.portfolioLabel}:{" "}
                <strong className="text-[#18181B] tabular-nums">
                  {formatCompactUSD(portfolioValue)}
                </strong>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STOCK_ASSETS.map((asset) => {
              const price = stockPrices[asset.id] ?? asset.basePrice;
              const delta = stockDeltas[asset.id] ?? 0;
              const owned = shares[asset.id] ?? 0;
              const basis = stockCostBasis[asset.id] ?? 0;
              const currentValue = owned * price;
              const pnl = owned > 0 ? currentValue - basis : 0;
              const lot = stockLotSizes[asset.id] ?? asset.defaultLot;
              const lotOptions =
                asset.id === "btc"
                  ? [100, 1_000, 10_000, 100_000]
                  : [10_000, 100_000, 1_000_000, 10_000_000];
              const isUp = delta >= 0;

              return (
                <div
                  key={asset.id}
                  className="flex flex-col rounded-2xl border border-[#ECE7DF] bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3E8] text-xl">
                        {asset.emoji}
                      </span>
                      <div>
                        <div className="font-[family-name:var(--font-fredoka)] text-base font-bold text-[#18181B]">
                          {asset.name}
                        </div>
                        <div className="text-xs font-bold text-[#71717A]">
                          {asset.symbol}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-xs font-bold tabular-nums ${
                        isUp
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {isUp ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {isUp ? "+" : ""}
                      {delta.toFixed(1)}%
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] tabular-nums">
                      ${price.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                    </span>
                    {owned > 0 && (
                      <span className="text-xs font-semibold text-[#52525B] tabular-nums">
                        {t.games.spend.ownedLabel}: {owned.toLocaleString("en-US")}
                      </span>
                    )}
                  </div>

                  {owned > 0 && (
                    <div className="mt-1 flex items-center justify-between rounded-lg bg-[#FAF8F5] px-2.5 py-1 text-xs">
                      <span className="font-semibold text-[#52525B] tabular-nums">
                        {formatCompactUSD(currentValue)}
                      </span>
                      <span
                        className={`font-bold tabular-nums ${
                          pnl >= 0 ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {pnl >= 0 ? "+" : ""}
                        {formatCompactUSD(pnl)}
                      </span>
                    </div>
                  )}

                  {/* Lot Size Pills */}
                  <div className="mt-3 grid grid-cols-4 gap-1">
                    {lotOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          playClick();
                          setStockLotSizes((prev) => ({
                            ...prev,
                            [asset.id]: opt,
                          }));
                        }}
                        className={`min-h-[34px] rounded-lg text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                          lot === opt
                            ? "bg-[#18181B] text-white"
                            : "bg-[#FAF8F5] text-[#52525B] hover:bg-[#FFF3E8] hover:text-[#EA6A0B]"
                        }`}
                      >
                        {opt >= 1_000_000
                          ? `${opt / 1_000_000}M`
                          : opt >= 1_000
                          ? `${opt / 1_000}K`
                          : opt}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={owned <= 0}
                      onClick={() => sellStock(asset.id, lot)}
                      className="min-h-[44px] rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3 py-2 text-xs font-bold text-[#18181B] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      {t.games.spend.sell}
                    </button>
                    <button
                      type="button"
                      disabled={cash < price}
                      onClick={() => buyStock(asset.id, lot)}
                      className="min-h-[44px] rounded-xl bg-[#FF7A18] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#EA6A0B] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      {t.games.spend.buy}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Luxury & Mega Items Grid */}
        <section>
          <h2 className="mb-4 font-[family-name:var(--font-fredoka)] text-xl font-bold text-[#18181B] sm:text-2xl">
            {t.games.spend.itemsSectionTitle}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SPEND_ITEMS.map((item) => {
              const qty = quantities[item.id] ?? 0;
              const canBuy = cash >= item.price;
              const canSell = qty > 0;

              return (
                <div
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FFF9F4] border-b border-[#ECE7DF]">
                    <FallbackImage
                      src={item.image}
                      alt={item.name[lang]}
                      className="h-full w-full object-cover"
                      fallback={
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FFF8F1] to-[#FFE7D1] text-5xl">
                          <span>{item.emoji}</span>
                        </div>
                      }
                    />
                    {qty > 0 && (
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-[#FF7A18] px-2.5 py-0.5 text-xs font-bold text-white shadow-xs tabular-nums">
                        ×{qty.toLocaleString("en-US")}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
                      {item.name[lang]}
                    </h3>
                    <div className="mt-0.5 font-extrabold text-[#EA6A0B] tabular-nums">
                      {formatUSD(item.price)}
                    </div>

                    <div className="mt-auto pt-4 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!canSell}
                        onClick={() => sellItem(item.id, item.price, 1)}
                        className="min-h-[44px] flex-1 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3 py-2 text-sm font-bold text-[#18181B] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                      >
                        {t.games.spend.sell}
                      </button>

                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        aria-label={item.name[lang]}
                        value={qty}
                        onChange={(e) =>
                          setItemQuantity(
                            item.id,
                            item.price,
                            parseInt(e.target.value || "0", 10)
                          )
                        }
                        className="min-h-[44px] w-20 rounded-xl border border-[#ECE7DF] bg-white px-2 text-center text-sm font-bold text-[#18181B] tabular-nums focus:border-[#FF7A18] focus:outline-none"
                      />

                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => buyItem(item.id, item.price, 1)}
                        className="min-h-[44px] flex-1 rounded-xl bg-[#FF7A18] px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-[#EA6A0B] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                      >
                        {t.games.spend.buy}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Paper Receipt Section */}
        <section id="receipt" className="mx-auto max-w-xl pt-2">
          {renderReceiptContent()}
        </section>
      </div>

      {/* Paper Receipt Modal */}
      {receiptOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          onClick={() => setReceiptOpen(false)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#FAF8F5] p-4 shadow-2xl sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                playClick();
                setReceiptOpen(false);
              }}
              aria-label="Close"
              className="absolute top-3 right-3 z-10 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#ECE7DF] bg-white text-[#52525B] hover:text-[#18181B] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="pt-4">{renderReceiptContent()}</div>
          </div>
        </div>
      )}
    </div>
  );
}
