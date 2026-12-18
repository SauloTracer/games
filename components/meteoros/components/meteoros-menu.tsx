"use client";

import { Play, Settings, Share2 } from "lucide-react";

type MeteorosMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  playLabel: string;
  settingsLabel: string;
  shareLabel: string;
  bestScoreLabel: string;
  onPlay: () => void;
  onSettings: () => void;
  onShare: () => void;
};

export function MeteorosMenu({
  subtitle,
  tagline,
  playLabel,
  settingsLabel,
  shareLabel,
  bestScoreLabel,
  onPlay,
  onSettings,
  onShare,
}: MeteorosMenuProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <MeteorosEmblem />
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>
      <span className="inline-flex rounded-lg bg-meteoros-soft px-3 py-1.5 text-sm font-semibold text-meteoros-ink">
        {bestScoreLabel}
      </span>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        <button
          type="button"
          onClick={onPlay}
          className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-meteoros px-6 text-base font-bold text-ink transition hover:brightness-95 min-[900px]:col-span-1"
        >
          <Play size={18} aria-hidden="true" />
          {playLabel}
        </button>
        <button
          type="button"
          onClick={onSettings}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
        <button
          type="button"
          onClick={onShare}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Share2 size={18} aria-hidden="true" />
          {shareLabel}
        </button>
      </div>
    </div>
  );
}

/** Pequena cena decorativa: a nave e duas rochas. */
function MeteorosEmblem() {
  return (
    <svg aria-hidden="true" width="150" height="90" viewBox="0 0 150 90" className="max-[899px]:hidden">
      <rect width="150" height="90" rx="16" fill="#0B1024" />
      <g fill="#FFFFFF" opacity="0.7">
        <circle cx="18" cy="16" r="1.2" />
        <circle cx="132" cy="70" r="1.2" />
        <circle cx="96" cy="12" r="1" />
        <circle cx="40" cy="74" r="1" />
      </g>
      <path d="M112 22l14 6 5 13-6 12-14 3-11-9 1-15z" fill="#1E2747" stroke="#CBD2E4" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M30 52l9 3 2 8-6 6-9-1-3-8z" fill="#1E2747" stroke="#CBD2E4" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M66 58l20-8-8 20-3-9z" fill="#9D8CF5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="94" cy="40" r="2.5" fill="#FFD166" />
    </svg>
  );
}
