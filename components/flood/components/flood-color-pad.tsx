"use client";

import { FLOOD_COLORS, symbolColor } from "@/components/flood/game/palette";

type FloodColorPadProps = {
  colors: number;
  currentColor: number;
  disabled: boolean;
  symbolsEnabled: boolean;
  label: string;
  colorName: (key: string) => string;
  onPickColor: (color: number) => void;
};

/** Botões de cor: a jogada principal (também funciona tocando no tabuleiro ou com 1–7). */
export function FloodColorPad({ colors, currentColor, disabled, symbolsEnabled, label, colorName, onPickColor }: FloodColorPadProps) {
  return (
    <div role="group" aria-label={label} className="flex w-full flex-wrap justify-center gap-2 sm:gap-3">
      {FLOOD_COLORS.slice(0, colors).map((color, index) => {
        const current = index === currentColor;
        return (
          <button
            key={color.key}
            type="button"
            onClick={() => onPickColor(index)}
            disabled={disabled || current}
            aria-label={`${colorName(color.key)} (${index + 1})`}
            title={`${colorName(color.key)} (${index + 1})`}
            className={`relative flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold shadow-[0_2px_0_rgba(22,35,63,0.18)] transition sm:h-14 sm:w-14 ${
              current
                ? "cursor-default opacity-40 ring-2 ring-ink ring-offset-2"
                : "hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
            }`}
            style={{ backgroundColor: color.fill, color: symbolColor(index) }}
          >
            {symbolsEnabled ? <span aria-hidden="true">{color.symbol}</span> : null}
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface text-[11px] font-bold text-ink shadow [@media(pointer:coarse)]:hidden"
            >
              {index + 1}
            </span>
          </button>
        );
      })}
    </div>
  );
}
