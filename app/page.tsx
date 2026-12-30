"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { FallbackImage } from "@/components/FallbackImage";
import { playClick } from "@/lib/sound";

export default function HomePage() {
  const { t } = useApp();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
      {/* Playful compact hero */}
      <div className="mx-auto mb-8 max-w-xl text-center sm:mb-10">
        <h1 className="font-[family-name:var(--font-fredoka)] text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
          {t.heroTitle}
        </h1>
        <p className="mt-2 text-sm text-[#52525B] sm:text-base">
          {t.heroSubtitle}
        </p>
      </div>

      {/* 4-Column neal.fun-style Game Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Chiz va Top (Typography Banner) */}
        <Link
          href="/games/draw"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFF9F4] p-4 flex items-center justify-center border-b border-[#ECE7DF]">
            <svg
              className="pointer-events-none absolute inset-2.5 h-[calc(100%-20px)] w-[calc(100%-20px)] text-[#FF7A18]/45"
              viewBox="0 0 240 160"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <rect
                x="4"
                y="4"
                width="232"
                height="152"
                rx="16"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeDasharray="8 6"
              />
              <path
                d="M18 138 Q 45 118, 70 135 T 120 132 T 180 136"
                stroke="#FF7A18"
                strokeOpacity="0.28"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
            <div className="relative z-10 flex flex-col items-center text-center">
              <span className="font-[family-name:var(--font-fredoka)] text-2xl font-bold tracking-tight text-[#18181B]">
                {t.games.draw.title}
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.draw.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.draw.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 2: 5.00s Taymer (Typography Banner) */}
        <Link
          href="/games/timer"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#FFF8F1] via-white to-[#FFF3E8] flex items-center justify-center border-b border-[#ECE7DF]">
            <svg
              className="h-32 w-32 -rotate-90"
              viewBox="0 0 120 120"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#FFE3CA"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#FF7A18"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="314"
                strokeDashoffset="78"
                className="transition-all duration-500 group-hover:stroke-dashoffset-[32]"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-[family-name:var(--font-fredoka)] text-3xl font-bold tracking-tight text-[#18181B] tabular-nums">
                5.00s
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.timer.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.timer.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 3: Karnaval Tir (Image Banner with bold title overlay) */}
        <Link
          href="/games/shooting"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#27272A] border-b border-[#ECE7DF]">
            <FallbackImage
              src="/images/tir-vendor.jpg"
              alt={t.games.shooting.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              fallback={
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FF7A18] to-[#EA6A0B] text-white">
                  <span className="text-4xl">🎯</span>
                </div>
              }
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <span className="font-[family-name:var(--font-fredoka)] text-xl font-bold text-white drop-shadow-sm">
                {t.games.shooting.title}
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.shooting.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.shooting.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 4: Ilon Maskning pulini sarfla */}
        <Link
          href="/games/spend"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFF3E8] border-b border-[#ECE7DF]">
            <FallbackImage
              src="/images/elon-musk.jpg"
              alt={t.games.spend.title}
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              fallback={
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FFF3E8] to-[#FFD8B8] text-[#EA6A0B]">
                  <span className="text-4xl">💸</span>
                </div>
              }
            />
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold leading-snug text-[#18181B]">
              {t.games.spend.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.spend.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Minimal footer */}
      <footer className="mt-auto pt-12 text-center text-xs text-[#71717A]">
        {t.footerText}
      </footer>
    </div>
  );
}
