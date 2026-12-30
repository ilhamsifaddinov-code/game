"use client";

import Link from "next/link";
import { useApp } from "./AppContext";
import { playClick } from "@/lib/sound";

export function Header() {
  const { lang, setLang, soundEnabled, toggleSound, t } = useApp();

  return (
    <header className="w-full border-b border-[#ECE7DF] bg-[#FAF8F5]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          onClick={() => playClick()}
          className="inline-flex items-baseline gap-0.5 rounded-xl px-1.5 py-1 transition-transform active:scale-95"
          aria-label="just. home"
        >
          <span className="font-[family-name:var(--font-fredoka)] text-3xl font-bold tracking-tight text-[#18181B]">
            just
          </span>
          <span
            className="inline-block h-2 w-2 rounded-full bg-[#FF7A18] ml-0.5"
            aria-hidden="true"
          />
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? t.soundOn : t.soundOff}
            title={soundEnabled ? t.soundOn : t.soundOff}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#ECE7DF] bg-white px-3 text-lg shadow-xs transition-colors hover:border-[#FF7A18]/40 hover:bg-[#FFF3E8] active:scale-95 cursor-pointer"
          >
            <span aria-hidden="true">{soundEnabled ? "🔊" : "🔇"}</span>
          </button>

          <div
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#ECE7DF] bg-white p-1 shadow-xs"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => setLang("uz")}
              className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold tracking-wide transition-colors cursor-pointer ${
                lang === "uz"
                  ? "bg-[#FF7A18] text-white shadow-xs"
                  : "text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              O‘Z
            </button>
            <button
              type="button"
              onClick={() => setLang("kaa")}
              className={`min-h-[34px] rounded-lg px-2.5 text-xs font-bold tracking-wide transition-colors cursor-pointer ${
                lang === "kaa"
                  ? "bg-[#FF7A18] text-white shadow-xs"
                  : "text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              QAA
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
