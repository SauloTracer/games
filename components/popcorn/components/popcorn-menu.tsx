"use client";

import { Lock, Play, Settings } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { PopcornThumb } from "@/components/popcorn/components/popcorn-thumb";
import { STAGES } from "@/components/popcorn/game/levels";

type PopcornMenuProps = {
  unlocked: number;
  bestScore: number;
  onPlay: (stage: number) => void;
  onSettings: () => void;
};

export function PopcornMenu({ unlocked, bestScore, onPlay, onSettings }: PopcornMenuProps) {
  const { t } = useLanguage();
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px]">
      <div className="rounded-2xl bg-popcorn-soft px-6 py-3">
        <PopcornThumb className="h-20 w-auto min-[900px]:h-28" />
      </div>
      <p className="max-w-xl text-base leading-7 text-muted max-[899px]:hidden">{t("popcorn.menu.subtitle")}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{t("popcorn.menu.tagline")}</p>
      <span className="rounded-lg bg-popcorn-soft px-3 py-1.5 text-sm font-semibold text-popcorn-ink">
        {t("popcorn.menu.best").replace("{score}", String(bestScore))}
      </span>

      <div className="grid w-full max-w-sm gap-3">
        <button
          type="button"
          onClick={() => onPlay(unlocked)}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-popcorn px-6 text-base font-bold text-white transition hover:brightness-95"
        >
          <Play size={18} aria-hidden="true" />
          {unlocked ? t("popcorn.menu.continue").replace("{stage}", String(unlocked + 1)) : t("popcorn.menu.play")}
        </button>
        <button
          type="button"
          onClick={onSettings}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip"
        >
          <Settings size={18} aria-hidden="true" />
          {t("popcorn.settings.title")}
        </button>
        <p className="mt-1 text-xs font-bold uppercase tracking-[0.08em] text-subtle">{t("popcorn.menu.stages")}</p>
        <div className="grid grid-cols-6 gap-2">
          {STAGES.map((_, stage) => {
            const locked = stage > unlocked;
            return (
              <button
                key={stage}
                type="button"
                disabled={locked}
                onClick={() => onPlay(stage)}
                aria-label={t(locked ? "popcorn.menu.stageLocked" : "popcorn.menu.stage").replace("{stage}", String(stage + 1))}
                className="flex h-11 items-center justify-center rounded-xl bg-popcorn-soft font-display text-lg font-extrabold text-popcorn-ink transition hover:brightness-95 disabled:bg-chip disabled:text-subtle"
              >
                {locked ? <Lock size={15} aria-hidden="true" /> : stage + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
