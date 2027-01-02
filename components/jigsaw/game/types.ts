export type JigsawScreen = "menu" | "settings" | "playing" | "victory";

/** Obra disponível. As imagens ficam em public/jigsaw/<id>.webp, com miniatura em <id>-mini.webp. */
export type Artwork = {
  id: string;
  artist: string;
  year: string;
  width: number;
  height: number;
};

/** Caixa criada pela pessoa. A bandeja, com as peças ainda sem caixa, é a caixa de id "". */
export type JigsawBox = { id: string; name: string };

/**
 * Um grupo de peças já encaixadas entre si na mesa. A posição é o deslocamento em relação ao lugar
 * certo no quadro: duas vizinhas encaixam quando têm o mesmo deslocamento, e o grupo está no lugar
 * quando ele é zero.
 */
export type JigsawGroup = { dx: number; dy: number; z: number };

export type JigsawPiece = {
  /** Grupo na mesa, ou null se a peça está guardada. */
  group: number | null;
  /** Caixa em que a peça está guardada (ou para onde volta ao sair da mesa). */
  box: string;
};

export type JigsawState = {
  artId: string;
  cols: number;
  rows: number;
  seed: number;
  pieces: JigsawPiece[];
  groups: Record<number, JigsawGroup>;
  boxes: JigsawBox[];
};

export type JigsawSettings = { soundEnabled: boolean; guide: boolean };

export type JigsawSavedGame = { state: JigsawState; elapsedSeconds: number };

/** Melhor tempo por obra e quantidade de peças ("mona-lisa:96"). */
export type JigsawRecords = Record<string, number>;
