const svgClass = "h-16 w-auto sm:h-auto";

export function SudokuThumb() {
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90" fill="none" stroke="#16233F">
      <rect x="2" y="2" width="86" height="86" rx="4" strokeWidth="3" fill="#FFF8E6" />
      <path d="M31 2v86M59 2v86M2 31h86M2 59h86" strokeWidth="2.5" />
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="18" fill="#16233F" stroke="none" textAnchor="middle">
        <text x="16" y="23">5</text>
        <text x="45" y="52">9</text>
        <text x="74" y="81">3</text>
        <text x="74" y="23">1</text>
        <text x="16" y="81">7</text>
      </g>
    </svg>
  );
}

export function SnakeThumb() {
  return (
    <svg aria-hidden="true" className={svgClass} width="140" height="100" viewBox="0 0 140 100" fill="none">
      <path d="M14 80h44V50h40V22h28" stroke="#0E2A1E" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="126" cy="22" r="3" fill="#FFFFFF" />
      <rect x="104" y="68" width="14" height="14" rx="4" fill="#FFE27A" />
    </svg>
  );
}

export function SlideThumb() {
  const tiles: Array<[number, number, string]> = [
    [3, 3, "1"], [32, 3, "2"], [61, 3, "3"],
    [3, 32, "4"], [61, 32, "5"],
    [3, 61, "6"], [32, 61, "8"], [61, 61, "7"],
  ];
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90">
      <g fill="#FFF1F1" stroke="#3A0F12" strokeWidth="2.5">
        {tiles.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="26" height="26" rx="5" />
        ))}
      </g>
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="15" fill="#3A0F12" textAnchor="middle">
        {tiles.map(([x, y, label]) => (
          <text key={label} x={x + 13} y={y + 18}>{label}</text>
        ))}
      </g>
    </svg>
  );
}

export function TetrisThumb() {
  const tiles = (cells: Array<[number, number]>, fill: string, ink: string) =>
    cells.map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <rect x={x} y={y} width="20" height="20" rx="6" fill={fill} />
        <circle cx={x + 10} cy={y + 10} r="3" fill={ink} stroke="none" />
      </g>
    ));
  return (
    <svg aria-hidden="true" className={svgClass} width="120" height="110" viewBox="0 0 120 110" stroke="#0B2A3A" strokeWidth="2.5">
      {tiles([[10, 80], [30, 80], [50, 80], [30, 60]], "#FFE27A", "#0B2A3A")}
      {tiles([[70, 80], [90, 80], [90, 60], [90, 40]], "#FFFFFF", "#0B2A3A")}
      {tiles([[40, 10], [60, 10], [40, 30], [60, 30]], "#16233F", "#FFFFFF")}
    </svg>
  );
}

export function BoxesThumb() {
  return (
    <svg aria-hidden="true" className={svgClass} width="120" height="100" viewBox="0 0 120 100" strokeWidth="2.5">
      <circle cx="96" cy="70" r="9" fill="none" stroke="#2A1A5E" strokeDasharray="4 3" />
      <g stroke="#2A1A5E">
        <rect x="52" y="54" width="32" height="32" rx="5" fill="#FFE27A" />
        <path d="M58 60l20 20M78 60L58 80" />
        <rect x="70" y="14" width="32" height="32" rx="5" fill="#FFFFFF" />
        <path d="M76 20l20 20M96 20L76 40" />
      </g>
      <circle cx="30" cy="70" r="14" fill="#16233F" />
      <circle cx="35" cy="66" r="2.5" fill="#FFFFFF" />
      <circle cx="35" cy="74" r="2.5" fill="#FFFFFF" />
    </svg>
  );
}

export function WordsearchThumb() {
  // "GATO" na horizontal e "LUA" na vertical, já marcadas.
  const rows = ["GATO", "RXEL", "PEMU", "BSOA"];
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90">
      <rect x="2" y="2" width="86" height="86" rx="8" fill="#FFFFFF" stroke="#2A1A66" strokeWidth="2.5" />
      <rect x="8" y="9" width="74" height="17" rx="8.5" fill="#FFE27A" />
      <rect x="63.5" y="29" width="17" height="56" rx="8.5" fill="#D9CCFF" />
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="14" fill="#2A1A66" textAnchor="middle">
        {rows.map((row, rowIndex) =>
          [...row].map((letter, colIndex) => (
            <text key={`${rowIndex}-${colIndex}`} x={18 + colIndex * 18} y={23 + rowIndex * 19}>
              {letter}
            </text>
          )),
        )}
      </g>
    </svg>
  );
}

export function MinesweeperThumb() {
  // [coluna, linha, conteúdo]: número, "F" (bandeira) ou "" (casa fechada).
  const cells: Array<[number, number, string]> = [
    [0, 0, "1"], [1, 0, "1"], [2, 0, ""],
    [0, 1, "1"], [1, 1, "F"], [2, 1, ""],
    [0, 2, "1"], [1, 2, "1"], [2, 2, "1"],
  ];
  const numberColor: Record<string, string> = { "1": "#2563EB" };
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90">
      {cells.map(([col, row, value]) => {
        const x = 3 + col * 29;
        const y = 3 + row * 29;
        const closed = value === "" || value === "F";
        return (
          <g key={`${col}-${row}`}>
            <rect x={x} y={y} width="26" height="26" rx="5" fill={closed ? "#ECE8FC" : "#FFFFFF"} stroke="#24185A" strokeWidth="2.5" />
            {value === "F" ? (
              <g transform={`translate(${x + 8} ${y + 5})`}>
                <path d="M2 0v16" stroke="#24185A" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M3 1l9 4-9 4z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" strokeLinejoin="round" />
              </g>
            ) : value ? (
              <text x={x + 13} y={y + 19} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="16" fill={numberColor[value]}>
                {value}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function LightsThumb() {
  // 3x3 com algumas luzes acesas (1 = acesa).
  const cells = [1, 0, 1, 0, 1, 1, 1, 0, 0];
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90" strokeWidth="2.5">
      {cells.map((lit, index) => {
        const x = 3 + (index % 3) * 29;
        const y = 3 + Math.floor(index / 3) * 29;
        return (
          <rect
            key={index}
            x={x}
            y={y}
            width="26"
            height="26"
            rx="5"
            fill={lit ? "#FFD84D" : "#22304F"}
            stroke="#16233F"
          />
        );
      })}
    </svg>
  );
}

export function SolitaireThumb() {
  return (
    <svg aria-hidden="true" className={svgClass} width="130" height="110" viewBox="0 0 130 110">
      <g stroke="#4A1F06" strokeWidth="2.5">
        <rect x="14" y="22" width="46" height="66" rx="6" fill="#FFFFFF" transform="rotate(-10 37 55)" />
        <rect x="70" y="22" width="46" height="66" rx="6" fill="#FFFFFF" transform="rotate(10 93 55)" />
        <rect x="42" y="14" width="46" height="66" rx="6" fill="#FFFFFF" />
      </g>
      <text x="48" y="32" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="16" fill="#D23C3C">A</text>
      <path d="M65 64 56.6 55.7c-2.3-2.3-2.2-6 .3-8 2.2-1.8 5.4-1.4 7.2.7l.9 1.1.9-1.1c1.8-2.1 5-2.5 7.2-.7 2.5 2 2.6 5.7.3 8z" fill="#D23C3C" />
    </svg>
  );
}

export function NonogramThumb() {
  // Um coração 5x5 com as pistas em cima e à esquerda.
  const picture = ["01010", "11111", "11111", "01110", "00100"];
  const cell = 15;
  const left = 19;
  const top = 19;
  return (
    <svg aria-hidden="true" className={svgClass} width="120" height="120" viewBox="0 0 96 96">
      <rect x={left} y={top} width={cell * 5} height={cell * 5} rx="3" fill="#FFFFFF" stroke="#2E3D0B" strokeWidth="2.5" />
      <g fill="#2E3D0B">
        {picture.flatMap((line, row) =>
          [...line].map((value, col) =>
            value === "1" ? (
              <rect key={`${row}-${col}`} x={left + col * cell + 1.5} y={top + row * cell + 1.5} width={cell - 3} height={cell - 3} rx="2" />
            ) : null,
          ),
        )}
      </g>
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="9" fill="#2E3D0B" textAnchor="middle">
        {["2", "4", "4", "4", "2"].map((clue, col) => (
          <text key={`c${col}`} x={left + col * cell + cell / 2} y={top - 6}>{clue}</text>
        ))}
        {[["1", "1"], ["5"], ["5"], ["3"], ["1"]].map((clues, row) =>
          clues.map((clue, part) => (
            <text key={`r${row}-${part}`} x={left - 6 - (clues.length - 1 - part) * 7} y={top + row * cell + cell / 2 + 3}>
              {clue}
            </text>
          )),
        )}
      </g>
    </svg>
  );
}

export function CalcudokuThumb() {
  // Grade 3x3 com quatro regiões (bordas grossas) e suas contas.
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90" fill="none" stroke="#16233F">
      <rect x="2" y="2" width="86" height="86" rx="4" strokeWidth="3" fill="#F7F4FF" />
      <path d="M30.67 2v86M59.33 2v86M2 30.67h86M2 59.33h86" strokeWidth="1" opacity="0.3" />
      <path d="M59.33 2v57.33M2 30.67h57.33M30.67 30.67v57.33M59.33 59.33h28.67" strokeWidth="3" strokeLinecap="square" />
      <g fontFamily="Inter, sans-serif" fontWeight="800" fontSize="8.5" fill="#40278F" stroke="none">
        <text x="5.5" y="11.5">3+</text>
        <text x="62.5" y="11.5">6×</text>
        <text x="5.5" y="40">1−</text>
        <text x="34" y="40">5+</text>
      </g>
      <g fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800" fontSize="16" fill="#16233F" stroke="none" textAnchor="middle">
        <text x="16.33" y="25.5">1</text>
        <text x="73.67" y="52">2</text>
        <text x="45" y="80.5">3</text>
      </g>
    </svg>
  );
}

export function FloodThumb() {
  // Uma onda de uma só cor tomando o canto superior esquerdo de uma grade colorida.
  const colors = ["#FFFFFF", "#FFE27A", "#2FB37A", "#3BA7D9", "#EE6A6A"];
  const grid = [
    [0, 0, 0, 0, 1],
    [0, 0, 0, 3, 2],
    [0, 0, 4, 1, 3],
    [0, 2, 3, 4, 1],
    [3, 1, 2, 2, 4],
  ];
  return (
    <svg aria-hidden="true" className={svgClass} width="112" height="112" viewBox="0 0 90 90" stroke="#2A1866" strokeWidth="2">
      {grid.flatMap((row, y) =>
        row.map((color, x) => (
          <rect key={`${x}-${y}`} x={3 + x * 17} y={3 + y * 17} width="16" height="16" rx="3" fill={colors[color]} />
        )),
      )}
    </svg>
  );
}

export function MahjongThumb() {
  // Três peças empilhadas em degrau, com pontos, barras e uma gema.
  const tile = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x + 4} y={y + 4} width="34" height="44" rx="5" fill="#4C2A93" />
      <rect x={x} y={y} width="34" height="44" rx="5" fill="#FFFDF6" stroke="#4C2A93" strokeWidth="2.5" />
    </g>
  );
  return (
    <svg aria-hidden="true" className={svgClass} width="130" height="104" viewBox="0 0 130 104">
      {tile(8, 46)}
      {tile(48, 46)}
      {tile(88, 46)}
      {tile(28, 8)}
      {tile(68, 8)}
      <g fill="#2B8FC2">
        <circle cx="38" cy="22" r="4.5" />
        <circle cx="52" cy="38" r="4.5" />
      </g>
      <g fill="#1F9A66">
        <rect x="76" y="17" width="5" height="26" rx="2.5" />
        <rect x="86" y="17" width="5" height="26" rx="2.5" />
        <rect x="96" y="17" width="5" height="26" rx="2.5" />
      </g>
      <path d="M65 54 L76 68 L65 82 L54 68 Z" fill="#7A55D6" />
    </svg>
  );
}
