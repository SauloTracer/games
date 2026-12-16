"use client";

import { Check, Lock, Play } from "lucide-react";
import { BOXES_WORLDS } from "@/components/boxes/game/levels";
import type { BoxesLevel } from "@/components/boxes/game/types";
import { WORLD_THEMES } from "@/components/boxes/components/boxes-board";
import { useLanguage } from "@/components/language-provider";

type BoxesMenuProps = {
  levels: BoxesLevel[];
  currentIndex: number;
  solvedCount: number;
  isUnlocked: (index: number) => boolean;
  isLevelSolved: (index: number) => boolean;
  onPlay: (index: number) => void;
};

export function BoxesMenu({ levels, currentIndex, solvedCount, isUnlocked, isLevelSolved, onPlay }: BoxesMenuProps) {
  const { t } = useLanguage();
  const current = levels[currentIndex];
  const currentLabel = `${t(`boxes.worlds.${current.world}`)} ${current.number}`;

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2 text-center min-[900px]:gap-6 min-[900px]:py-4">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">
        {t("boxes.menu.subtitle")}
      </p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{t("boxes.menu.tagline")}</p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-boxes-soft px-3 py-1.5 text-sm font-semibold text-boxes-ink">
          {t("boxes.menu.progress").replace("{count}", String(solvedCount)).replace("{total}", String(levels.length))}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onPlay(currentIndex)}
        className="inline-flex min-h-12 w-full max-w-sm items-center justify-center gap-2 rounded-xl bg-boxes px-6 text-base font-bold text-ink transition hover:brightness-95"
      >
        <Play size={18} aria-hidden="true" />
        {t("boxes.menu.play").replace("{level}", currentLabel)}
      </button>

      <div className="flex w-full flex-col gap-4 text-left">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-ink">{t("boxes.menu.pickTitle")}</h2>
          <p className="text-[13px] text-subtle">{t("boxes.menu.unlockHint")}</p>
        </div>
        {BOXES_WORLDS.map((world) => {
          const worldLevels = levels.filter((level) => level.world === world);
          const theme = WORLD_THEMES[world];
          return (
            <section key={world} className="flex flex-col gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                <span aria-hidden="true" className="h-3 w-3 rounded" style={{ background: theme.wall }} />
                {t(`boxes.worlds.${world}`)}
              </h3>
              <ul className="grid grid-cols-5 gap-1.5 sm:grid-cols-9">
                {worldLevels.map((level) => {
                  const unlocked = isUnlocked(level.index);
                  const solved = isLevelSolved(level.index);
                  const active = level.index === currentIndex;
                  const label = `${t(`boxes.worlds.${world}`)} ${level.number}`;
                  return (
                    <li key={level.id}>
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onPlay(level.index)}
                        aria-label={unlocked ? `${label}${solved ? ` · ${t("boxes.menu.solved")}` : ""}` : `${label} · ${t("boxes.menu.locked")}`}
                        title={unlocked ? label : t("boxes.menu.locked")}
                        className={`relative flex h-11 w-full items-center justify-center rounded-lg border text-sm font-bold transition disabled:cursor-not-allowed ${
                          active
                            ? "border-ink bg-ink text-white"
                            : unlocked
                              ? "border-line-strong bg-surface text-ink hover:border-ink/40 hover:bg-chip"
                              : "border-line bg-chip text-subtle"
                        }`}
                      >
                        {unlocked ? level.number : <Lock size={14} aria-hidden="true" />}
                        {solved ? (
                          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-snake text-white">
                            <Check size={11} strokeWidth={3} aria-hidden="true" />
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
