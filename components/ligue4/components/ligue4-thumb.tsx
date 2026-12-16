/** Miniatura do card da home (mesmo formato das outras em components/home/game-thumbs.tsx). */
export function Ligue4Thumb() {
  const pieces: Record<string, string> = {
    "0-3": "#F5B83D",
    "1-2": "#E5484D",
    "1-3": "#E5484D",
    "2-1": "#F5B83D",
    "2-2": "#E5484D",
    "2-3": "#F5B83D",
    "3-0": "#E5484D",
    "3-1": "#F5B83D",
    "3-2": "#F5B83D",
    "3-3": "#E5484D",
  };
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="128" height="112" viewBox="0 0 128 112">
      <rect x="2" y="2" width="124" height="104" rx="10" fill="#FFFFFF" stroke="#2A1D63" strokeWidth="3" />
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 5 }, (_, column) => (
          <circle
            key={`${row}-${column}`}
            cx={18 + column * 23}
            cy={19 + row * 23.5}
            r="9"
            fill={pieces[`${row}-${column}`] ?? "#ECE8FB"}
            stroke="#2A1D63"
            strokeWidth="2"
          />
        )),
      )}
    </svg>
  );
}
