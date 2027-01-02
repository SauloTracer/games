import { Delete, Lightbulb } from "lucide-react";
import { MARK_CLASS } from "@/components/secret-word/components/letter-tile";
import type { LetterMark } from "@/components/secret-word/game/types";
import type { Language } from "@/lib/i18n";

function keyRows(language: Language, alphabetical: boolean) {
  const spanish = language === "es";
  if (alphabetical) return spanish ? ["abcdefghi", "jklmnñopq", "rstuvwxyz"] : ["abcdefghi", "jklmnopqr", "stuvwxyz"];
  return ["qwertyuiop", spanish ? "asdfghjklñ" : "asdfghjkl", "zxcvbnm"];
}

export function WordKeyboard({
  language,
  alphabetical,
  marks,
  hintUsed,
  labels,
  letterLabel,
  onLetter,
  onErase,
  onSubmit,
  onHint,
}: {
  language: Language;
  alphabetical: boolean;
  marks: Record<string, LetterMark>;
  hintUsed: boolean;
  labels: { keyboard: string; erase: string; submit: string; hint: string };
  letterLabel: (letter: string, mark: LetterMark | undefined) => string;
  onLetter: (letter: string) => void;
  onErase: () => void;
  onSubmit: () => void;
  onHint: () => void;
}) {
  const action =
    "inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 text-[15px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40";
  return (
    // O clique não tira o foco da página; senão o Enter do teclado repetiria a última tecla clicada.
    <div role="group" aria-label={labels.keyboard} onMouseDown={(event) => event.preventDefault()} className="flex w-full max-w-[480px] flex-col gap-1.5">
      {keyRows(language, alphabetical).map((row) => (
        <div key={row} className="flex justify-center gap-1">
          {[...row].map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => onLetter(letter)}
              aria-label={letterLabel(letter, marks[letter])}
              className={`h-11 min-w-0 max-w-11 flex-1 border-2 text-base font-bold uppercase transition active:scale-95 ${
                marks[letter] ? MARK_CLASS[marks[letter]] : "rounded-lg border-line-strong bg-surface text-ink hover:bg-chip"
              } ${marks[letter] === "absent" ? "opacity-50" : ""}`}
            >
              {letter}
            </button>
          ))}
        </div>
      ))}
      <div className="grid grid-cols-[1fr_1fr_1.5fr] gap-1.5">
        <button type="button" onClick={onHint} disabled={hintUsed} className={`${action} border border-line-strong bg-surface text-ink hover:bg-chip`}>
          <Lightbulb size={18} aria-hidden="true" className="shrink-0" />
          {labels.hint}
        </button>
        <button type="button" onClick={onErase} className={`${action} border border-line-strong bg-surface text-ink hover:bg-chip`}>
          <Delete size={18} aria-hidden="true" className="shrink-0" />
          {labels.erase}
        </button>
        <button type="button" onClick={onSubmit} className={`${action} bg-ink text-white hover:bg-ink-soft`}>
          {labels.submit}
        </button>
      </div>
    </div>
  );
}
