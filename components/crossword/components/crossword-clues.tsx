"use client";

import { useEffect, useRef } from "react";
import type { CrosswordEntry } from "@/components/crossword/game/types";

type CrosswordCluesProps = {
  entries: CrosswordEntry[];
  letters: string[];
  activeIndex: number | null;
  acrossLabel: string;
  downLabel: string;
  onSelect: (index: number) => void;
};

/** Lista de dicas. Em telas largas rola dentro da própria caixa e acompanha a palavra em foco. */
export function CrosswordClues({ entries, letters, activeIndex, acrossLabel, downLabel, onSelect }: CrosswordCluesProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    const item = box?.querySelector<HTMLElement>("[aria-current=true]");
    // Só a caixa rola; a página fica parada.
    if (box && item && box.scrollHeight > box.clientHeight) {
      const top = item.offsetTop;
      if (top < box.scrollTop || top + item.offsetHeight > box.scrollTop + box.clientHeight) {
        box.scrollTop = top - box.clientHeight / 3;
      }
    }
  }, [activeIndex]);

  const list = (direction: CrosswordEntry["direction"], title: string) => (
    <div>
      <h2 className="px-2 pb-1 text-xs font-bold uppercase tracking-[0.08em] text-subtle">{title}</h2>
      <ol>
        {entries.map((entry, index) => {
          if (entry.direction !== direction) {
            return null;
          }
          const done = entry.cells.every((cell) => letters[cell]);
          const active = index === activeIndex;
          return (
            <li key={index}>
              <button
                type="button"
                aria-current={active || undefined}
                onClick={() => onSelect(index)}
                className={`flex min-h-11 w-full items-start gap-2 rounded-lg px-2 py-2.5 text-left text-sm leading-5 transition min-[900px]:min-h-0 min-[900px]:py-1.5 ${
                  active ? "bg-crossword-soft font-semibold text-ink" : done ? "text-subtle hover:bg-chip" : "text-ink hover:bg-chip"
                }`}
              >
                <span className="w-5 shrink-0 text-right font-bold tabular-nums">{entry.number}</span>
                <span className={done && !active ? "line-through decoration-line-strong" : ""}>
                  {entry.clue} <span className="whitespace-nowrap text-subtle">({entry.cells.length})</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <div
      ref={boxRef}
      className="relative grid content-start gap-4 sm:grid-cols-2 min-[1100px]:absolute min-[1100px]:inset-0 min-[1100px]:grid-cols-1 min-[1100px]:overflow-y-auto"
    >
      {list("across", acrossLabel)}
      {list("down", downLabel)}
    </div>
  );
}
