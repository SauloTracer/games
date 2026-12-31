import type { Ship } from "@/components/naval/game/types";
import { BOARD_SIZE } from "@/components/naval/game/engine";

/** Desenho do navio visto de cima, com a proa para a esquerda (ou para cima, na vertical). */
export function ShipShape({ size, horizontal, tone }: { size: number; horizontal: boolean; tone: "normal" | "sunk" | "ghost" | "invalid" }) {
  const length = size * 20;
  const hull = tone === "sunk" ? "#5B2A33" : tone === "invalid" ? "#D9485A" : "#C9D3DF";
  const deck = tone === "sunk" ? "#7C3A45" : tone === "invalid" ? "#F0A3AD" : "#EEF2F7";
  const edge = tone === "sunk" ? "#2E1218" : "#16233F";
  return (
    <svg
      aria-hidden="true"
      className="block h-full w-full"
      viewBox={horizontal ? `0 0 ${length} 20` : `0 0 20 ${length}`}
      opacity={tone === "ghost" ? 0.6 : 1}
    >
      <g transform={horizontal ? undefined : "translate(20 0) rotate(90)"}>
        <path
          d={`M2 10C5 5 9 3 14 3H${length - 5}q3 0 3 3v8q0 3-3 3H14C9 17 5 15 2 10z`}
          fill={hull}
          stroke={edge}
          strokeWidth="1.4"
          strokeDasharray={tone === "ghost" ? "3 2" : undefined}
        />
        <path d={`M9 10C11 7.5 13 6.5 16 6.5H${length - 6}v7H16C13 13.5 11 12.5 9 10z`} fill={deck} />
        {Array.from({ length: size - 1 }, (_, i) => (
          <circle key={i} cx={20 * i + 30} cy="10" r="2.2" fill={edge} opacity="0.55" />
        ))}
      </g>
    </svg>
  );
}

/** Posição do navio sobre a grade, em porcentagem. */
export function shipBox(ship: Ship) {
  const cell = 100 / BOARD_SIZE;
  return {
    left: `${ship.col * cell}%`,
    top: `${ship.row * cell}%`,
    width: `${(ship.horizontal ? ship.size : 1) * cell}%`,
    height: `${(ship.horizontal ? 1 : ship.size) * cell}%`,
  };
}
