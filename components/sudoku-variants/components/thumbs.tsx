const svgClass = "h-16 w-auto sm:h-auto";

/** Miniatura do Killer Sudoku na home: um bloco com gaiolas tracejadas e suas somas. */
export function KillerSudokuThumb() {
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90" fill="none" stroke="#16233F">
      <rect x="2" y="2" width="86" height="86" rx="4" strokeWidth="3" fill="#FFFFFF" />
      <path d="M31 2v86M59 2v86M2 31h86M2 59h86" strokeWidth="1.5" stroke="#B9B3D9" />
      <g strokeWidth="2" strokeDasharray="4 3">
        <path d="M6 6h50v21H34v21H6z" />
        <path d="M63 6h21v50H63z" />
        <path d="M6 63h50v21H6z" />
        <path d="M38 34h18v18H38z" />
      </g>
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="10" fill="#16233F" stroke="none">
        <text x="9" y="16">17</text>
        <text x="66" y="16">8</text>
        <text x="9" y="73">13</text>
        <text x="41" y="44">6</text>
      </g>
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="18" fill="#16233F" stroke="none" textAnchor="middle">
        <text x="74" y="81">5</text>
      </g>
    </svg>
  );
}

/** Miniatura do Sudoku Diagonal na home: as duas diagonais destacadas. */
export function DiagonalSudokuThumb() {
  const cells = [0, 1, 2];
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90" fill="none" stroke="#16233F">
      <rect x="2" y="2" width="86" height="86" rx="4" strokeWidth="3" fill="#FFFFFF" />
      <g fill="#FCE6F1" stroke="none">
        {cells.map((i) => (
          <rect key={`a${i}`} x={3 + i * 28.7} y={3 + i * 28.7} width="27" height="27" />
        ))}
        {cells.map((i) => (i === 1 ? null : <rect key={`b${i}`} x={3 + (2 - i) * 28.7} y={3 + i * 28.7} width="27" height="27" />))}
      </g>
      <path d="M31 2v86M59 2v86M2 31h86M2 59h86" strokeWidth="2.5" />
      <path d="M6 6l78 78M84 6L6 84" strokeWidth="1.5" strokeDasharray="3 3" stroke="#7A1F4C" />
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="18" fill="#16233F" stroke="none" textAnchor="middle">
        <text x="16" y="23">1</text>
        <text x="45" y="52">5</text>
        <text x="74" y="81">9</text>
        <text x="74" y="23">3</text>
      </g>
    </svg>
  );
}
