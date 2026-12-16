/** Miniatura do card do Binário na home (grade 4x4 com 0 e 1). */
export function TakuzuThumb() {
  const grid = [
    [1, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 1, 0, 0],
    [0, 0, 1, 1],
  ];
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="112" height="112" viewBox="0 0 90 90">
      {grid.flatMap((row, r) =>
        row.map((value, c) => {
          const x = 3 + c * 21.5;
          const y = 3 + r * 21.5;
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={x}
                y={y}
                width="19"
                height="19"
                rx="4"
                fill={value ? "#2A1660" : "#F6F3FF"}
                stroke="#2A1660"
                strokeWidth="2"
              />
              <text
                x={x + 9.5}
                y={y + 14.5}
                textAnchor="middle"
                fontFamily="Bricolage Grotesque, sans-serif"
                fontWeight="800"
                fontSize="13"
                fill={value ? "#F6F3FF" : "#2A1660"}
              >
                {value}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );
}
