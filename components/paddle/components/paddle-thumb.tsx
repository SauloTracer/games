/** Miniatura do card na home (mesmo tamanho das outras em components/home/game-thumbs.tsx). */
export function PaddleThumb() {
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="140" height="100" viewBox="0 0 140 100" fill="none">
      <path d="M70 8v84" stroke="#16233F" strokeOpacity="0.35" strokeWidth="3" strokeDasharray="7 7" />
      <rect x="14" y="22" width="10" height="38" rx="5" fill="#16233F" />
      <rect x="116" y="44" width="10" height="38" rx="5" fill="#FFFFFF" />
      <path d="M32 48 L92 30" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 6" />
      <circle cx="98" cy="28" r="7" fill="#FFE27A" stroke="#16233F" strokeWidth="2.5" />
    </svg>
  );
}
