import { LUDO_COLORS, LudoPieceShape } from "@/components/ludo/components/ludo-piece";
import type { LudoColor } from "@/components/ludo/game/types";

/** Miniatura do card da home (mesmo formato das outras em components/home/game-thumbs.tsx). */
export function LudoThumb() {
  const bases: [LudoColor, number, number][] = [
    [0, 0, 0],
    [1, 4, 0],
    [2, 4, 4],
    [3, 0, 4],
  ];
  return (
    <svg aria-hidden="true" className="h-20 w-auto sm:h-auto" width="120" height="120" viewBox="-0.15 -0.15 7.3 7.3">
      <rect width="7" height="7" rx="0.7" fill="#FFFFFF" stroke="#0B4F4B" strokeWidth="0.2" />
      {bases.map(([color, x, y]) => (
        <g key={color}>
          <rect x={x + 0.2} y={y + 0.2} width="2.6" height="2.6" rx="0.5" fill={LUDO_COLORS[color].fill} />
          <g transform={`translate(${x + 1.5} ${y + 1.5}) scale(1.9)`}>
            <LudoPieceShape color={color} />
          </g>
        </g>
      ))}
      <polygon points="3,3 3.5,3.5 3,4" fill={LUDO_COLORS[0].fill} />
      <polygon points="3,3 4,3 3.5,3.5" fill={LUDO_COLORS[1].fill} />
      <polygon points="4,3 4,4 3.5,3.5" fill={LUDO_COLORS[2].fill} />
      <polygon points="3,4 3.5,3.5 4,4" fill={LUDO_COLORS[3].fill} />
    </svg>
  );
}
