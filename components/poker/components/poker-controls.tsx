"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { CHIP, potTotal, type PokerOptions } from "@/components/poker/game/engine";
import type { PokerAction, PokerState } from "@/components/poker/game/types";

const button =
  "flex min-h-12 min-w-0 flex-col items-center justify-center rounded-xl px-2 py-1 text-[15px] font-bold leading-tight transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const quiet = `${button} border border-line-strong bg-surface text-ink hover:bg-chip`;
const strong = `${button} bg-ink text-white hover:bg-ink-soft`;
const accent = `${button} bg-poker text-white hover:brightness-110`;

/** Botões da vez da pessoa. Quem usa troca a `key` a cada vez, para o painel de aumento fechar. */
export function PokerControls({ state, options, onAction }: { state: PokerState; options: PokerOptions; onAction: (action: PokerAction) => void }) {
  const { t } = useLanguage();
  const { toCall, canRaise, minTo, maxTo } = options;
  const [raising, setRaising] = useState(false);
  const [amount, setAmount] = useState(minTo);

  const opening = state.currentBet === 0;
  const onlyAllIn = minTo === maxTo;
  const clamp = (value: number) => Math.min(maxTo, Math.max(minTo, Math.round(value / CHIP) * CHIP));
  const potSize = potTotal(state) + toCall;
  const presets = [
    { key: "min", value: minTo },
    { key: "half", value: clamp(state.currentBet + potSize / 2) },
    { key: "pot", value: clamp(state.currentBet + potSize) },
    { key: "allIn", value: maxTo },
  ];

  const raise = () => {
    if (!canRaise) return;
    if (onlyAllIn) onAction({ type: "raise", to: maxTo });
    else setRaising(true);
  };

  // F, C e R, menos com o foco em um campo ou com um atalho do navegador.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || target?.closest("input:not([type=range]), select, textarea")) return;
      const key = event.key.toLowerCase();
      if (key === "escape" && raising) setRaising(false);
      else if (key === "f" && toCall > 0) onAction({ type: "fold" });
      else if (key === "c") onAction(toCall ? { type: "call" } : { type: "check" });
      else if (key === "r" && canRaise && !raising) {
        if (onlyAllIn) return;
        setRaising(true);
      } else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canRaise, onAction, onlyAllIn, raising, toCall]);

  if (raising) {
    const label = amount === maxTo ? t("poker.actions.allIn") : t(opening ? "poker.actions.bet" : "poker.actions.raiseTo");
    return (
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-4 gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.key}
              type="button"
              aria-pressed={amount === preset.value}
              onClick={() => setAmount(preset.value)}
              className={`min-h-11 rounded-lg px-1 text-[13px] font-semibold leading-tight ${
                amount === preset.value ? "bg-poker-ink text-white" : "bg-poker-soft text-poker-ink"
              }`}
            >
              {t(`poker.presets.${preset.key}`)}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t("poker.actions.less")}
            onClick={() => setAmount(clamp(amount - state.bigBlind))}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line-strong text-ink"
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <input
            type="range"
            min={minTo}
            max={maxTo}
            step={CHIP}
            value={amount}
            onChange={(event) => setAmount(clamp(Number(event.target.value)))}
            aria-label={t("poker.actions.amount")}
            className="h-11 min-w-0 flex-1 accent-poker"
          />
          <button
            type="button"
            aria-label={t("poker.actions.more")}
            onClick={() => setAmount(clamp(amount + state.bigBlind))}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line-strong text-ink"
          >
            <Plus size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <button type="button" onClick={() => setRaising(false)} className={quiet}>
            {t("poker.actions.cancel")}
          </button>
          <button type="button" autoFocus onClick={() => onAction({ type: "raise", to: amount })} className={accent}>
            <span className="tabular-nums">
              {label} {amount}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid gap-2 ${toCall > 0 && canRaise ? "grid-cols-3" : toCall > 0 || canRaise ? "grid-cols-2" : "grid-cols-1"}`}>
      {toCall > 0 ? (
        <button type="button" onClick={() => onAction({ type: "fold" })} className={quiet}>
          {t("poker.actions.fold")}
        </button>
      ) : null}
      <button type="button" onClick={() => onAction(toCall ? { type: "call" } : { type: "check" })} className={strong}>
        {toCall ? (
          <span className="tabular-nums">
            {t("poker.actions.call")} {toCall}
          </span>
        ) : (
          t("poker.actions.check")
        )}
      </button>
      {canRaise ? (
        <button type="button" onClick={raise} className={accent}>
          {onlyAllIn ? `${t("poker.actions.allIn")} ${maxTo}` : t(opening ? "poker.actions.bet" : "poker.actions.raise")}
        </button>
      ) : null}
    </div>
  );
}
