"use client";

import { SENHA_PALETTE } from "@/components/senha/game/engine";
import type { SenhaPeg as PegValue } from "@/components/senha/game/types";

type SenhaPegProps = {
  value: PegValue;
  showNumber: boolean;
  /** "md" para o tabuleiro, "lg" para a paleta de cores. */
  size?: "sm" | "md" | "lg";
  selected?: boolean;
  hidden?: boolean;
};

const sizeClass = {
  sm: "h-6 w-6 text-[11px]",
  md: "h-[clamp(1.9rem,8.5vw,2.25rem)] w-[clamp(1.9rem,8.5vw,2.25rem)] text-[13px]",
  lg: "h-11 w-11 text-[15px] sm:h-12 sm:w-12",
};

/** Um pino colorido. Vazio vira um encaixe tracejado; `hidden` mostra a senha coberta. */
export function SenhaPeg({ value, showNumber, size = "md", selected = false, hidden = false }: SenhaPegProps) {
  const base = `inline-flex shrink-0 items-center justify-center rounded-full font-display font-extrabold leading-none ${sizeClass[size]}`;
  const ring = selected ? "ring-[3px] ring-ink ring-offset-2 ring-offset-surface" : "";

  if (hidden) {
    return (
      <span aria-hidden="true" className={`${base} bg-ink text-white ${ring}`}>
        ?
      </span>
    );
  }

  if (value === null) {
    return <span aria-hidden="true" className={`${base} border-2 border-dashed border-line-strong bg-ground ${ring}`} />;
  }

  const color = SENHA_PALETTE[value];
  return (
    <span
      aria-hidden="true"
      className={`${base} shadow-[inset_0_-3px_0_rgba(22,35,63,0.18)] ${ring}`}
      style={{ backgroundColor: color.fill, color: color.text }}
    >
      {showNumber ? value + 1 : null}
    </span>
  );
}
