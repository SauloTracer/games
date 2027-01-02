/** Miniatura do card na home (mesmo estilo de components/home/game-thumbs.tsx). */
export function LogicGridThumb() {
  const marks = ["xvx", "vxx", "xxv"];
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="118" height="118" viewBox="0 0 100 100">
      <g fill="#16233F">
        <rect x="6" y="36" width="18" height="7" rx="3.5" />
        <rect x="10" y="57" width="14" height="7" rx="3.5" />
        <rect x="4" y="78" width="20" height="7" rx="3.5" />
        <rect x="36" y="6" width="7" height="17" rx="3.5" />
        <rect x="57" y="10" width="7" height="13" rx="3.5" />
        <rect x="78" y="4" width="7" height="19" rx="3.5" />
      </g>
      <rect x="29" y="29" width="63" height="63" rx="5" fill="#FFFFFF" stroke="#16233F" strokeWidth="3" />
      <path d="M50 29v63M71 29v63M29 50h63M29 71h63" stroke="#16233F" strokeOpacity="0.3" strokeWidth="1.5" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {marks.flatMap((line, row) =>
          [...line].map((mark, col) => {
            const x = 39.5 + col * 21;
            const y = 39.5 + row * 21;
            return mark === "v" ? (
              <path key={`${row}${col}`} d={`M${x - 5.5} ${y + 0.5}l4 4.5 7.5-9.5`} stroke="#1F7A4D" strokeWidth="4" />
            ) : (
              <path key={`${row}${col}`} d={`M${x - 4} ${y - 4}l8 8m0-8l-8 8`} stroke="#16233F" strokeOpacity="0.55" strokeWidth="2.5" />
            );
          }),
        )}
      </g>
    </svg>
  );
}
