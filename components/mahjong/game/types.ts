export type MahjongScreen = "menu" | "settings" | "playing" | "victory";

export type MahjongLayoutId = "piramide" | "fortaleza" | "muralha";

/**
 * Posição de uma peça. `x` e `y` contam meias peças (uma peça ocupa 2x2), o que permite
 * montar fileiras deslocadas e peças apoiadas sobre duas de baixo. `z` é a camada.
 */
export type TileSlot = { x: number; y: number; z: number };

export type MahjongSuit = "dots" | "bars" | "glyphs" | "winds" | "gems";

/** Cada desenho de peça existe em pares; dois rostos iguais formam um par. */
export type MahjongFace = { suit: MahjongSuit; rank: number };

export type MahjongTile = TileSlot & {
  id: number;
  /** Índice do desenho em `ALL_FACES`; duas peças casam quando têm o mesmo `face`. */
  face: number;
};

export type MahjongSettings = {
  layout: MahjongLayoutId;
  soundEnabled: boolean;
  /** Esmaece as peças presas, para enxergar só as que podem ser tiradas. */
  highlightFree: boolean;
};

export type MahjongRecord = {
  bestTimeSeconds: number | null;
  wins: number;
};

export type MahjongResult = {
  layout: MahjongLayoutId;
  elapsedSeconds: number;
  shuffles: number;
};
