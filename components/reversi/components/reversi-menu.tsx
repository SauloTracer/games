"use client";

import { Play, Settings } from "lucide-react";

type ReversiMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  modeLabel: string;
  recordLabel: string | null;
  playLabel: string;
  settingsLabel: string;
  onPlay: () => void;
  onSettings: () => void;
};

export function ReversiMenu({
  subtitle,
  tagline,
  modeLabel,
  recordLabel,
  playLabel,
  settingsLabel,
  onPlay,
  onSettings,
}: ReversiMenuProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <svg aria-hidden="true" width="96" height="96" viewBox="0 0 96 96" className="max-[899px]:h-16 max-[899px]:w-16">
        <rect x="2" y="2" width="92" height="92" rx="14" fill="#8B6CD9" />
        <circle cx="30" cy="30" r="15" fill="#FFFFFF" />
        <circle cx="66" cy="30" r="15" fill="#16233F" />
        <circle cx="30" cy="66" r="15" fill="#16233F" />
        <circle cx="66" cy="66" r="15" fill="#FFFFFF" />
      </svg>
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-reversi-soft px-3 py-1.5 text-sm font-semibold text-reversi-ink">{modeLabel}</span>
        {recordLabel ? <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{recordLabel}</span> : null}
      </div>

      <div className="grid w-full max-w-sm gap-3">
        <button
          type="button"
          onClick={onPlay}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-reversi px-6 text-base font-bold text-white transition hover:brightness-95"
        >
          <Play size={18} aria-hidden="true" />
          {playLabel}
        </button>
        <button
          type="button"
          onClick={onSettings}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 text-base font-semibold text-ink transition hover:bg-chip"
        >
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
      </div>
    </div>
  );
}
