/** Miniatura do card da home (mesmo formato das outras em components/home/game-thumbs.tsx). */
export function PokerThumb() {
  return (
    <svg aria-hidden="true" className="h-20 w-auto sm:h-auto" width="120" height="120" viewBox="0 0 120 120">
      <g transform="rotate(-12 44 60)">
        <rect x="16" y="22" width="50" height="70" rx="7" fill="#FFFFFF" stroke="#0C3F49" strokeWidth="3" />
        <text x="23" y="48" fontSize="26" fontWeight="800" fill="#C92F2F" fontFamily="var(--font-display), sans-serif">
          A
        </text>
        <path d="M46 82 33.6 69.8c-3.4-3.4-3.3-8.8.4-11.7 3.2-2.7 8-2.1 10.6 1l1.4 1.6 1.4-1.6c2.6-3.1 7.4-3.7 10.6-1 3.7 2.9 3.8 8.3.4 11.7z" fill="#C92F2F" />
      </g>
      <g transform="rotate(10 76 60)">
        <rect x="52" y="20" width="50" height="70" rx="7" fill="#FFFFFF" stroke="#0C3F49" strokeWidth="3" />
        <text x="59" y="46" fontSize="26" fontWeight="800" fill="#16233F" fontFamily="var(--font-display), sans-serif">
          K
        </text>
        <path d="M81 50c4.8 5.4 13.2 10.8 13.2 17.4 0 4.2-3.3 7-6.9 7-2.1 0-3.9-.9-5.1-2.4.4 2.9 1.8 5.3 4.2 7.4H75.600c2.4-2.1 3.8-4.5 4.2-7.4-1.2 1.5-3 2.4-5.1 2.4-3.6 0-6.9-2.8-6.9-7 0-6.6 8.4-12 13.2-17.400z" fill="#16233F" />
      </g>
      <circle cx="60" cy="96" r="18" fill="#E4574C" stroke="#0C3F49" strokeWidth="3" />
      <circle cx="60" cy="96" r="13.5" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="7.07 7.07" />
      <circle cx="60" cy="96" r="8" fill="#FFFFFF" />
    </svg>
  );
}
