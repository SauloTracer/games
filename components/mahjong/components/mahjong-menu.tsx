"use client";

import { Play, Settings, Share2 } from "lucide-react";
import type { MahjongLayoutId } from "@/components/mahjong/game/types";

type MahjongMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  layoutLabel: string;
  layouts: Array<{ id: MahjongLayoutId; label: string; detail: string }>;
  layout: MahjongLayoutId;
  playLabel: string;
  settingsLabel: string;
  shareLabel: string;
  bestTimeLabel: string;
  winsLabel: string;
  onLayout: (layout: MahjongLayoutId) => void;
  onPlay: () => void;
  onSettings: () => void;
  onShare: () => void;
};

export function MahjongMenu({
  subtitle,
  tagline,
  layoutLabel,
  layouts,
  layout,
  playLabel,
  settingsLabel,
  shareLabel,
  bestTimeLabel,
  winsLabel,
  onLayout,
  onPlay,
  onSettings,
  onShare,
}: MahjongMenuProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>

      <div role="group" aria-label={layoutLabel} className="grid w-full max-w-md grid-cols-3 gap-2">
        {layouts.map((option) => {
          const active = option.id === layout;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onLayout(option.id)}
              className={`flex min-h-16 flex-col items-center justify-center rounded-xl border px-2 py-2 transition ${
                active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
              }`}
            >
              <span className="text-[15px] font-bold">{option.label}</span>
              <span className={`text-xs font-semibold ${active ? "text-white/75" : "text-subtle"}`}>{option.detail}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-mahjong-soft px-3 py-1.5 text-sm font-semibold text-mahjong-ink">{bestTimeLabel}</span>
        <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{winsLabel}</span>
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        <button
          type="button"
          onClick={onPlay}
          className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-mahjong px-6 text-base font-bold text-ink transition hover:brightness-95 min-[900px]:col-span-1"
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
