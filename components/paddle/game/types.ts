export type PaddleSide = "left" | "right";
export type PaddleMode = "cpu" | "versus";
export type PaddleDifficulty = "easy" | "normal" | "hard";
export type PaddleTarget = 5 | 7 | 11;
export type PaddleScreen = "menu" | "settings" | "playing" | "paused" | "game-over";

export type PaddleSettings = {
  difficulty: PaddleDifficulty;
  targetScore: PaddleTarget;
  volume: number;
  muted: boolean;
};

export type PaddleState = {
  /** Centro da raquete, em unidades do campo. */
  y: number;
  /** Velocidade no último passo (usada para dar efeito na bola). */
  vy: number;
};

export type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export type PaddleSession = {
  mode: PaddleMode;
  difficulty: PaddleDifficulty;
  targetScore: PaddleTarget;
  left: PaddleState;
  right: PaddleState;
  ball: Ball;
  score: Record<PaddleSide, number>;
  /** Rebatidas na troca de bola atual. */
  rally: number;
  longestRally: number;
  /** Segundos até o próximo saque (a bola fica parada no centro). */
  serveTimer: number;
  /** Para quem a bola vai no saque. */
  serveTo: PaddleSide;
  winner: PaddleSide | null;
  /** Ponto do erro da IA para a jogada atual (sorteado a cada rebatida). */
  cpuError: number;
};

/** Comando de cada lado: direção pelas teclas ou um alvo (toque/mouse) em unidades do campo. */
export type SideInput = {
  direction: -1 | 0 | 1;
  target: number | null;
};

export type PaddleInput = Record<PaddleSide, SideInput>;

export type PaddleEvent = "paddle" | "wall" | "point-left" | "point-right" | "win";

export type PaddleRecords = {
  wins: Record<PaddleDifficulty, number>;
  currentStreak: number;
  bestStreak: number;
  longestRally: number;
};
