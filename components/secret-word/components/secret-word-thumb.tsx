/** Miniatura do card da Palavra secreta na home (mesmo estilo de components/home/game-thumbs.tsx). */
export function SecretWordThumb() {
  const text = { fontFamily: "inherit", fontWeight: 800, fontSize: 19, textAnchor: "middle" } as const;
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="112" height="112" viewBox="0 0 100 100">
      <rect x="3" y="3" width="94" height="94" rx="8" fill="#FDE8DC" stroke="#6B2408" strokeWidth="3" />
      <g fill="#FFFFFF" stroke="#6B2408" strokeWidth="2">
        <rect x="11" y="13" width="23" height="23" rx="4" />
        <rect x="66" y="13" width="23" height="23" rx="4" fill="#FBD3B5" />
        <rect x="11" y="39" width="23" height="23" rx="4" fill="#FBD3B5" />
        <rect x="66" y="39" width="23" height="23" rx="4" />
      </g>
      <g fill="#1F5FA8">
        <circle cx="50" cy="24.5" r="12.5" />
        <circle cx="50" cy="50.5" r="12.5" />
        <circle cx="22.5" cy="77" r="12.5" />
        <circle cx="50" cy="77" r="12.5" />
        <circle cx="77.5" cy="77" r="12.5" />
      </g>
      <g fill="#6B2408" {...text}>
        <text x="22.5" y="31">R</text>
        <text x="77.5" y="31">S</text>
        <text x="22.5" y="57">L</text>
        <text x="77.5" y="57">A</text>
      </g>
      <g fill="#FFFFFF" {...text}>
        <text x="50" y="31">O</text>
        <text x="50" y="57">O</text>
        <text x="22.5" y="83.5">S</text>
        <text x="50" y="83.5">O</text>
        <text x="77.5" y="83.5">L</text>
      </g>
    </svg>
  );
}
