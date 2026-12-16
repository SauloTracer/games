/** Miniatura do Kakuro para o card da home (mesmo estilo de components/home/game-thumbs.tsx). */
export function KakuroThumb() {
  const blocks: Array<[number, number, string | null, string | null]> = [
    // x, y, soma vertical (embaixo à esquerda), soma horizontal (em cima à direita)
    [2, 2, null, null],
    [31, 2, "16", null],
    [60, 2, "4", null],
    [2, 31, null, "12"],
    [2, 60, null, "8"],
  ];
  const digits: Array<[number, number, string]> = [
    [31, 31, "9"],
    [60, 31, "3"],
    [31, 60, "7"],
    [60, 60, "1"],
  ];
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="112" height="112" viewBox="0 0 90 90">
      <g stroke="#2A1866" strokeWidth="2.5">
        {blocks.map(([x, y]) => (
          <rect key={`b${x}-${y}`} x={x} y={y} width="27" height="27" rx="3" fill="#2A1866" />
        ))}
        {digits.map(([x, y]) => (
          <rect key={`d${x}-${y}`} x={x} y={y} width="27" height="27" rx="3" fill="#F4F0FF" />
        ))}
      </g>
      <g stroke="#8E7BD1" strokeWidth="1.2">
        {blocks
          .filter(([, , down, across]) => down || across)
          .map(([x, y]) => (
            <line key={`l${x}-${y}`} x1={x + 1} y1={y + 1} x2={x + 26} y2={y + 26} />
          ))}
      </g>
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="8.5" fill="#FFFFFF">
        {blocks.map(([x, y, down, across]) => (
          <g key={`t${x}-${y}`}>
            {down ? <text x={x + 3} y={y + 24}>{down}</text> : null}
            {across ? (
              <text x={x + 24} y={y + 10} textAnchor="end">
                {across}
              </text>
            ) : null}
          </g>
        ))}
      </g>
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="16" fill="#2A1866" textAnchor="middle">
        {digits.map(([x, y, label]) => (
          <text key={label} x={x + 13.5} y={y + 19.5}>
            {label}
          </text>
        ))}
      </g>
    </svg>
  );
}
