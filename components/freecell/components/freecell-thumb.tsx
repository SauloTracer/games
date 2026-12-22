/** Miniatura do card da home: quatro células (uma ocupada) sobre colunas de cartas abertas. */
export function FreecellThumb() {
  return (
    <svg aria-hidden="true" className="h-20 w-auto sm:h-auto" width="120" height="120" viewBox="0 0 120 120">
      <g fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="5 4" opacity="0.85">
        <rect x="37" y="12" width="21" height="28" rx="4" />
        <rect x="62" y="12" width="21" height="28" rx="4" />
        <rect x="87" y="12" width="21" height="28" rx="4" />
      </g>
      <g stroke="#51301B" strokeWidth="2.5" fill="#FFFFFF">
        <rect x="12" y="12" width="21" height="28" rx="4" />
        <rect x="14" y="50" width="28" height="38" rx="5" />
        <rect x="14" y="64" width="28" height="38" rx="5" />
        <rect x="46" y="50" width="28" height="38" rx="5" />
        <rect x="78" y="50" width="28" height="38" rx="5" />
        <rect x="78" y="64" width="28" height="38" rx="5" />
        <rect x="78" y="78" width="28" height="38" rx="5" />
      </g>
      <g fontFamily="var(--font-display), sans-serif" fontWeight="800" fontSize="12">
        <text x="18" y="31" fontSize="15" fill="#D23C3C">
          A
        </text>
        <text x="18" y="62" fill="#16233F">
          9
        </text>
        <text x="18" y="76" fill="#D23C3C">
          8
        </text>
        <text x="50" y="62" fill="#D23C3C">
          Q
        </text>
        <text x="82" y="62" fill="#16233F">
          K
        </text>
        <text x="82" y="76" fill="#D23C3C">
          Q
        </text>
        <text x="82" y="90" fill="#16233F">
          J
        </text>
      </g>
      <path d="M28 97.500l-6.200-6c-1.700-1.700-1.600-4.400.2-5.900 1.600-1.300 4-1 5.300.5l.7.8.7-.8c1.300-1.500 3.700-1.800 5.300-.5 1.800 1.500 1.900 4.200.2 5.900z" fill="#D23C3C" />
      <path d="M60 68l7 8.500-7 8.500-7-8.500z" fill="#D23C3C" />
      <path d="M92 93c2.600 3 7.200 5.900 7.200 9.500 0 2.300-1.800 3.800-3.800 3.800-1.100 0-2.100-.5-2.800-1.300.2 1.600 1 2.900 2.300 4h-5.800c1.300-1.100 2.100-2.400 2.300-4-.7.8-1.700 1.300-2.800 1.300-2 0-3.800-1.500-3.800-3.800 0-3.600 4.600-6.500 7.200-9.500z" fill="#16233F" />
    </svg>
  );
}
