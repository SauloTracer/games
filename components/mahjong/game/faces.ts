import type { MahjongFace } from "@/components/mahjong/game/types";

/**
 * Os 34 desenhos das peças do Puzzled: três naipes numerados de 1 a 9 (pontos, barras e
 * glifos), quatro ventos (setas para os pontos cardeais) e três gemas.
 */
export const ALL_FACES: MahjongFace[] = [
  ...Array.from({ length: 9 }, (_, index) => ({ suit: "dots" as const, rank: index + 1 })),
  ...Array.from({ length: 9 }, (_, index) => ({ suit: "bars" as const, rank: index + 1 })),
  ...Array.from({ length: 9 }, (_, index) => ({ suit: "glyphs" as const, rank: index + 1 })),
  ...Array.from({ length: 4 }, (_, index) => ({ suit: "winds" as const, rank: index + 1 })),
  ...Array.from({ length: 3 }, (_, index) => ({ suit: "gems" as const, rank: index + 1 })),
];
