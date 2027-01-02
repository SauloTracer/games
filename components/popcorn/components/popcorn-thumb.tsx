/** Tatu, espiga e pipocas: usado no card da home e no menu do jogo. */
export function PopcornThumb({ className = "h-16 w-auto sm:h-auto" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} width="140" height="100" viewBox="0 0 140 100" fill="none" stroke="#16233F" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M20 74l-11 7" stroke="#B97A55" strokeWidth="6" />
      <ellipse cx="34" cy="84" rx="6" ry="5" fill="#B97A55" />
      <ellipse cx="56" cy="84" rx="6" ry="5" fill="#B97A55" />
      <ellipse cx="44" cy="64" rx="28" ry="22" fill="#C77F4F" />
      <path d="M33 46c-5 11-5 25 0 36M45 43c-3 13-3 29 0 42M57 46c3 11 3 25 0 36" stroke="#8A5230" />
      <ellipse cx="66" cy="44" rx="4.5" ry="9" fill="#E8AE8A" transform="rotate(-16 66 44)" />
      <ellipse cx="79" cy="45" rx="4.5" ry="9" fill="#E8AE8A" transform="rotate(20 79 45)" />
      <ellipse cx="74" cy="60" rx="14" ry="12" fill="#E0A078" />
      <ellipse cx="87" cy="65" rx="8" ry="5.5" fill="#F0C0A0" />
      <circle cx="77" cy="56" r="2" fill="#16233F" stroke="none" />
      <ellipse cx="114" cy="66" rx="9" ry="20" fill="#FFC81E" />
      <path d="M107 58h14M106 66h16M107 74h14" stroke="#B97A12" strokeWidth="2" />
      <ellipse cx="106" cy="80" rx="5" ry="12" fill="#A8CF5E" transform="rotate(-22 106 80)" />
      <ellipse cx="122" cy="80" rx="5" ry="12" fill="#A8CF5E" transform="rotate(22 122 80)" />
      <g fill="#FFF9E8" strokeWidth="2.5">
        <path d="M98 27a7 7 0 0 1 12-5 7 7 0 0 1 8 10 7 7 0 0 1-12 5 7 7 0 0 1-8-10z" />
        <path d="M124 38a5 5 0 0 1 8-3 5 5 0 0 1 3 8 5 5 0 0 1-8 2 5 5 0 0 1-3-7z" />
        <path d="M84 16a5 5 0 0 1 8-3 5 5 0 0 1 3 8 5 5 0 0 1-8 2 5 5 0 0 1-3-7z" />
      </g>
    </svg>
  );
}
