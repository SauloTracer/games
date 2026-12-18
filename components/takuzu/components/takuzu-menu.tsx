"use client";

import { History, Loader2, Play, Settings, Share2 } from "lucide-react";

type TakuzuMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  modeLabel: string;
  playLabel: string;
  generatingLabel: string;
  continueLabel: string;
  settingsLabel: string;
  shareLabel: string;
  bestTimeLabel: string;
  solvedLabel: string;
  generating: boolean;
  hasSave: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onSettings: () => void;
  onShare: () => void;
};

export function TakuzuMenu({
  subtitle,
  tagline,
  modeLabel,
  playLabel,
  generatingLabel,
  continueLabel,
  settingsLabel,
  shareLabel,
  bestTimeLabel,
  solvedLabel,
  generating,
  hasSave,
  onPlay,
  onContinue,
  onSettings,
  onShare,
}: TakuzuMenuProps) {
  const secondary =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base";

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-takuzu-soft px-3 py-1.5 text-sm font-semibold text-takuzu-ink">{modeLabel}</span>
        <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{bestTimeLabel}</span>
        <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{solvedLabel}</span>
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        {hasSave ? (
          <button type="button" onClick={onContinue} disabled={generating} className={`col-span-2 min-[900px]:col-span-1 ${secondary}`}>
            <History size={18} aria-hidden="true" />
            {continueLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onPlay}
          disabled={generating}
          className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-takuzu px-6 text-base font-bold text-ink transition hover:brightness-95 disabled:opacity-70 min-[900px]:col-span-1"
        >
          {generating ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          {generating ? generatingLabel : playLabel}
        </button>
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
        <button type="button" onClick={onShare} className={secondary}>
          <Share2 size={18} aria-hidden="true" />
          {shareLabel}
        </button>
      </div>
    </div>
  );
}
