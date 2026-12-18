export type BreakoutScreen = "menu" | "settings" | "playing" | "paused" | "level-clear" | "game-over" | "victory";

export type BallSpeed = "slow" | "normal" | "fast";

export type BreakoutSettings = {
  ballSpeed: BallSpeed;
  volume: number;
  muted: boolean;
};

/** Tipos de tijolo: quantos golpes aguentam. `steel` não quebra. */
export type BrickKind = "basic" | "strong" | "tough" | "steel";

export type Brick = {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: BrickKind;
  /** Golpes restantes (Infinity para aço). */
  hits: number;
  /** Cor do tijolo comum, conforme a linha em que nasceu. */
  row: number;
  /** Momento (ms do jogo) do último golpe, para o brilho rápido de impacto. */
  flashAt: number;
};

export type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Bola presa na raquete, esperando o lançamento. */
  stuck: boolean;
};

export type PowerUpKind = "wide" | "multi" | "slow" | "life";

export type PowerUp = {
  x: number;
  y: number;
  kind: PowerUpKind;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

export type BreakoutSession = {
  level: number;
  score: number;
  lives: number;
  bricks: Brick[];
  balls: Ball[];
  powerUps: PowerUp[];
  particles: Particle[];
  paddleX: number;
  paddleWidth: number;
  /** Tempo restante (ms) da raquete larga e da bola lenta. */
  wideMs: number;
  slowMs: number;
  /** Velocidade base da bola nesta fase (px/s no campo lógico). */
  baseSpeed: number;
  /** Multiplicador que cresce a cada tijolo quebrado. */
  speedBoost: number;
  /** Relógio do jogo em ms, usado nas animações. */
  time: number;
  /** Golpes seguidos sem a bola tocar na raquete: multiplica os pontos. */
  combo: number;
};

/** Eventos de um passo da simulação, para som e vibração. */
export type StepEvents = {
  brickHit: boolean;
  brickBroken: boolean;
  wallHit: boolean;
  paddleHit: boolean;
  powerUp: PowerUpKind | null;
  lifeLost: boolean;
  levelClear: boolean;
  gameOver: boolean;
};
