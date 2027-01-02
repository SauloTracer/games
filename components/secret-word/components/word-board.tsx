"use client";

import { useEffect, useRef } from "react";
import { LetterTile } from "@/components/secret-word/components/letter-tile";
import { MAX_ATTEMPTS, plainWord, scoreGuess } from "@/components/secret-word/game/engine";
import type { LetterMark, SecretWordRound } from "@/components/secret-word/game/types";

export function WordBoard({
  round,
  typed,
  playing,
  shakeId,
  label,
  tileLabel,
}: {
  round: SecretWordRound;
  typed: string;
  playing: boolean;
  /** Muda a cada tentativa recusada, para a linha atual balançar. */
  shakeId: number;
  label: string;
  tileLabel: (letter: string, mark: LetterMark) => string;
}) {
  const activeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!shakeId || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    activeRef.current?.animate(
      [0, -7, 7, -5, 5, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 320 },
    );
  }, [shakeId]);

  return (
    <div role="group" aria-label={label} className="flex flex-col items-center gap-[5px]">
      {Array.from({ length: MAX_ATTEMPTS }, (_, row) => {
        const guess = round.guesses[row];
        const active = playing && row === round.guesses.length;
        const marks = guess ? scoreGuess(round.answer, guess) : null;
        return (
          <div key={row} ref={active ? activeRef : undefined} className="flex gap-[5px]">
            {Array.from({ length: round.length }, (_, column) => {
              const letter = guess?.[column] ?? (active ? (typed[column] ?? "") : "");
              const mark = marks?.[column];
              return (
                <LetterTile
                  key={column}
                  letter={letter}
                  mark={mark}
                  active={active}
                  hint={active && round.hintIndex === column ? plainWord(round.answer)[column] : undefined}
                  label={mark ? tileLabel(letter, mark) : undefined}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
