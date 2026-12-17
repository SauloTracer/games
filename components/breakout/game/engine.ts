import { LEVELS } from "@/components/breakout/game/levels";
import type {
  Ball,
  BallSpeed,
  Brick,
  BrickKind,
  BreakoutSession,
  PowerUpKind,
  StepEvents,
} from "@/components/breakout/game/types";

/** Campo lógico; o canvas escala esse tamanho para a tela. */
export const FIELD_WIDTH = 360;
export const FIELD_HEIGHT = 480;

export const PADDLE_Y = 444;
export const PADDLE_HEIGHT = 10;
export const PADDLE_WIDTH = 64;
export const PADDLE_WIDE_WIDTH = 100;
export const BALL_RADIUS = 5;

const BRICK_COLUMNS = 10;
const BRICK_MARGIN = 8;
const BRICK_GAP = 3;
const BRICK_TOP = 44;
export const BRICK_HEIGHT = 13;
const BRICK_WIDTH = (FIELD_WIDTH - BRICK_MARGIN * 2 - BRICK_GAP * (BRICK_COLUMNS - 1)) / BRICK_COLUMNS;

export const START_LIVES = 3;
const MAX_LIVES = 5;
const MAX_BALLS = 3;
const KEYBOARD_PADDLE_SPEED = 520;
const POWER_UP_SPEED = 110;
const POWER_UP_CHANCE = 0.11;
const POWER_UP_SIZE = 16;
const WIDE_MS = 12000;
const SLOW_MS = 9000;
const SLOW_FACTOR = 0.7;
/** Maior ângulo (a partir da vertical) com que a bola sai da raquete. */
const MAX_BOUNCE_ANGLE = (62 * Math.PI) / 180;
const MAX_SPEED_BOOST = 1.35;

const BASE_SPEED: Record<BallSpeed, number> = { slow: 235, normal: 285, fast: 335 };

const BRICK_HITS: Record<BrickKind, number> = { basic: 1, strong: 2, tough: 3, steel: Number.POSITIVE_INFINITY };
const BRICK_POINTS: Record<BrickKind, number> = { basic: 10, strong: 25, tough: 50, steel: 0 };
const POWER_UP_KINDS: PowerUpKind[] = ["wide", "multi", "slow", "wide", "multi", "life"];

export const LEVEL_COUNT = LEVELS.length;

function brickKindFromChar(char: string): BrickKind | null {
  switch (char) {
    case "1":
      return "basic";
    case "2":
      return "strong";
    case "3":
      return "tough";
    case "#":
      return "steel";
    default:
      return null;
  }
}

export function buildBricks(levelIndex: number): Brick[] {
  const level = LEVELS[levelIndex % LEVELS.length];
  const bricks: Brick[] = [];
  level.rows.forEach((line, row) => {
    for (let column = 0; column < BRICK_COLUMNS; column += 1) {
      const kind = brickKindFromChar(line[column] ?? ".");
      if (!kind) {
        continue;
      }
      bricks.push({
        x: BRICK_MARGIN + column * (BRICK_WIDTH + BRICK_GAP),
        y: BRICK_TOP + row * (BRICK_HEIGHT + BRICK_GAP),
        width: BRICK_WIDTH,
        height: BRICK_HEIGHT,
        kind,
        hits: BRICK_HITS[kind],
        row,
        flashAt: -1000,
      });
    }
  });
  return bricks;
}

function levelSpeed(levelIndex: number, ballSpeed: BallSpeed) {
  return BASE_SPEED[ballSpeed] * (1 + Math.min(levelIndex, 11) * 0.035);
}

function stuckBall(paddleX: number): Ball {
  return { x: paddleX, y: PADDLE_Y - BALL_RADIUS - 1, vx: 0, vy: 0, stuck: true };
}

export function createSession(ballSpeed: BallSpeed, levelIndex = 0, score = 0, lives = START_LIVES): BreakoutSession {
  const paddleX = FIELD_WIDTH / 2;
  return {
    level: levelIndex,
    score,
    lives,
    bricks: buildBricks(levelIndex),
    balls: [stuckBall(paddleX)],
    powerUps: [],
    particles: [],
    paddleX,
    paddleWidth: PADDLE_WIDTH,
    wideMs: 0,
    slowMs: 0,
    baseSpeed: levelSpeed(levelIndex, ballSpeed),
    speedBoost: 1,
    time: 0,
    combo: 0,
  };
}

/** Próxima fase, mantendo pontos e vidas. */
export function nextLevelSession(session: BreakoutSession, ballSpeed: BallSpeed) {
  return createSession(ballSpeed, session.level + 1, session.score, session.lives);
}

export function isLastLevel(session: BreakoutSession) {
  return session.level >= LEVELS.length - 1;
}

export function remainingBricks(session: BreakoutSession) {
  return session.bricks.filter((brick) => brick.kind !== "steel").length;
}

/** Pontos de bônus ao terminar a fase. */
export function levelClearBonus(session: BreakoutSession) {
  return 100 * (session.level + 1) + 50 * session.lives;
}

function currentSpeed(session: BreakoutSession) {
  return session.baseSpeed * session.speedBoost * (session.slowMs > 0 ? SLOW_FACTOR : 1);
}

function setBallSpeed(ball: Ball, speed: number) {
  const length = Math.hypot(ball.vx, ball.vy) || 1;
  ball.vx = (ball.vx / length) * speed;
  ball.vy = (ball.vy / length) * speed;
}

/** Evita bolas quase horizontais, que ficariam presas quicando entre as paredes. */
function keepVerticalEnough(ball: Ball) {
  const speed = Math.hypot(ball.vx, ball.vy);
  const minVertical = speed * 0.28;
  if (Math.abs(ball.vy) < minVertical) {
    ball.vy = ball.vy < 0 ? -minVertical : minVertical;
    const vx = Math.sqrt(Math.max(0, speed * speed - minVertical * minVertical));
    ball.vx = ball.vx < 0 ? -vx : vx;
  }
}

export function clampPaddle(session: BreakoutSession, x: number) {
  const half = session.paddleWidth / 2;
  return Math.min(FIELD_WIDTH - half, Math.max(half, x));
}

/** Lança as bolas presas na raquete. Retorna true se alguma saiu. */
export function launchBalls(session: BreakoutSession) {
  let launched = false;
  const speed = currentSpeed(session);
  for (const ball of session.balls) {
    if (!ball.stuck) {
      continue;
    }
    // Ângulo levemente inclinado para o lado em que a bola está na raquete (ou aleatório no centro).
    const offset = (ball.x - session.paddleX) / (session.paddleWidth / 2);
    const angle = (offset !== 0 ? offset * 0.5 : Math.random() < 0.5 ? -0.25 : 0.25) * MAX_BOUNCE_ANGLE;
    ball.vx = Math.sin(angle) * speed;
    ball.vy = -Math.cos(angle) * speed;
    ball.stuck = false;
    launched = true;
  }
  return launched;
}

export const BRICK_ROW_COLORS = ["#EF4444", "#F97316", "#F59E0B", "#84CC16", "#22C55E", "#14B8A6", "#3B82F6", "#8B5CF6", "#EC4899"];

function spawnParticles(session: BreakoutSession, brick: Brick) {
  const color = brick.kind === "steel" ? "#CBD5E1" : BRICK_ROW_COLORS[brick.row % BRICK_ROW_COLORS.length];
  const cx = brick.x + brick.width / 2;
  const cy = brick.y + brick.height / 2;
  for (let index = 0; index < 7; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 120;
    session.particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 450,
      color,
    });
  }
}

function hitBrick(session: BreakoutSession, brick: Brick, events: StepEvents) {
  brick.flashAt = session.time;
  if (brick.kind === "steel") {
    events.wallHit = true;
    return;
  }
  brick.hits -= 1;
  session.combo += 1;
  const multiplier = 1 + Math.min(session.combo - 1, 10) * 0.1;
  events.brickHit = true;
  if (brick.hits > 0) {
    session.score += Math.round(5 * multiplier);
    return;
  }

  events.brickBroken = true;
  session.score += Math.round(BRICK_POINTS[brick.kind] * multiplier);
  session.bricks.splice(session.bricks.indexOf(brick), 1);
  session.speedBoost = Math.min(MAX_SPEED_BOOST, session.speedBoost + 0.006);
  spawnParticles(session, brick);

  if (Math.random() < POWER_UP_CHANCE) {
    const kind = POWER_UP_KINDS[Math.floor(Math.random() * POWER_UP_KINDS.length)];
    session.powerUps.push({ x: brick.x + brick.width / 2, y: brick.y + brick.height / 2, kind });
  }
}

function applyPowerUp(session: BreakoutSession, kind: PowerUpKind) {
  switch (kind) {
    case "wide":
      session.wideMs = WIDE_MS;
      session.paddleWidth = PADDLE_WIDE_WIDTH;
      session.paddleX = clampPaddle(session, session.paddleX);
      break;
    case "slow":
      session.slowMs = SLOW_MS;
      break;
    case "life":
      session.lives = Math.min(MAX_LIVES, session.lives + 1);
      break;
    case "multi": {
      const speed = currentSpeed(session);
      const sources = session.balls.filter((ball) => !ball.stuck);
      const source = sources[0] ?? session.balls[0];
      if (!source) {
        break;
      }
      if (source.stuck) {
        launchBalls(session);
      }
      const baseAngle = Math.atan2(source.vx, -source.vy);
      for (const delta of [-0.45, 0.45]) {
        if (session.balls.length >= MAX_BALLS) {
          break;
        }
        const angle = baseAngle + delta;
        const ball: Ball = { x: source.x, y: source.y, vx: Math.sin(angle) * speed, vy: -Math.cos(angle) * speed, stuck: false };
        keepVerticalEnough(ball);
        session.balls.push(ball);
      }
      break;
    }
  }
}

/** Move uma bola um subpasso e resolve as colisões. Retorna false se ela caiu. */
function moveBall(session: BreakoutSession, ball: Ball, seconds: number, events: StepEvents) {
  const prevX = ball.x;
  const prevY = ball.y;
  ball.x += ball.vx * seconds;
  ball.y += ball.vy * seconds;

  // Paredes.
  if (ball.x - BALL_RADIUS < 0) {
    ball.x = BALL_RADIUS;
    ball.vx = Math.abs(ball.vx);
    events.wallHit = true;
  } else if (ball.x + BALL_RADIUS > FIELD_WIDTH) {
    ball.x = FIELD_WIDTH - BALL_RADIUS;
    ball.vx = -Math.abs(ball.vx);
    events.wallHit = true;
  }
  if (ball.y - BALL_RADIUS < 0) {
    ball.y = BALL_RADIUS;
    ball.vy = Math.abs(ball.vy);
    events.wallHit = true;
  }

  // Raquete: só quando a bola desce e cruza a face de cima.
  const half = session.paddleWidth / 2;
  if (
    ball.vy > 0 &&
    ball.y + BALL_RADIUS >= PADDLE_Y &&
    prevY + BALL_RADIUS <= PADDLE_Y + PADDLE_HEIGHT * 0.6 &&
    ball.x >= session.paddleX - half - BALL_RADIUS &&
    ball.x <= session.paddleX + half + BALL_RADIUS
  ) {
    const offset = Math.max(-1, Math.min(1, (ball.x - session.paddleX) / half));
    const angle = offset * MAX_BOUNCE_ANGLE;
    const speed = currentSpeed(session);
    ball.vx = Math.sin(angle) * speed;
    ball.vy = -Math.cos(angle) * speed;
    ball.y = PADDLE_Y - BALL_RADIUS;
    session.combo = 0;
    events.paddleHit = true;
  }

  // Tijolos: no máximo um rebote por subpasso.
  for (const brick of session.bricks) {
    const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
    const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));
    const dx = ball.x - closestX;
    const dy = ball.y - closestY;
    if (dx * dx + dy * dy > BALL_RADIUS * BALL_RADIUS) {
      continue;
    }

    const wasOutsideX = prevX + BALL_RADIUS <= brick.x || prevX - BALL_RADIUS >= brick.x + brick.width;
    const wasOutsideY = prevY + BALL_RADIUS <= brick.y || prevY - BALL_RADIUS >= brick.y + brick.height;
    if (wasOutsideX && !wasOutsideY) {
      ball.vx = -ball.vx;
    } else if (wasOutsideY && !wasOutsideX) {
      ball.vy = -ball.vy;
    } else {
      // Quina: rebate nos dois eixos.
      ball.vx = -ball.vx;
      ball.vy = -ball.vy;
    }
    ball.x = prevX;
    ball.y = prevY;
    hitBrick(session, brick, events);
    keepVerticalEnough(ball);
    break;
  }

  return ball.y - BALL_RADIUS <= FIELD_HEIGHT;
}

export function emptyEvents(): StepEvents {
  return {
    brickHit: false,
    brickBroken: false,
    wallHit: false,
    paddleHit: false,
    powerUp: null,
    lifeLost: false,
    levelClear: false,
    gameOver: false,
  };
}

/**
 * Avança a simulação `deltaMs` milissegundos. `keyboardDirection` é -1, 0 ou 1.
 * A sessão é alterada no lugar (o loop roda a 60 fps e só o HUD passa pelo React).
 */
export function stepSession(session: BreakoutSession, deltaMs: number, keyboardDirection: number): StepEvents {
  const events = emptyEvents();
  const dt = Math.min(deltaMs, 50);
  const seconds = dt / 1000;
  session.time += dt;

  if (keyboardDirection !== 0) {
    session.paddleX = clampPaddle(session, session.paddleX + keyboardDirection * KEYBOARD_PADDLE_SPEED * seconds);
  }

  if (session.wideMs > 0) {
    session.wideMs = Math.max(0, session.wideMs - dt);
    if (session.wideMs === 0) {
      session.paddleWidth = PADDLE_WIDTH;
      session.paddleX = clampPaddle(session, session.paddleX);
    }
  }
  if (session.slowMs > 0) {
    session.slowMs = Math.max(0, session.slowMs - dt);
    if (session.slowMs === 0) {
      for (const ball of session.balls) {
        if (!ball.stuck) {
          setBallSpeed(ball, currentSpeed(session));
        }
      }
    }
  }

  // Bolas: subpassos curtos para a bola nunca atravessar um tijolo.
  const speed = currentSpeed(session);
  const substeps = Math.max(1, Math.ceil((speed * seconds) / (BALL_RADIUS * 0.8)));
  const subSeconds = seconds / substeps;
  for (const ball of session.balls) {
    if (ball.stuck) {
      ball.x = session.paddleX;
      ball.y = PADDLE_Y - BALL_RADIUS - 1;
      continue;
    }
    setBallSpeed(ball, speed);
  }
  for (let step = 0; step < substeps; step += 1) {
    session.balls = session.balls.filter((ball) => ball.stuck || moveBall(session, ball, subSeconds, events));
  }

  // Itens caindo.
  const half = session.paddleWidth / 2;
  session.powerUps = session.powerUps.filter((powerUp) => {
    powerUp.y += POWER_UP_SPEED * seconds;
    const caught =
      powerUp.y + POWER_UP_SIZE / 2 >= PADDLE_Y &&
      powerUp.y - POWER_UP_SIZE / 2 <= PADDLE_Y + PADDLE_HEIGHT &&
      Math.abs(powerUp.x - session.paddleX) <= half + POWER_UP_SIZE / 2;
    if (caught) {
      applyPowerUp(session, powerUp.kind);
      events.powerUp = powerUp.kind;
      return false;
    }
    return powerUp.y - POWER_UP_SIZE / 2 < FIELD_HEIGHT;
  });

  // Partículas.
  session.particles = session.particles.filter((particle) => {
    particle.life -= dt;
    particle.x += particle.vx * seconds;
    particle.y += particle.vy * seconds;
    particle.vy += 420 * seconds;
    return particle.life > 0;
  });

  if (remainingBricks(session) === 0) {
    events.levelClear = true;
    session.score += levelClearBonus(session);
    return events;
  }

  if (session.balls.length === 0) {
    session.lives -= 1;
    session.combo = 0;
    session.powerUps = [];
    session.wideMs = 0;
    session.slowMs = 0;
    session.paddleWidth = PADDLE_WIDTH;
    session.paddleX = clampPaddle(session, session.paddleX);
    events.lifeLost = true;
    if (session.lives <= 0) {
      session.lives = 0;
      events.gameOver = true;
    } else {
      session.balls = [stuckBall(session.paddleX)];
    }
  }

  return events;
}

export { POWER_UP_SIZE };
