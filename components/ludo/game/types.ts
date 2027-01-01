/** 0 vermelho, 1 verde, 2 amarelo, 3 azul (sentido horário no tabuleiro). */
export type LudoColor = 0 | 1 | 2 | 3;
export type LudoSeat = "human" | "cpu" | "empty";
export type LudoDifficulty = "easy" | "hard";
export type LudoExit = "six" | "oneOrSix";
export type LudoSpeed = "normal" | "fast";
export type LudoScreen = "menu" | "settings" | "playing";

export type LudoRules = {
  /** Peças por jogador: 4 no jogo completo, 2 na partida curta. */
  pieces: 2 | 4;
  /** Números que tiram uma peça da base. */
  exitOn: LudoExit;
  /** Duas peças da mesma cor numa casa comum fecham a passagem para os outros. */
  barriers: boolean;
  /** Capturar ou chegar ao centro dá mais uma jogada. */
  bonusRoll: boolean;
};

export type LudoEvent =
  | { type: "exit"; color: LudoColor }
  | { type: "capture"; color: LudoColor; victim: LudoColor }
  | { type: "home"; color: LudoColor }
  | { type: "noMove"; color: LudoColor }
  | { type: "threeSixes"; color: LudoColor }
  | { type: "finished"; color: LudoColor };

export type LudoState = {
  seats: LudoSeat[];
  rules: LudoRules;
  /**
   * Avanço de cada peça a partir da saída da própria cor:
   * -1 na base, 0 a 50 na trilha, 51 a 55 no corredor final, 56 no centro.
   */
  pieces: number[][];
  turn: LudoColor;
  phase: "roll" | "move" | "pass" | "over";
  dice: number | null;
  /** Quantos 6 seguidos o jogador da vez já tirou. */
  sixes: number;
  /** Cores que já terminaram, em ordem. */
  ranking: LudoColor[];
  event: LudoEvent | null;
  /** Total de dados jogados na partida. */
  rolls: number;
};

export type LudoSettings = {
  seats: LudoSeat[];
  /** Nome de quem joga com cada cor; vazio usa o nome da cor. */
  names: string[];
  difficulty: LudoDifficulty;
  rules: LudoRules;
  speed: LudoSpeed;
  autoMove: boolean;
  soundEnabled: boolean;
};

export type LudoRecord = { wins: number; losses: number; streak: number; bestStreak: number };
