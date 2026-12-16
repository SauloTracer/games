"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import { combinations } from "@/components/kakuro/game/engine";
import type { KakuroPuzzle } from "@/components/kakuro/game/types";
import { PanelTitle } from "@/components/game-layout";

type KakuroCombosProps = {
  puzzle: KakuroPuzzle;
  values: number[];
  selected: number | null;
  title: string;
  /** "{sum} em {count} casas" */
  runLabel: string;
  hint: string;
};

/**
 * Ajuda de combinações: para a casa selecionada, lista as combinações de dígitos que fecham a
 * soma da sequência horizontal e da vertical. As que não contêm os dígitos já colocados ficam
 * riscadas.
 */
export function KakuroCombos({ puzzle, values, selected, title, runLabel, hint }: KakuroCombosProps) {
  if (selected === null || puzzle.cells[selected]?.kind !== "entry") {
    return null;
  }

  const rows = [
    { key: "across", icon: <ArrowRight size={14} aria-hidden="true" />, run: puzzle.runs[puzzle.acrossRunOf[selected]] },
    { key: "down", icon: <ArrowDown size={14} aria-hidden="true" />, run: puzzle.runs[puzzle.downRunOf[selected]] },
  ];

  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-chip p-3">
      <PanelTitle>{title}</PanelTitle>
      {rows.map(({ key, icon, run }) => {
        const placed = run.cells.map((index) => values[index]).filter(Boolean);
        const combos = combinations(run.cells.length, run.sum);
        return (
          <div key={key} className="flex flex-col gap-1.5">
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
              {icon}
              {runLabel.replace("{sum}", String(run.sum)).replace("{count}", String(run.cells.length))}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {combos.slice(0, 12).map((combo) => {
                const fits = placed.every((digit) => combo.includes(digit));
                return (
                  <span
                    key={combo.join("")}
                    className={`rounded-md px-2 py-1 font-display text-[13px] font-bold tabular-nums ${
                      fits ? "bg-kakuro-soft text-kakuro-ink" : "bg-surface text-subtle line-through opacity-60"
                    }`}
                  >
                    {combo.join(" ")}
                  </span>
                );
              })}
              {combos.length > 12 ? (
                <span className="rounded-md bg-surface px-2 py-1 text-[13px] font-semibold text-subtle">+{combos.length - 12}</span>
              ) : null}
            </div>
          </div>
        );
      })}
      <p className="text-xs leading-5 text-muted">{hint}</p>
    </div>
  );
}
