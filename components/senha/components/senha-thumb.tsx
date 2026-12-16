/** Ilustração do card na home: duas tentativas com as dicas ao lado e a senha coberta em cima. */
export function SenhaThumb() {
  const rows: Array<{ y: number; colors: string[]; hints: Array<"exact" | "partial" | "miss"> }> = [
    { y: 44, colors: ["#E5484D", "#F5C83D", "#3B7BE0", "#2FB37A"], hints: ["exact", "partial", "miss", "miss"] },
    { y: 74, colors: ["#E5484D", "#2FB37A", "#F5C83D", "#FFFFFF"], hints: ["exact", "exact", "partial", "miss"] },
  ];
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="132" height="104" viewBox="0 0 132 104" fill="none">
      <rect x="4" y="4" width="92" height="26" rx="8" fill="#16233F" />
      {[0, 1, 2, 3].map((index) => (
        <circle key={index} cx={19 + index * 21} cy="17" r="7.5" fill="#FFFFFF" opacity="0.9" />
      ))}
      {rows.map(({ y, colors, hints }) => (
        <g key={y}>
          {colors.map((fill, index) => (
            <circle key={index} cx={19 + index * 21} cy={y} r="8.5" fill={fill} stroke="#16233F" strokeWidth="2.5" />
          ))}
          {hints.map((hint, index) => (
            <circle
              key={index}
              cx={108 + (index % 2) * 11}
              cy={y - 5 + Math.floor(index / 2) * 10}
              r="3.6"
              fill={hint === "exact" ? "#16233F" : hint === "partial" ? "#FFFFFF" : "#16233F"}
              fillOpacity={hint === "miss" ? 0.25 : 1}
              stroke={hint === "partial" ? "#16233F" : "none"}
              strokeWidth="2"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
