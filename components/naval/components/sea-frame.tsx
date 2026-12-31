import type { ReactNode, Ref } from "react";
import { BOARD_SIZE } from "@/components/naval/game/engine";

const LINES = Array.from({ length: BOARD_SIZE }, (_, i) => i);

/** Moldura do mar: letras em cima, números à esquerda e a grade desenhada no fundo. */
export function SeaFrame({ children, seaRef, active = false, compact = false }: { children: ReactNode; seaRef?: Ref<HTMLDivElement>; active?: boolean; compact?: boolean }) {
  const text = compact ? "text-[9px] min-[1180px]:text-xs" : "text-[11px] sm:text-xs";
  return (
    <div className={`grid w-full grid-cols-[1.1em_minmax(0,1fr)] gap-1 font-bold leading-none text-subtle ${text}`}>
      <span />
      <div aria-hidden="true" className="grid grid-cols-10 text-center">
        {LINES.map((i) => (
          <span key={i}>{String.fromCharCode(65 + i)}</span>
        ))}
      </div>
      <div aria-hidden="true" className="grid grid-rows-[repeat(10,minmax(0,1fr))] items-center text-center">
        {LINES.map((i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <div
        className={`rounded-lg p-[3px] transition-colors ${active ? "bg-sudoku" : "bg-naval-ink"}`}
      >
        <div
          ref={seaRef}
          className="relative aspect-square w-full overflow-hidden rounded-[5px] bg-naval"
        >
          <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 10 10" preserveAspectRatio="none">
            <path
              d={LINES.slice(1).map((i) => `M${i} 0V10M0 ${i}H10`).join("")}
              stroke="#FFFFFF"
              strokeOpacity="0.24"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {children}
        </div>
      </div>
    </div>
  );
}
