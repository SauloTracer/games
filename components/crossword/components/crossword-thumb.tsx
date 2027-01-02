/** Miniatura das Palavras cruzadas para o card da home: "JOGO" cruzando com "LOGO". */
export function CrosswordThumb() {
  const cells: Array<[number, number, string, string?]> = [
    [0, 1, "J", "2"], [1, 1, "O"], [2, 1, "G"], [3, 1, "O"],
    [1, 0, "L", "1"], [1, 2, "G"], [1, 3, "O"],
  ];
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="112" height="112" viewBox="0 0 90 90">
      <g stroke="#3F3500" strokeWidth="2.5">
        {cells.map(([col, row]) => (
          <rect key={`${col}-${row}`} x={3 + col * 21} y={3 + row * 21} width="21" height="21" rx="2" fill={row === 1 ? "#FFFFFF" : "#FFF7C2"} />
        ))}
      </g>
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fill="#3F3500">
        {cells.map(([col, row, letter, number]) => (
          <g key={`${col}-${row}`}>
            <text x={14 + col * 21} y={19.5 + row * 21} fontSize="14" textAnchor="middle">
              {letter}
            </text>
            {number ? (
              <text x={5.5 + col * 21} y={10.5 + row * 21} fontSize="6">
                {number}
              </text>
            ) : null}
          </g>
        ))}
      </g>
    </svg>
  );
}
