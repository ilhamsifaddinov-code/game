"use client";

import Link from "next/link";
import { Play, Zap } from "lucide-react";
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

      {/* Responsive neal.fun-style Game Grid */}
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

        {/* Card 5: Yashilga bos! (Reaction Time Test) */}
        <Link
          href="/games/reaction"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#16A34A] to-[#22C55E] p-4 flex flex-col items-center justify-center border-b border-[#ECE7DF]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs transition-transform duration-300 group-hover:scale-110">
              <Zap className="h-8 w-8 text-white fill-white" />
            </div>
            <span className="mt-2 font-[family-name:var(--font-fredoka)] text-xl font-bold text-white drop-shadow-xs">
              218 ms
            </span>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.reaction.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.reaction.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 6: Minora Qur (Tower Builder SVG Banner) */}
        <Link
          href="/games/tower"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-[#E0F2FE] via-[#FAF8F5] to-[#FFF3E8] flex items-end justify-center border-b border-[#ECE7DF] pt-4">
            <svg
              viewBox="0 0 180 120"
              className="h-full w-40 transition-transform duration-300 group-hover:translate-y-0.5"
              aria-hidden="true"
            >
              {/* Crane cable & top swinging floor */}
              <line x1="90" y1="0" x2="90" y2="24" stroke="#334155" strokeWidth="2.5" />
              <circle cx="90" cy="24" r="3.5" fill="#FF7A18" stroke="#18181B" strokeWidth="1.5" />
              <rect x="64" y="27" width="52" height="22" rx="3" fill="#FFF3E8" stroke="#7C2D12" strokeWidth="2" />
              <rect x="65" y="28" width="50" height="4" fill="#FF7A18" />
              <rect x="72" y="36" width="9" height="8" rx="1.5" fill="#FEF08A" stroke="#9A3412" strokeWidth="1" />
              <rect x="86" y="36" width="9" height="8" rx="1.5" fill="#FEF08A" stroke="#9A3412" strokeWidth="1" />
              <rect x="100" y="36" width="9" height="8" rx="1.5" fill="#FEF08A" stroke="#9A3412" strokeWidth="1" />

              {/* Stacked lower floors */}
              <rect x="62" y="64" width="56" height="24" rx="3" fill="#FDE6CE" stroke="#7C2D12" strokeWidth="2" />
              <rect x="63" y="65" width="54" height="4" fill="#EA6A0B" />
              <rect x="71" y="73" width="9" height="9" rx="1.5" fill="#FEF08A" stroke="#9A3412" strokeWidth="1" />
              <rect x="86" y="73" width="9" height="9" rx="1.5" fill="#FEF08A" stroke="#9A3412" strokeWidth="1" />
              <rect x="101" y="73" width="9" height="9" rx="1.5" fill="#FEF08A" stroke="#9A3412" strokeWidth="1" />

              <rect x="64" y="88" width="56" height="24" rx="3" fill="#FFF8F1" stroke="#7C2D12" strokeWidth="2" />
              <rect x="65" y="89" width="54" height="4" fill="#FF7A18" />
              <rect x="52" y="112" width="80" height="10" rx="2" fill="#3F3F46" />
            </svg>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.tower.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.tower.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 7: Necha Gradus? (Angle Estimator SVG Banner) */}
        <Link
          href="/games/angle"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#FFF9F4] via-white to-[#FFF3E8] flex items-center justify-center border-b border-[#ECE7DF]">
            <svg viewBox="0 0 160 120" className="h-28 w-36" aria-hidden="true">
              <circle cx="80" cy="72" r="42" fill="#FAF8F5" stroke="#ECE7DF" strokeWidth="2" />
              {/* Orange angle sector */}
              <path
                d="M 80 72 L 116 72 A 36 36 0 0 0 54 47 Z"
                fill="rgba(255, 122, 24, 0.25)"
              />
              <path
                d="M 116 72 A 36 36 0 0 0 54 47"
                fill="none"
                stroke="#FF7A18"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Rays */}
              <line x1="80" y1="72" x2="128" y2="72" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="80" y1="72" x2="46" y2="39" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="80" cy="72" r="4.5" fill="#FF7A18" stroke="#18181B" strokeWidth="2" />
              <text
                x="88"
                y="56"
                className="font-[family-name:var(--font-fredoka)] text-[14px] font-bold"
                fill="#EA6A0B"
              >
                ?°
              </text>
            </svg>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.angle.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.angle.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 8: 3D Mening Uyim (Isometric House SVG Banner) */}
        <Link
          href="/house"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#FFF8F1] via-[#FAF8F5] to-[#FFEAD6] flex items-center justify-center border-b border-[#ECE7DF]">
            <span className="absolute top-3 right-3 rounded-full bg-[#FF7A18]/15 px-2.5 py-0.5 font-[family-name:var(--font-fredoka)] text-xs font-extrabold text-[#EA6A0B]">
              3D
            </span>
            <svg
              viewBox="0 0 180 130"
              className="h-32 w-44 transition-transform duration-300 group-hover:scale-105"
              aria-hidden="true"
            >
              {/* Subtle ground shadow */}
              <polygon points="28,96 92,118 154,94 90,72" fill="#ECE7DF" />
              {/* Left wall */}
              <polygon
                points="34,54 90,76 90,112 34,90"
                fill="#FFFFFF"
                stroke="#18181B"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Right wall */}
              <polygon
                points="90,76 146,54 146,90 90,112"
                fill="#F4EFE6"
                stroke="#18181B"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Roof */}
              <polygon
                points="26,56 90,26 154,56 90,78"
                fill="#FF7A18"
                stroke="#18181B"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <polygon
                points="34,55 90,31 146,55 90,73"
                fill="#FF9442"
                opacity="0.55"
              />
              {/* Front door on right wall */}
              <polygon
                points="108,82 124,76 124,99 108,105"
                fill="#27272A"
                stroke="#18181B"
                strokeWidth="1.6"
              />
              {/* Warm glowing window on left wall */}
              <polygon
                points="50,67 68,74 68,89 50,82"
                fill="#BAE6FD"
                stroke="#18181B"
                strokeWidth="1.8"
              />
              {/* Tiny Roblox explorer dot on threshold */}
              <rect x="83" y="88" width="9" height="12" rx="2" fill="#FF7A18" stroke="#18181B" strokeWidth="1.5" />
              <rect x="84.5" y="81" width="6" height="6" rx="1.5" fill="#F6C89F" stroke="#18181B" strokeWidth="1.4" />
            </svg>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.house.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.house.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 9: Necha marta bosasan? (CPS Rocket SVG Banner) */}
        <Link
          href="/games/cps"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#FFF9F4] via-white to-[#FFF3E8] flex flex-col items-center justify-center border-b border-[#ECE7DF] p-4">
            <svg
              viewBox="0 0 180 100"
              className="h-24 w-44 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            >
              {/* Track bar */}
              <rect x="18" y="68" width="144" height="10" rx="5" fill="#F3EDE4" />
              <rect x="18" y="68" width="96" height="10" rx="5" fill="#FF7A18" />
              {/* Speed lines */}
              <line x1="22" y1="36" x2="54" y2="36" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round" />
              <line x1="14" y1="46" x2="46" y2="46" stroke="#FF7A18" strokeOpacity="0.65" strokeWidth="3" strokeLinecap="round" />
              <line x1="28" y1="56" x2="52" y2="56" stroke="#FDBA74" strokeWidth="2.5" strokeLinecap="round" />
              {/* Tiny puff sparks */}
              <circle cx="58" cy="46" r="4" fill="#FDBA74" />
              <circle cx="48" cy="41" r="2.5" fill="#FF7A18" opacity="0.6" />
              {/* Sleek Rocket facing right */}
              <g transform="translate(96, 26)">
                {/* Flame */}
                <path d="M-12 20 L-24 16 L-18 20 L-24 24 Z" fill="#F59E0B" />
                {/* Body */}
                <path
                  d="M-6 12 C8 12, 24 14, 34 20 C24 26, 8 28, -6 28 L-10 24 L-10 16 Z"
                  fill="#FF7A18"
                  stroke="#18181B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                {/* Nose */}
                <path d="M22 15.5 C27 17, 31 18.5, 34 20 C31 21.5, 27 23, 22 24.5 Z" fill="#18181B" />
                {/* Fins */}
                <path d="M-8 14 L-14 6 L0 12 Z" fill="#EA6A0B" stroke="#18181B" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M-8 26 L-14 34 L0 28 Z" fill="#EA6A0B" stroke="#18181B" strokeWidth="1.8" strokeLinejoin="round" />
                {/* Window */}
                <circle cx="10" cy="20" r="4.2" fill="#E0F2FE" stroke="#18181B" strokeWidth="1.8" />
              </g>
            </svg>
            <span className="mt-1 font-[family-name:var(--font-fredoka)] text-base font-extrabold tracking-tight text-[#EA6A0B]">
              CPS TEST
            </span>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.cps.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.cps.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 10: Qaysi biri katta? (2 Contrasting Black Tower Silhouettes Banner) */}
        <Link
          href="/games/bigger"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#FAF8F5] via-white to-[#FFF3E8] flex flex-col items-center justify-end border-b border-[#ECE7DF] px-4 pt-4 pb-3">
            <span className="absolute top-3 left-3 rounded-full bg-[#18181B] px-2.5 py-0.5 font-[family-name:var(--font-fredoka)] text-[11px] font-bold text-white">
              ? ×
            </span>
            <svg
              viewBox="0 0 170 98"
              className="h-24 w-40 transition-transform duration-300 group-hover:scale-105"
              aria-hidden="true"
            >
              {/* Baseline */}
              <line x1="12" y1="88" x2="158" y2="88" stroke="#ECE7DF" strokeWidth="3" strokeLinecap="round" />
              {/* Left Giant Silhouette (Burj-style) */}
              <path
                d="M52 6 L54 6 L55 24 L57 24 L58 42 L61 42 L62 60 L66 60 L68 76 L72 76 L75 88 L31 88 L34 76 L38 76 L40 60 L44 60 L45 42 L48 42 L49 24 L51 24 Z"
                fill="#18181B"
              />
              {/* Right Smaller Tower + Mandarin Dashed Ghost Comparison */}
              <path
                d="M114 44 L116 44 L117 55 C119 68, 124 78, 134 88 L125 88 C122 82, 119 80, 115 80 C111 80, 108 82, 105 88 L96 88 C106 78, 111 68, 113 55 Z"
                fill="#18181B"
              />
              {/* Mandarin dashed outline ghost behind smaller tower */}
              <path
                d="M115 16 L117 16 L119 36 C122 55, 128 71, 142 88 L88 88 C102 71, 108 55, 111 36 L113 16 Z"
                fill="rgba(255,122,24,0.12)"
                stroke="#FF7A18"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            </svg>
            <span className="mt-1 font-[family-name:var(--font-fredoka)] text-sm font-bold text-[#18181B]">
              {t.games.bigger.title}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.bigger.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.bigger.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 11: Labirint (Minimal Charcoal + Mandarin Maze SVG Banner) */}
        <Link
          href="/games/maze"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#FAF8F5] via-white to-[#FFF3E8] flex items-center justify-center border-b border-[#ECE7DF] p-4">
            <svg
              viewBox="0 0 120 120"
              className="h-28 w-28 transition-transform duration-300 group-hover:scale-105"
              aria-hidden="true"
            >
              <rect
                x="10"
                y="10"
                width="100"
                height="100"
                rx="10"
                fill="#FFFFFF"
                stroke="#18181B"
                strokeWidth="4"
              />
              {/* Soft mandarin path */}
              <path
                d="M22 22 H46 V46 H70 V70 H98"
                fill="none"
                stroke="rgba(255, 122, 24, 0.35)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Maze inner walls */}
              <path
                d="M34 10 V34 M10 58 H34 V82 M58 10 V34 H82 M82 34 V58 H58 M34 82 H58 V110 M82 82 H110 M58 58 H34"
                fill="none"
                stroke="#18181B"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Start green dot, Player orb & Finish dot */}
              <circle cx="22" cy="22" r="5" fill="#16A34A" />
              <circle cx="70" cy="46" r="5.5" fill="#FF7A18" />
              <circle cx="98" cy="70" r="5" fill="#EA6A0B" stroke="#18181B" strokeWidth="1.5" />
            </svg>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.maze.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.maze.shortDesc}
            </p>
            <div className="mt-auto pt-4">
              <span className="play-hover-pulse inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A18] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors group-hover:bg-[#EA6A0B]">
                <Play className="h-4 w-4 fill-current" />
                {t.playButton}
              </span>
            </div>
          </div>
        </Link>

        {/* Card 12: Zombi Ops: Antivirus (Unified 2-Chapter 3D FPS Game) */}
        <Link
          href="/games/zombie"
          onClick={() => playClick()}
          className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECE7DF] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A18]/40 hover:shadow-[0_14px_30px_-10px_rgba(255,122,24,0.28)]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#09090B] via-[#18181B] to-[#27272A] flex flex-col items-center justify-center border-b border-[#ECE7DF] p-4 text-white">
            <span className="absolute top-3 left-3 rounded-full border border-[#FF7A18]/40 bg-[#FF7A18]/20 px-2.5 py-0.5 font-[family-name:var(--font-fredoka)] text-[10px] font-extrabold text-[#FF7A18]">
              FPS • 2 BOB
            </span>
            <span className="absolute top-3 right-3 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-extrabold text-cyan-300">
              3D
            </span>
            <svg viewBox="0 0 120 72" className="h-20 w-32 transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
              {/* Tactical Crosshair */}
              <circle cx="60" cy="36" r="24" fill="none" stroke="rgba(255,122,24,0.45)" strokeWidth="2" strokeDasharray="6 4" />
              <line x1="28" y1="36" x2="46" y2="36" stroke="#FF7A18" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="74" y1="36" x2="92" y2="36" stroke="#FF7A18" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="60" y1="8" x2="60" y2="22" stroke="#FF7A18" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="60" y1="50" x2="60" y2="64" stroke="#FF7A18" strokeWidth="2.5" strokeLinecap="round" />
              {/* Glowing Antivirus Vial Center */}
              <rect x="54" y="25" width="12" height="22" rx="3" fill="#06B6D4" stroke="#E0F2FE" strokeWidth="1.8" />
              <rect x="56" y="21" width="8" height="4" rx="1" fill="#F4F4F5" />
            </svg>
            <span className="mt-1 font-[family-name:var(--font-fredoka)] text-base font-bold tracking-tight text-white">
              {t.games.zombieOps.title}
            </span>
          </div>

          <div className="flex flex-1 flex-col p-4">
            <h2 className="font-[family-name:var(--font-fredoka)] text-lg font-bold text-[#18181B]">
              {t.games.zombieOps.title}
            </h2>
            <p className="mt-1 text-sm text-[#52525B] line-clamp-2">
              {t.games.zombieOps.shortDesc}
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
