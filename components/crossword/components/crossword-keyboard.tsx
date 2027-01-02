"use client";

import { Delete } from "lucide-react";
import type { Language } from "@/lib/i18n";

/** Teclado de letras para telas de toque; com mouse e tela larga ele some. */
export function CrosswordKeyboard({
  language,
  label,
  eraseLabel,
  onLetter,
  onErase,
}: {
  language: Language;
  label: string;
  eraseLabel: string;
  onLetter: (letter: string) => void;
  onErase: () => void;
}) {
  const rows = ["QWERTYUIOP", language === "es" ? "ASDFGHJKLÑ" : "ASDFGHJKL", "ZXCVBNM"];
  const keyClass =
    "flex h-10 min-w-0 flex-1 items-center justify-center rounded-lg bg-chip font-display text-lg font-extrabold text-ink transition active:bg-crossword";
  return (
    <div
      role="group"
      aria-label={label}
      className="mx-auto flex w-full max-w-[520px] touch-manipulation select-none flex-col gap-1.5 min-[900px]:[@media(pointer:fine)]:hidden"
    >
      {rows.map((row, index) => (
        <div key={row} className={`flex gap-1 ${index === 1 && row.length === 9 ? "px-[5%]" : index === 2 ? "pl-[10%]" : ""}`}>
          {[...row].map((letter) => (
            <button key={letter} type="button" onClick={() => onLetter(letter)} className={keyClass}>
              {letter}
            </button>
          ))}
          {index === 2 ? (
            <button type="button" onClick={onErase} aria-label={eraseLabel} className={`${keyClass} !flex-[1.9]`}>
              <Delete size={20} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
