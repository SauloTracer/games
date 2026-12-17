export type MeteorosScreen = "menu" | "settings" | "playing" | "paused" | "game-over";

export type RockSize = "large" | "medium" | "small";

export type MeteorosSettings = {
  volume: number;
  muted: boolean;
  /** Segurar o disparo atira sem parar (senão, um tiro por toque/tecla). */
  autoFire: boolean;
};

export type Ship = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Radianos; 0 aponta para a direita, -PI/2 para cima. */
  angle: number;
  alive: boolean;
  thrusting: boolean;
  /** Segundos de invencibilidade que restam (depois de nascer/renascer). */
  invulnerable: number;
  /** Segundos até tentar renascer, depois de ser destruída. */
  respawnTimer: number;
};

export type Rock = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: RockSize;
  radius: number;
  angle: number;
  spin: number;
  /** Raio relativo de cada vértice (contorno irregular), de 0.7 a 1.15. */
  shape: number[];
};

export type Bullet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
};

export type MeteorosInput = {
  left: boolean;
  right: boolean;
  thrust: boolean;
  fire: boolean;
};

export type MeteorosWorld = {
  ship: Ship;
  rocks: Rock[];
  bullets: Bullet[];
  particles: Particle[];
  score: number;
  lives: number;
  wave: number;
  /** Segundos até a próxima onda começar (0 = nenhuma onda agendada). */
  waveTimer: number;
  fireCooldown: number;
  /** Disparo estava pressionado no passo anterior (para o modo tiro a tiro). */
  fireHeld: boolean;
  nextLifeAt: number;
  nextId: number;
  gameOver: boolean;
};

/** O que aconteceu em um passo da simulação, para tocar sons e vibrar. */
export type MeteorosEvents = {
  shots: number;
  explosions: RockSize[];
  shipDestroyed: boolean;
  extraLife: boolean;
  waveStarted: boolean;
  gameOver: boolean;
};
