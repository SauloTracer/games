/** Miniatura do card do Reversi na home (mesmo estilo de components/home/game-thumbs.tsx). */
export function ReversiThumb() {
  const discs: Array<[number, number, string]> = [
    [20, 20, "#FFFFFF"], [50, 20, "#16233F"], [80, 20, "#16233F"],
    [20, 50, "#16233F"], [50, 50, "#FFFFFF"], [80, 50, "#16233F"],
    [50, 80, "#16233F"], [80, 80, "#FFFFFF"],
  ];
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="112" height="112" viewBox="0 0 100 100">
      <rect x="3" y="3" width="94" height="94" rx="8" fill="#3B2470" />
      <g stroke="#3B2470" strokeWidth="3">
        {discs.map(([x, y, fill]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="12" fill={fill} />
        ))}
      </g>
      <circle cx="20" cy="80" r="4" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
}
