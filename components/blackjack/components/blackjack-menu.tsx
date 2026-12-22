"use client";

import { Play, RotateCcw, Settings } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { BlackjackThumb } from "@/components/blackjack/components/blackjack-thumb";
import { START_CHIPS } from "@/components/blackjack/game/engine";

type BlackjackMenuProps = {
  /** Fichas e rodada guardadas; null para quem ainda não começou. */
  chips: number | null;
  onPlay: () => void;
  onRestart: () => void;
  onSettings: () => void;
};

export function BlackjackMenu({ chips, onPlay, onRestart, onSettings }: BlackjackMenuProps) {
  const { t } = useLanguage();
  const secondary =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink transition hover:bg-chip";

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-3 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <div className="rounded-3xl bg-blackjack px-8 py-5">
        <BlackjackThumb />
      </div>
      <p className="max-w-xl text-base leading-7 text-muted md:text-lg">{t("blackjack.menu.subtitle")}</p>
      {chips !== null ? (
        <p className="font-semibold text-ink">{t("blackjack.menu.chips").replace("{value}", String(chips))}</p>
      ) : null}
      <div className="grid w-full max-w-sm gap-2.5">
        <button
          type="button"
          onClick={onPlay}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blackjack px-6 text-base font-bold text-white transition hover:brightness-110"
        >
          <Play size={18} aria-hidden="true" />
          {t(chips !== null ? "blackjack.menu.resume" : "blackjack.menu.play")}
        </button>
        {chips !== null ? (
          <button type="button" onClick={onRestart} className={secondary}>
            <RotateCcw size={18} aria-hidden="true" />
            {t("blackjack.menu.restart").replace("{value}", String(START_CHIPS))}
          </button>
        ) : null}
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {t("blackjack.menu.rules")}
        </button>
      </div>
      <p className="max-w-md text-sm leading-6 text-muted">{t("blackjack.menu.notice")}</p>
    </div>
  );
}
