"use client";

import { PanelCard, PanelTitle } from "@/components/game-layout";

type LogicGridCluesProps = {
  title: string;
  help: string;
  clues: string[];
  used: number[];
  highlighted: number | null;
  onToggle: (clue: number) => void;
};

/** Lista de dicas. Tocar em uma risca o texto, para o jogador lembrar quais já usou. */
export function LogicGridClues({ title, help, clues, used, highlighted, onToggle }: LogicGridCluesProps) {
  return (
    <PanelCard className="!gap-3 !p-4">
      <div className="flex flex-col gap-1 px-1">
        <PanelTitle>{title}</PanelTitle>
        <p className="text-[13px] leading-snug text-subtle">{help}</p>
      </div>
      <ol className="flex flex-col gap-1">
        {clues.map((clue, index) => {
          const done = used.includes(index);
          return (
            <li key={index}>
              <button
                type="button"
                aria-pressed={done}
                onClick={() => onToggle(index)}
                className={`flex min-h-11 w-full items-start gap-2.5 rounded-xl px-2 py-2 text-left text-[14px] leading-snug transition ${
                  highlighted === index ? "bg-logicGrid-soft ring-2 ring-logicGrid" : "hover:bg-chip"
                } ${done ? "text-subtle line-through decoration-1" : "text-ink"}`}
              >
                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                    done ? "bg-chip text-subtle" : "bg-logicGrid-soft text-logicGrid-ink"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0 pt-0.5">{clue}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </PanelCard>
  );
}
