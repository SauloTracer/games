/** Miniatura do card da home: um céu estrelado em quatro peças, com a última ainda por encaixar. */
export function JigsawThumb() {
  const sky = (
    <>
      <rect width="120" height="120" fill="#2C4A9A" />
      <path d="M0 88c22-12 44 6 64-4s34-14 56-4v40H0z" fill="#16233F" />
      <path d="M6 58c18-14 30 2 46-8s22-20 40-12" fill="none" stroke="#8FB4E8" strokeWidth="6" strokeLinecap="round" />
      <path d="M8 74c20-10 34 4 52-6s28-12 50-6" fill="none" stroke="#5C86CF" strokeWidth="5" strokeLinecap="round" />
      <circle cx="86" cy="24" r="13" fill="#F5B83D" />
      <circle cx="28" cy="24" r="7" fill="#FFE6A6" />
      <circle cx="52" cy="38" r="4" fill="#FFE6A6" />
    </>
  );
  const pieces = [
    "M12 12H58V28C66 22 74 26 74 35S66 48 58 42V58H42C48 66 44 74 35 74S22 66 28 58H12Z",
    "M58 12H104V58H88C94 50 90 42 81 42S68 50 74 58H58V42C66 48 74 44 74 35S66 22 58 28Z",
    "M12 58H28C22 66 26 74 35 74S48 66 42 58H58V74C50 68 42 72 42 81S50 94 58 88V104H12Z",
  ];
  const last = "M58 58H74C68 50 72 42 81 42S94 50 88 58H104V104H58V88C50 94 42 90 42 81S50 68 58 74Z";
  return (
    <svg aria-hidden="true" className="h-20 w-auto sm:h-auto" width="120" height="120" viewBox="0 0 120 120">
      <clipPath id="jigsaw-thumb-set">
        {pieces.map((d) => (
          <path key={d} d={d} />
        ))}
      </clipPath>
      <clipPath id="jigsaw-thumb-last">
        <path d={last} />
      </clipPath>
      <g clipPath="url(#jigsaw-thumb-set)">{sky}</g>
      <g fill="none" stroke="#FFF6DF" strokeWidth="2.5" strokeLinejoin="round">
        {pieces.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g transform="translate(9 8) rotate(7 81 81)">
        <g clipPath="url(#jigsaw-thumb-last)">{sky}</g>
        <path d={last} fill="none" stroke="#FFF6DF" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
