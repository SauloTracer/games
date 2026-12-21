import type { LudoColor } from "@/components/ludo/game/types";

/** Cores do tabuleiro: cheia, clara (base) e escura (contorno). */
export const LUDO_COLORS: Record<LudoColor, { fill: string; soft: string; dark: string }> = {
  0: { fill: "#E5484D", soft: "#FBD9DA", dark: "#8A1C20" },
  1: { fill: "#2BA35F", soft: "#D3F0DF", dark: "#0F5230" },
  2: { fill: "#F5B83D", soft: "#FDEBC4", dark: "#7A4F00" },
  3: { fill: "#2F6FDB", soft: "#D5E3FA", dark: "#143A7D" },
};

/** Símbolo de cada cor, para o jogo não depender só de enxergar as cores. */
export function LudoSymbol({ color }: { color: LudoColor }) {
  const dark = LUDO_COLORS[color].dark;
  if (color === 0) return <circle r="0.15" fill={dark} />;
  if (color === 1) return <rect x="-0.14" y="-0.14" width="0.28" height="0.28" fill={dark} />;
  if (color === 2) return <path d="M0 -0.19 L0.19 0.14 L-0.19 0.14 Z" fill={dark} />;
  return <path d="M0 -0.2 L0.2 0 L0 0.2 L-0.2 0 Z" fill={dark} />;
}

/** Peça desenhada em torno da origem, com 1 unidade = 1 casa. */
export function LudoPieceShape({ color }: { color: LudoColor }) {
  const { fill, dark } = LUDO_COLORS[color];
  return (
    <>
      <circle cy="0.05" r="0.4" fill={dark} />
      <circle r="0.38" fill={fill} stroke={dark} strokeWidth="0.04" />
      <circle r="0.27" fill="#FFFFFF" />
      <LudoSymbol color={color} />
    </>
  );
}

export function LudoPieceIcon({ color, className = "h-6 w-6" }: { color: LudoColor; className?: string }) {
  return (
    <svg viewBox="-0.5 -0.5 1 1" aria-hidden="true" className={`shrink-0 ${className}`}>
      <LudoPieceShape color={color} />
    </svg>
  );
}
