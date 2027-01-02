import type { LetterMark } from "@/components/secret-word/game/types";

/**
 * Cada resultado tem cor e forma próprias, para ninguém depender só da cor: círculo azul no lugar
 * certo, quadro laranja com um traço embaixo em outro lugar, letra apagada fora da palavra.
 */
export const MARK_CLASS: Record<LetterMark, string> = {
  right: "rounded-full border-[#1F5FA8] bg-[#1F5FA8] text-white",
  moved: "rounded-lg border-secretWord bg-[#FBD3B5] text-ink shadow-[inset_0_-5px_0_#C2410C]",
  absent: "rounded-lg border-transparent bg-chip text-subtle",
};

export function LetterTile({
  letter,
  mark,
  active = false,
  hint,
  label,
  className = "h-[var(--tile)] w-[var(--tile)] text-[calc(var(--tile)*0.52)]",
}: {
  letter: string;
  mark?: LetterMark;
  active?: boolean;
  /** Letra revelada pela dica, mostrada clara enquanto a casa está vazia. */
  hint?: string;
  label?: string;
  className?: string;
}) {
  const look = mark
    ? MARK_CLASS[mark]
    : letter
      ? "rounded-lg border-ink bg-surface text-ink"
      : active
        ? "rounded-lg border-line-strong bg-surface"
        : "rounded-lg border-line bg-ground";
  return (
    <span
      role="img"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`flex select-none items-center justify-center border-2 font-display font-extrabold uppercase leading-none transition-colors duration-300 motion-reduce:transition-none ${className} ${look}`}
    >
      {letter || (hint ? <span className="text-secretWord opacity-60">{hint}</span> : null)}
    </span>
  );
}
