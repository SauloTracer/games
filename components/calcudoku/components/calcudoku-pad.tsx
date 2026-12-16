"use client";

import { Eraser, Lightbulb, PencilLine, Undo2 } from "lucide-react";

type CalcudokuPadProps = {
  size: number;
  notesMode: boolean;
  canUndo: boolean;
  labels: { erase: string; notes: string; undo: string; hint: string; number: string };
  onNumber: (value: number) => void;
  onErase: () => void;
  onToggleNotes: () => void;
  onUndo: () => void;
  onHint: () => void;
};

const toolClass =
  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-[11px] font-semibold leading-tight transition disabled:cursor-not-allowed disabled:opacity-40 sm:text-xs";

export function CalcudokuPad({ size, notesMode, canUndo, labels, onNumber, onErase, onToggleNotes, onUndo, onHint }: CalcudokuPadProps) {
  return (
    <div className="mx-auto flex w-full max-w-[34rem] flex-col gap-2">
      <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {Array.from({ length: size }, (_, index) => index + 1).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onNumber(value)}
            aria-label={labels.number.replace("{value}", String(value))}
            className={`flex h-12 items-center justify-center rounded-xl border font-display text-xl font-extrabold transition sm:h-14 sm:text-2xl ${
              notesMode
                ? "border-calcudoku bg-calcudoku-soft text-calcudoku-ink hover:brightness-95"
                : "border-line-strong bg-surface text-ink shadow-[0_2px_0_#D5DAE5] hover:border-calcudoku hover:bg-calcudoku-soft"
            }`}
          >
            {value}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <button type="button" onClick={onErase} className={`${toolClass} border-line-strong bg-surface text-ink hover:bg-chip`}>
          <Eraser size={18} aria-hidden="true" />
          {labels.erase}
        </button>
        <button
          type="button"
          onClick={onToggleNotes}
          aria-pressed={notesMode}
          className={`${toolClass} ${notesMode ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"}`}
        >
          <PencilLine size={18} aria-hidden="true" />
          {labels.notes}
        </button>
        <button type="button" onClick={onUndo} disabled={!canUndo} className={`${toolClass} border-line-strong bg-surface text-ink hover:bg-chip`}>
          <Undo2 size={18} aria-hidden="true" />
          {labels.undo}
        </button>
        <button type="button" onClick={onHint} className={`${toolClass} border-line-strong bg-surface text-ink hover:bg-chip`}>
          <Lightbulb size={18} aria-hidden="true" />
          {labels.hint}
        </button>
      </div>
    </div>
  );
}
