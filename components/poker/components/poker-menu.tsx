"use client";

import { Play, RotateCcw, Settings } from "lucide-react";
import { Segmented } from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import type { PokerDifficulty } from "@/components/poker/game/types";

type PokerMenuProps = {
  opponents: number;
  difficulty: PokerDifficulty;
  canResume: boolean;
  onOpponentsChange: (opponents: number) => void;
  onDifficultyChange: (difficulty: PokerDifficulty) => void;
  onPlay: () => void;
  onResume: () => void;
  onSettings: () => void;
};

export function PokerMenu({
  opponents,
  difficulty,
  canResume,
  onOpponentsChange,
  onDifficultyChange,
  onPlay,
  onResume,
  onSettings,
}: PokerMenuProps) {
  const { t } = useLanguage();
  const secondary =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink transition hover:bg-chip";
  const primary =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-poker px-6 text-base font-bold text-white transition hover:brightness-110";

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-3 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl text-base leading-7 text-muted md:text-lg">{t("poker.menu.subtitle")}</p>

      <div className="flex flex-col items-center gap-3">
        <p className="font-semibold text-ink">{t("poker.menu.opponents")}</p>
        <Segmented
          label={t("poker.menu.opponents")}
          options={[1, 2, 3, 4, 5].map((value) => ({
            key: String(value),
            label: String(value),
            active: opponents === value,
            onClick: () => onOpponentsChange(value),
          }))}
        />
        <p className="mt-1 font-semibold text-ink">{t("poker.menu.difficulty")}</p>
        <Segmented
          label={t("poker.menu.difficulty")}
          options={(["easy", "medium", "hard"] as PokerDifficulty[]).map((value) => ({
            key: value,
            label: t(`poker.difficulty.${value}`),
            active: difficulty === value,
            onClick: () => onDifficultyChange(value),
          }))}
        />
      </div>

      <div className="grid w-full max-w-sm gap-2.5">
        {canResume ? (
          <button type="button" onClick={onResume} className={primary}>
            <Play size={18} aria-hidden="true" />
            {t("poker.menu.resume")}
          </button>
        ) : null}
        <button type="button" onClick={onPlay} className={canResume ? secondary : primary}>
          {canResume ? <RotateCcw size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          {canResume ? t("poker.menu.newGame") : t("poker.menu.play")}
        </button>
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {t("poker.settings.title")}
        </button>
      </div>
      <p className="max-w-md text-sm leading-6 text-muted">{t("poker.menu.noMoney")}</p>
    </div>
  );
}
