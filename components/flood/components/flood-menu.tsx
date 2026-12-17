"use client";

import { Play, Settings, Share2 } from "lucide-react";
import { FLOOD_COLORS } from "@/components/flood/game/palette";

type FloodMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  levelLabel: string;
  levels: { id: string; label: string; detail: string; active: boolean; onSelect: () => void }[];
  playLabel: string;
  settingsLabel: string;
  shareLabel: string;
  bestMovesLabel: string;
  winsLabel: string;
  onPlay: () => void;
  onSettings: () => void;
  onShare: () => void;
};

/** Faixa decorativa: uma "maré" de cores entrando da esquerda. */
function TidePreview() {
  const rows = [
    [0, 0, 0, 0, 1, 3, 2, 4],
    [0, 0, 0, 2, 2, 1, 3, 3],
    [0, 0, 4, 1, 3, 3, 2, 1],
  ];
  return (
    <div aria-hidden="true" className="grid grid-cols-8 gap-1 rounded-xl bg-chip p-1.5">
      {rows.flat().map((color, index) => (
        <span key={index} className="h-5 w-5 rounded-[5px] sm:h-6 sm:w-6" style={{ backgroundColor: FLOOD_COLORS[color].fill }} />
      ))}
    </div>
  );
}

export function FloodMenu({
  subtitle,
  tagline,
  levelLabel,
  levels,
  playLabel,
  settingsLabel,
  shareLabel,
  bestMovesLabel,
  winsLabel,
  onPlay,
  onSettings,
  onShare,
}: FloodMenuProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <TidePreview />
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>

      <div role="group" aria-label={levelLabel} className="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-4">
        {levels.map((level) => (
          <button
            key={level.id}
            type="button"
            aria-pressed={level.active}
            onClick={level.onSelect}
            className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-2 py-2 transition ${
              level.active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
            }`}
          >
            <span className="text-sm font-bold">{level.label}</span>
            <span className={`text-xs font-semibold ${level.active ? "text-white/75" : "text-subtle"}`}>{level.detail}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-flood-soft px-3 py-1.5 text-sm font-semibold text-flood-ink">{bestMovesLabel}</span>
        <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{winsLabel}</span>
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        <button
          type="button"
          onClick={onPlay}
          className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-flood px-6 text-base font-bold text-ink transition hover:brightness-95 min-[900px]:col-span-1"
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
