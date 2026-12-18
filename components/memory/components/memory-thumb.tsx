/** Miniatura do Jogo da memória para o card da home (mesmo estilo de components/home/game-thumbs). */
export function MemoryThumb() {
  const back = "#4B2A8A";
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="120" height="112" viewBox="0 0 96 90" stroke="#2A1666" strokeWidth="2.5">
      <rect x="3" y="3" width="26" height="38" rx="5" fill="#FFFFFF" />
      <path d="M16 15l3.2 6.5 7 1-5 4.9 1.2 7-6.4-3.4-6.4 3.4 1.2-7-5-4.9 7-1z" transform="translate(0 -3)" fill="#FFE27A" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="35" y="3" width="26" height="38" rx="5" fill={back} />
      <circle cx="48" cy="22" r="6" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" />
      <rect x="67" y="3" width="26" height="38" rx="5" fill={back} />
      <circle cx="80" cy="22" r="6" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" />
      <rect x="3" y="49" width="26" height="38" rx="5" fill={back} />
      <circle cx="16" cy="68" r="6" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" />
      <rect x="35" y="49" width="26" height="38" rx="5" fill="#FFFFFF" />
      <path d="M48 61l3.2 6.5 7 1-5 4.9 1.2 7-6.4-3.4-6.4 3.4 1.2-7-5-4.9 7-1z" transform="translate(0 -3)" fill="#FFE27A" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="67" y="49" width="26" height="38" rx="5" fill={back} />
      <circle cx="80" cy="68" r="6" fill="none" stroke="#FFFFFF" strokeOpacity="0.7" />
    </svg>
  );
}
