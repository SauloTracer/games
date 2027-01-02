import { GLYPHS } from "@/components/clef/game/glyphs";

/** Miniatura do card na home: a clave vira a porta de entrada, com o teclado embaixo. */
export function ClefThumb() {
  return (
    <svg aria-hidden="true" className="h-16 w-auto sm:h-auto" width="124" height="112" viewBox="0 0 110 100">
      <rect x="3" y="3" width="104" height="94" rx="9" fill="#FFFFFF" stroke="#16233F" strokeWidth="3" />
      <path d="M10 17H100M10 27H100M10 37H100M10 47H100M10 57H100" stroke="#16233F" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d={GLYPHS.gClef} transform="translate(13 47)" fill="#16233F" />
      <g fill="#16233F">
        <ellipse cx="54" cy="52" rx="6.5" ry="4.8" transform="rotate(-22 54 52)" />
        <ellipse cx="88" cy="32" rx="6.5" ry="4.8" transform="rotate(-22 88 32)" />
        <path d="M59 50V22h2v28zM81.500 34V60h2V34z" />
      </g>
      <ellipse cx="71" cy="42" rx="6.5" ry="4.8" transform="rotate(-22 71 42)" fill="#C73E54" />
      <path d="M76 40V13h2v27z" fill="#C73E54" />
      <path d="M4.500 70H105.500V88q0 7.500-7.500 7.500H12q-7.500 0-7.500-7.500z" fill="#FFFFFF" />
      <path d="M4 70H106M18.500 70V95M33 70V95M47.500 70V95M62 70V95M76.500 70V95M91 70V95" stroke="#16233F" strokeWidth="2" />
      <path d="M14 70h9v14h-9zM28.500 70h9v14h-9zM57.500 70h9v14h-9zM72 70h9v14h-9zM86.500 70h9v14h-9z" fill="#16233F" />
    </svg>
  );
}
