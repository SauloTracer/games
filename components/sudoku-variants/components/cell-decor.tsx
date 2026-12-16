import { cageBorderStyle, type CellDecor } from "@/components/sudoku-variants/game/decor";

/**
 * Camadas extras de uma casa nas variantes. Ficam atrás dos números (a faixa da diagonal)
 * ou por cima do fundo, sem capturar cliques (contorno e soma da gaiola).
 */
export function CellDecorLayer({ decor, compact = false }: { decor: CellDecor; compact?: boolean }) {
  return (
    <>
      {decor.diagonal ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[80] bg-diagonalSudoku-soft" />
      ) : null}
      {decor.cage ? (
        <span aria-hidden="true" className="pointer-events-none absolute z-[95]" style={cageBorderStyle(decor.cage)} />
      ) : null}
      {decor.cage?.sum ? (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-[1px] top-[1px] z-[102] rounded-sm bg-white/90 px-[2px] font-sans font-bold leading-none text-ink ${
            compact ? "text-[8px] sm:text-[10px]" : "text-[9px] sm:text-[11px]"
          }`}
        >
          {decor.cage.sum}
        </span>
      ) : null}
    </>
  );
}
