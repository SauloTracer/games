"use client";

import { Check, Delete } from "lucide-react";
import { SenhaPeg } from "@/components/senha/components/senha-peg";

type SenhaPaletteProps = {
  colors: number;
  showNumbers: boolean;
  canSubmit: boolean;
  canErase: boolean;
  paletteLabel: string;
  eraseLabel: string;
  submitLabel: string;
  colorName: (color: number) => string;
  onColor: (color: number) => void;
  onErase: () => void;
  onSubmit: () => void;
};

/** Paleta de cores e os botões de apagar e conferir, logo abaixo do tabuleiro. */
export function SenhaPalette({
  colors,
  showNumbers,
  canSubmit,
  canErase,
  paletteLabel,
  eraseLabel,
  submitLabel,
  colorName,
  onColor,
  onErase,
  onSubmit,
}: SenhaPaletteProps) {
  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl bg-chip p-3">
      <div role="group" aria-label={paletteLabel} className="flex flex-wrap justify-center gap-2 sm:gap-3">
        {Array.from({ length: colors }, (_, color) => (
          <button
            key={color}
            type="button"
            onClick={() => onColor(color)}
            aria-label={colorName(color)}
            title={`${colorName(color)} (${color + 1})`}
            className="rounded-full transition hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <SenhaPeg value={color} showNumber={showNumbers} size="lg" />
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <button
          type="button"
          onClick={onErase}
          disabled={!canErase}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-ground disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Delete size={18} aria-hidden="true" />
          {eraseLabel}
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-senha px-4 text-[15px] font-bold text-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check size={18} aria-hidden="true" />
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
