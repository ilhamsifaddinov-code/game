"use client";

import Link from "next/link";
import { ArrowLeft, HardDrive } from "lucide-react";
import { useApp } from "./AppContext";
import { playClick } from "@/lib/sound";

interface GameIntroBarProps {
  title: string;
  intro: string;
  rules: string;
  badge?: string;
  rightSlot?: React.ReactNode;
}

export function GameIntroBar({
  title,
  intro,
  rules,
  badge,
  rightSlot,
}: GameIntroBarProps) {
  const { t } = useApp();

  return (
    <section className="mx-auto w-full max-w-4xl px-4 pt-5 pb-4 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          onClick={() => playClick()}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#ECE7DF] bg-white px-3.5 py-2 text-sm font-semibold text-[#18181B] shadow-xs transition-all hover:-translate-x-0.5 hover:border-[#FF7A18]/40 hover:bg-[#FFF3E8] hover:text-[#EA6A0B]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.backHome.replace("← ", "")}</span>
        </Link>

        {rightSlot ? <div>{rightSlot}</div> : null}
      </div>

      <div className="rounded-2xl border border-[#ECE7DF] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-[family-name:var(--font-fredoka)] text-2xl font-bold text-[#18181B] sm:text-3xl">
            {title}
          </h1>
          {badge ? (
            <span className="rounded-full bg-[#FFF3E8] px-2.5 py-1 text-xs font-bold text-[#EA6A0B]">
              {badge}
            </span>
          ) : null}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[#3F3F46] sm:text-base">
          {intro}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] sm:text-sm">
          {rules}
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-medium text-[#52525B] border border-[#ECE7DF]">
          <HardDrive className="h-3.5 w-3.5 text-[#FF7A18] shrink-0" />
          <span>{t.localSaveNote}</span>
        </div>
      </div>
    </section>
  );
}
