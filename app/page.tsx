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
      </div>

      {/* Minimal footer */}
      <footer className="mt-auto pt-12 text-center text-xs text-[#71717A]">
        {t.footerText}
      </footer>
    </div>
  );
}
