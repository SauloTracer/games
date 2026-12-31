"use client";

import { Lightbulb, Settings } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { BlackjackChip } from "@/components/blackjack/components/blackjack-chip";
import { canBet, canDeal, CHIP_VALUES, clampBet, isBroke, START_CHIPS } from "@/components/blackjack/game/engine";
import type { BlackjackAction, BlackjackState } from "@/components/blackjack/game/types";

export const ACTIONS: BlackjackAction[] = ["hit", "stand", "double", "split", "surrender"];

type BlackjackControlsProps = {
  state: BlackjackState;
  actions: BlackjackAction[];
  tip: BlackjackAction | null;
  onBet: (bet: number) => void;
  onDeal: () => void;
  onAction: (action: BlackjackAction) => void;
  onInsurance: (accept: boolean) => void;
  onTip: () => void;
  onRefill: () => void;
  onSettings: () => void;
};

const primary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blackjack px-3 text-[15px] font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40";
const secondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip disabled:cursor-not-allowed disabled:opacity-40";

/** Embaixo da mesa: apostar, jogar a mão ou responder ao seguro, conforme a fase da rodada. */
export function BlackjackControls({ state, actions, tip, onBet, onDeal, onAction, onInsurance, onTip, onRefill, onSettings }: BlackjackControlsProps) {
  const { t } = useLanguage();

  // Entre uma rodada e outra, os ajustes ficam ao lado do botão principal.
  const settingsButton = (
    <button type="button" onClick={onSettings} className={`${secondary} shrink-0`}>
      <Settings size={18} aria-hidden="true" />
      {t("chrome.settings")}
    </button>
  );

  if (isBroke(state)) {
    return (
      <div className="flex gap-2">
        <button type="button" onClick={onRefill} className={`${primary} min-w-0 flex-1`}>
          {t("blackjack.controls.refill").replace("{value}", String(START_CHIPS))}
        </button>
        {settingsButton}
      </div>
    );
  }

  if (canBet(state)) {
    return (
      <div className="flex flex-col gap-2">
        <div role="group" aria-label={t("blackjack.controls.chooseBet")} className="flex items-center justify-between gap-1">
          {CHIP_VALUES.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onBet(state.bet + value)}
              disabled={clampBet(state.bet + value, state.chips) !== state.bet + value}
              aria-label={t("blackjack.controls.addChip").replace("{value}", String(value))}
              className="min-w-0 max-w-14 flex-1 rounded-full transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-35"
              style={{ touchAction: "manipulation" }}
            >
              <BlackjackChip value={value} className="h-auto w-full" />
            </button>
          ))}
          <button type="button" onClick={() => onBet(0)} disabled={state.bet === 0} className={`${secondary} shrink-0`}>
            {t("blackjack.controls.clear")}
          </button>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onDeal} disabled={!canDeal(state)} className={`${primary} min-w-0 flex-1`}>
            {state.bet ? t("blackjack.controls.deal").replace("{value}", String(state.bet)) : t("blackjack.controls.chooseBet")}
          </button>
          {settingsButton}
        </div>
      </div>
    );
  }

  if (state.phase === "insurance") {
    return (
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => onInsurance(false)} className={primary}>
          {t("blackjack.controls.noInsurance")}
        </button>
        <button type="button" onClick={() => onInsurance(true)} className={secondary}>
          {t("blackjack.controls.insurance").replace("{value}", String(state.hands[0].bet / 2))}
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2" style={{ touchAction: "manipulation" }}>
      {ACTIONS.map((action) => (
        <button
          key={action}
          type="button"
          onClick={() => onAction(action)}
          disabled={!actions.includes(action)}
          className={`${action === "hit" || action === "stand" ? primary : secondary} ${tip === action ? "ring-4 ring-sudoku" : ""}`}
        >
          {t(`blackjack.actions.${action}`)}
        </button>
      ))}
      <button type="button" onClick={onTip} disabled={!actions.length} className={secondary}>
        <Lightbulb size={18} aria-hidden="true" />
        {t("blackjack.controls.tip")}
      </button>
    </div>
  );
}
