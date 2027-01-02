import { BOTTLE_COLORS } from "@/components/bottles/game/palette";

const BOTTLES = [
  [0, 0, 2, 1],
  [3, 3, 3],
  [1, 2, 0, 2],
];

/** Miniatura do card das Garrafas Coloridas (também usada no menu do jogo). */
export function BottlesThumb() {
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="112" height="112" viewBox="0 0 100 100">
      {BOTTLES.map((bottle, index) => {
        const x = 8 + index * 30;
        return (
          <g key={index}>
            <clipPath id={`bottles-thumb-${index}`}>
              <path d={`M${x + 2} 12h20v66a10 10 0 0 1-20 0z`} />
            </clipPath>
            <path d={`M${x + 2} 12h20v66a10 10 0 0 1-20 0z`} fill="#FFFFFF" />
            <g clipPath={`url(#bottles-thumb-${index})`}>
              {bottle.map((color, slot) => (
                <rect key={slot} x={x} y={71 - slot * 17} width="24" height="17.5" fill={BOTTLE_COLORS[color].fill} />
              ))}
            </g>
            <path d={`M${x + 2} 12h20v66a10 10 0 0 1-20 0z`} fill="none" stroke="#16233F" strokeWidth="3" />
            <rect x={x - 1} y="8" width="26" height="6" rx="3" fill="#FFFFFF" stroke="#16233F" strokeWidth="3" />
          </g>
        );
      })}
    </svg>
  );
}
