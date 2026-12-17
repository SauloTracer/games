/** Miniatura do card na home (mesmo estilo das outras em components/home/game-thumbs.tsx). */
export function BreakoutThumb() {
  const bricks: Array<[number, number, string]> = [
    [6, 10, "#FFFFFF"], [38, 10, "#FFFFFF"], [70, 10, "#FFE27A"], [102, 10, "#FFFFFF"],
    [6, 28, "#FFE27A"], [38, 28, "#FFFFFF"], [102, 28, "#FFE27A"],
    [6, 46, "#FFFFFF"], [70, 46, "#FFFFFF"],
  ];
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="136" height="110" viewBox="0 0 136 110">
      <g stroke="#2E1065" strokeWidth="2.5">
        {bricks.map(([x, y, fill]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="28" height="14" rx="3" fill={fill} />
        ))}
      </g>
      <circle cx="84" cy="74" r="6" fill="#FFFFFF" stroke="#2E1065" strokeWidth="2.5" />
      <rect x="46" y="92" width="48" height="10" rx="5" fill="#2E1065" />
    </svg>
  );
}
