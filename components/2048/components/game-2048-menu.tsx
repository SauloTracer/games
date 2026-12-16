"use client";

import { Play, RotateCcw, Settings, Share2 } from "lucide-react";

type Props = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  playLabel: string;
  continueLabel: string;
  newGameLabel: string;
  settingsLabel: string;
  shareLabel: string;
  bestScoreLabel: string;
  bestTileLabel: string;
  hasSave: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onSettings: () => void;
  onShare: () => void;
};

const secondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold min-[900px]:px-6 min-[900px]:text-base text-ink transition hover:bg-chip";

export function Game2048Menu({
  subtitle,
  tagline,
  playLabel,
  continueLabel,
  newGameLabel,
  settingsLabel,
  shareLabel,
  bestScoreLabel,
  bestTileLabel,
  hasSave,
  onPlay,
  onContinue,
  onSettings,
  onShare,
}: Props) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-game2048-soft px-3 py-1.5 text-sm font-semibold text-game2048-ink">{bestScoreLabel}</span>
        <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{bestTileLabel}</span>
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        <button
          type="button"
          onClick={hasSave ? onContinue : onPlay}
          className="col-span-2 inline-flex min-h-12 min-[900px]:col-span-1 items-center justify-center gap-2 rounded-xl bg-game2048 px-6 text-base font-bold text-white transition hover:brightness-95"
        >
          <Play size={18} aria-hidden="true" />
          {hasSave ? continueLabel : playLabel}
        </button>
        {hasSave ? (
          <button type="button" onClick={onPlay} className={`col-span-2 min-[900px]:col-span-1 ${secondary}`}>
            <RotateCcw size={18} aria-hidden="true" />
            {newGameLabel}
          </button>
        ) : null}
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
