"use client";

import { FLOOD_COLORS, symbolColor } from "@/components/flood/game/palette";

type FloodBoardProps = {
  board: number[];
  size: number;
  regionDistances: number[];
  animationsEnabled: boolean;
  symbolsEnabled: boolean;
  label: string;
  onPickColor: (color: number) => void;
};

/** Atraso máximo da onda de cor, para tabuleiros grandes não demorarem demais. */
const WAVE_STEP_MS = 14;
const WAVE_MAX_MS = 420;

export function FloodBoard({
  board,
  size,
  regionDistances,
  animationsEnabled,
  symbolsEnabled,
  label,
  onPickColor,
}: FloodBoardProps) {
  const symbolSize = size <= 10 ? "text-[clamp(0.7rem,2.6vw,1.1rem)]" : size <= 14 ? "text-[clamp(0.55rem,2vw,0.9rem)]" : "text-[clamp(0.45rem,1.5vw,0.7rem)]";
  return (
    <div
      role="img"
      aria-label={label}
      className="grid aspect-square w-full overflow-hidden rounded-xl"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, touchAction: "manipulation" }}
    >
      {board.map((color, index) => {
        const distance = regionDistances[index];
        const inRegion = distance >= 0;
        const delay = animationsEnabled && inRegion ? Math.min(distance * WAVE_STEP_MS, WAVE_MAX_MS) : 0;
        return (
          // Atalho para o mouse/toque: tocar numa casa joga a cor dela. O controle acessível
          // é a paleta de cores logo abaixo.
          <div
            key={index}
            onClick={() => onPickColor(color)}
            className={`flex aspect-square items-center justify-center leading-none ${symbolSize} ${
              animationsEnabled ? "transition-colors duration-200 ease-out" : ""
            } ${inRegion ? "cursor-default" : "cursor-pointer hover:brightness-110"}`}
            style={{
              backgroundColor: FLOOD_COLORS[color].fill,
              transitionDelay: `${delay}ms`,
              color: symbolColor(color),
            }}
          >
            {symbolsEnabled ? FLOOD_COLORS[color].symbol : null}
          </div>
        );
      })}
    </div>
  );
}
