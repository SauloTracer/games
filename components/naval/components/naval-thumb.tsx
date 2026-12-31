/** Miniatura do card da Batalha naval na home (mesmo estilo de components/home/game-thumbs.tsx). */
export function NavalThumb() {
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="112" height="112" viewBox="0 0 100 100">
      <rect x="3" y="3" width="94" height="94" rx="8" fill="#DFEBF5" stroke="#10304B" strokeWidth="3" />
      <path d="M26.5 4v92M50 4v92M73.5 4v92M4 26.5h92M4 50h92M4 73.5h92" stroke="#10304B" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M8 38C12 31 17 29 23 29H66q4 0 4 4v10q0 4-4 4H23C17 47 12 45 8 38z" fill="#10304B" />
      <g fill="#E5384F" stroke="#FFFFFF" strokeWidth="2">
        <circle cx="38" cy="38" r="7.5" />
        <circle cx="61" cy="38" r="7.5" />
      </g>
      <g fill="#FFFFFF" stroke="#10304B" strokeWidth="2">
        <circle cx="85" cy="15" r="4.5" />
        <circle cx="38" cy="85" r="4.5" />
        <circle cx="85" cy="62" r="4.5" />
      </g>
    </svg>
  );
}
