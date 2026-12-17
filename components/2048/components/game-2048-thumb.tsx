/** Miniatura do card da home: um pedaço de tabuleiro com peças a caminho do 2048. */
export function Game2048Thumb() {
  const tiles: Array<[number, number, string, string, string]> = [
    [3, 3, "2", "#F3F0FF", "#16233F"],
    [32, 3, "4", "#E4DCFF", "#16233F"],
    [61, 3, "8", "#C9B8FF", "#16233F"],
    [3, 32, "64", "#FFE27A", "#16233F"],
    [32, 32, "128", "#FFC94D", "#16233F"],
    [61, 61, "2048", "#EE5A7A", "#FFFFFF"],
  ];
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="112" height="112" viewBox="0 0 90 90">
      <g fill="#FFFFFF" fillOpacity="0.22">
        {[3, 32, 61].flatMap((y) => [3, 32, 61].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="26" height="26" rx="5" />))}
      </g>
      {tiles.map(([x, y, label, fill]) => (
        <rect key={`t${label}`} x={x} y={y} width="26" height="26" rx="5" fill={fill} stroke="#2A1B66" strokeWidth="2" />
      ))}
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" textAnchor="middle">
        {tiles.map(([x, y, label, , color]) => (
          <text key={label} x={x + 13} y={y + 17.5} fontSize={label.length >= 4 ? 8.5 : label.length === 3 ? 10 : 14} fill={color}>
            {label}
          </text>
        ))}
      </g>
    </svg>
  );
}
