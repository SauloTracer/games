"use client";

import { Play, RotateCcw, Settings } from "lucide-react";
import { Segmented } from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { LUDO_COLORS, LudoPieceIcon } from "@/components/ludo/components/ludo-piece";
import { COLORS } from "@/components/ludo/game/engine";
import { MAX_NAME_LENGTH } from "@/components/ludo/services/storage";
import type { LudoColor, LudoDifficulty, LudoSeat } from "@/components/ludo/game/types";

const SEATS: LudoSeat[] = ["human", "cpu", "empty"];

type LudoMenuProps = {
  seats: LudoSeat[];
  names: string[];
  difficulty: LudoDifficulty;
  canStart: boolean;
  canResume: boolean;
  colorName: (color: LudoColor) => string;
  onPeopleChange: (people: number) => void;
  onSeatChange: (color: LudoColor, seat: LudoSeat) => void;
  onNameChange: (color: LudoColor, name: string) => void;
  onDifficultyChange: (difficulty: LudoDifficulty) => void;
  onPlay: () => void;
  onResume: () => void;
  onSettings: () => void;
};

export function LudoMenu({
  seats,
  names,
  difficulty,
  canStart,
  canResume,
  colorName,
  onPeopleChange,
  onSeatChange,
  onNameChange,
  onDifficultyChange,
  onPlay,
  onResume,
  onSettings,
}: LudoMenuProps) {
  const { t } = useLanguage();
  const people = seats.filter((seat) => seat === "human").length;
  const secondary =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink transition hover:bg-chip disabled:cursor-not-allowed disabled:opacity-50";
  const primary =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-ludo px-6 text-base font-bold text-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-3 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{t("ludo.menu.subtitle")}</p>

      <div className="flex w-full max-w-md flex-col items-center gap-3">
        <p className="font-semibold text-ink">{t("ludo.menu.people")}</p>
        <Segmented
          label={t("ludo.menu.people")}
          options={[1, 2, 3, 4].map((value) => ({
            key: String(value),
            label: String(value),
            active: people === value,
            onClick: () => onPeopleChange(value),
          }))}
        />
        <div className="grid w-full grid-cols-2 gap-2">
          {COLORS.map((color) => (
            <div
              key={color}
              className="flex min-w-0 flex-col gap-1.5 rounded-xl border-2 p-2.5 text-left"
              style={{ borderColor: LUDO_COLORS[color].fill, order: [0, 1, 3, 2][color] }}
            >
              <div className="flex h-10 items-center gap-2 text-sm font-bold text-ink">
                <LudoPieceIcon color={color} />
                {seats[color] === "human" ? (
                  <input
                    type="text"
                    value={names[color]}
                    onChange={(event) => onNameChange(color, event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    maxLength={MAX_NAME_LENGTH}
                    placeholder={t("ludo.menu.name")}
                    aria-label={t("ludo.menu.nameLabel").replace("{color}", colorName(color))}
                    autoComplete="off"
                    enterKeyHint="done"
                    className="h-10 w-full min-w-0 rounded-lg border border-line-strong bg-surface px-2 text-base font-semibold text-ink placeholder:font-normal placeholder:text-subtle"
                  />
                ) : (
                  colorName(color)
                )}
              </div>
              <select
                aria-label={t("ludo.menu.seatLabel").replace("{color}", colorName(color))}
                value={seats[color]}
                onChange={(event) => onSeatChange(color, event.target.value as LudoSeat)}
                className="h-11 w-full min-w-0 rounded-lg border border-line-strong bg-surface px-2 text-base font-semibold text-ink"
              >
                {SEATS.map((seat) => (
                  <option key={seat} value={seat}>
                    {t(`ludo.seat.${seat}`)}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
        {seats.includes("cpu") ? (
          <Segmented
            label={t("ludo.settings.difficulty")}
            options={(["easy", "hard"] as LudoDifficulty[]).map((value) => ({
              key: value,
              label: t(`ludo.difficulty.${value}`),
              active: difficulty === value,
              onClick: () => onDifficultyChange(value),
            }))}
          />
        ) : null}
        {!canStart ? (
          <p role="status" className="text-sm font-semibold text-ludo-ink">
            {t("ludo.menu.needPlayers")}
          </p>
        ) : null}
      </div>

      <div className="grid w-full max-w-sm gap-2.5">
        {canResume ? (
          <button type="button" onClick={onResume} className={primary}>
            <Play size={18} aria-hidden="true" />
            {t("ludo.menu.resume")}
          </button>
        ) : null}
        <button type="button" onClick={onPlay} disabled={!canStart} className={canResume ? secondary : primary}>
          {canResume ? <RotateCcw size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          {canResume ? t("ludo.menu.newGame") : t("ludo.menu.play")}
        </button>
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {t("ludo.menu.rules")}
        </button>
      </div>
    </div>
  );
}
