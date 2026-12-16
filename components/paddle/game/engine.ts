import type {
  PaddleDifficulty,
  PaddleEvent,
  PaddleInput,
  PaddleMode,
  PaddleSession,
  PaddleSide,
  PaddleTarget,
  PaddleState,
} from "@/components/paddle/game/types";

/** Campo em unidades abstratas (proporção 16:10); o canvas só escala. */
export const FIELD_WIDTH = 160;
export const FIELD_HEIGHT = 100;
export const PADDLE_HEIGHT = 20;
export const PADDLE_WIDTH = 3;
export const PADDLE_MARGIN = 6;
export const BALL_RADIUS = 1.6;

const PLAYER_SPEED = 120;
const TOUCH_SPEED = 260;
const SERVE_DELAY = 0.9;
const BASE_BALL_SPEED = 72;
const MAX_BALL_SPEED = 175;
const SPEED_UP = 1.055;
const MAX_BOUNCE_ANGLE = (58 * Math.PI) / 180;
const SUBSTEP = 1 / 240;

/** Velocidade máxima da raquete do computador, erro de mira e até onde ele "lê" a bola. */
const CPU_PROFILE: Record<PaddleDifficulty, { speed: number; error: number; reactFrom: number }> = {
  easy: { speed: 50, error: 9, reactFrom: 0.5 },
  normal: { speed: 72, error: 6, reactFrom: 0.3 },
  hard: { speed: 92, error: 5, reactFrom: 0.1 },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const LEFT_FACE = PADDLE_MARGIN + PADDLE_WIDTH;
export const RIGHT_FACE = FIELD_WIDTH - PADDLE_MARGIN - PADDLE_WIDTH;

function centeredBall(serveTo: PaddleSide) {
  return { x: FIELD_WIDTH / 2, y: FIELD_HEIGHT / 2, vx: serveTo === "left" ? -1 : 1, vy: 0 };
}

/** O erro de mira cresce com a velocidade da bola: bolas rápidas são mais difíceis de ler. */
function randomCpuError(difficulty: PaddleDifficulty, random: () => number, ballSpeed = BASE_BALL_SPEED) {
  return (random() * 2 - 1) * CPU_PROFILE[difficulty].error * (ballSpeed / BASE_BALL_SPEED);
}

export function createSession(
  mode: PaddleMode,
  difficulty: PaddleDifficulty,
  targetScore: PaddleTarget,
  random: () => number = Math.random,
): PaddleSession {
  const serveTo: PaddleSide = random() < 0.5 ? "left" : "right";
  return {
    mode,
    difficulty,
    targetScore,
    left: { y: FIELD_HEIGHT / 2, vy: 0 },
    right: { y: FIELD_HEIGHT / 2, vy: 0 },
    ball: centeredBall(serveTo),
    score: { left: 0, right: 0 },
    rally: 0,
    longestRally: 0,
    serveTimer: SERVE_DELAY,
    serveTo,
    winner: null,
    cpuError: randomCpuError(difficulty, random),
  };
}

function launchBall(session: PaddleSession, random: () => number) {
  const angle = (random() * 2 - 1) * ((24 * Math.PI) / 180);
  const direction = session.serveTo === "left" ? -1 : 1;
  session.ball = {
    x: FIELD_WIDTH / 2,
    y: FIELD_HEIGHT / 2 + (random() * 2 - 1) * 18,
    vx: Math.cos(angle) * BASE_BALL_SPEED * direction,
    vy: Math.sin(angle) * BASE_BALL_SPEED,
  };
}

/** Onde a bola vai cruzar a linha x, considerando as tabelas nas paredes de cima e de baixo. */
export function predictBallY(ball: { x: number; y: number; vx: number; vy: number }, targetX: number) {
  if (ball.vx === 0) {
    return ball.y;
  }
  const time = (targetX - ball.x) / ball.vx;
  if (time < 0) {
    return ball.y;
  }
  const top = BALL_RADIUS;
  const span = FIELD_HEIGHT - BALL_RADIUS * 2;
  // "Desdobra" as tabelas: anda em linha reta e depois reflete dentro do intervalo.
  let y = ball.y + ball.vy * time - top;
  const period = span * 2;
  y = ((y % period) + period) % period;
  if (y > span) {
    y = period - y;
  }
  return y + top;
}

function movePaddle(paddle: PaddleState, desired: number, maxSpeed: number, dt: number) {
  const limit = PADDLE_HEIGHT / 2;
  const target = clamp(desired, limit, FIELD_HEIGHT - limit);
  const delta = clamp(target - paddle.y, -maxSpeed * dt, maxSpeed * dt);
  paddle.y += delta;
  paddle.vy = dt > 0 ? delta / dt : 0;
}

function driveHuman(paddle: PaddleState, input: PaddleInput[PaddleSide], dt: number) {
  if (input.target !== null) {
    movePaddle(paddle, input.target, TOUCH_SPEED, dt);
    return;
  }
  movePaddle(paddle, paddle.y + input.direction * PLAYER_SPEED * dt, PLAYER_SPEED, dt);
}

function driveCpu(session: PaddleSession, dt: number) {
  const profile = CPU_PROFILE[session.difficulty];
  const { ball } = session;
  const paddle = session.right;
  const comingToMe = ball.vx > 0 && session.serveTimer <= 0;
  const progress = ball.x / FIELD_WIDTH;
  let desired = FIELD_HEIGHT / 2;
  if (comingToMe && progress >= profile.reactFrom) {
    desired = predictBallY(ball, RIGHT_FACE - BALL_RADIUS) + session.cpuError;
  } else if (comingToMe) {
    // Ainda longe: só acompanha a bola sem pressa.
    desired = FIELD_HEIGHT / 2 + (ball.y - FIELD_HEIGHT / 2) * 0.4;
  }
  movePaddle(paddle, desired, profile.speed, dt);
}

function bounceOff(session: PaddleSession, paddle: PaddleState, side: PaddleSide, random: () => number) {
  const { ball } = session;
  const reach = PADDLE_HEIGHT / 2 + BALL_RADIUS;
  const offset = clamp((ball.y - paddle.y) / reach, -1, 1);
  const angle = offset * MAX_BOUNCE_ANGLE;
  const speed = Math.min(MAX_BALL_SPEED, Math.hypot(ball.vx, ball.vy) * SPEED_UP);
  const direction = side === "left" ? 1 : -1;
  ball.vx = Math.cos(angle) * speed * direction;
  // Raquete em movimento dá um pouco de efeito na bola.
  ball.vy = Math.sin(angle) * speed + paddle.vy * 0.12;
  ball.x = side === "left" ? LEFT_FACE + BALL_RADIUS : RIGHT_FACE - BALL_RADIUS;
  session.rally += 1;
  session.longestRally = Math.max(session.longestRally, session.rally);
  session.cpuError = randomCpuError(session.difficulty, random, speed);
}

function scorePoint(session: PaddleSession, scorer: PaddleSide, events: PaddleEvent[]) {
  session.score[scorer] += 1;
  session.rally = 0;
  events.push(scorer === "left" ? "point-left" : "point-right");
  if (session.score[scorer] >= session.targetScore) {
    session.winner = scorer;
    events.push("win");
    return;
  }
  // Quem sofreu o ponto recebe o próximo saque.
  session.serveTo = scorer === "left" ? "right" : "left";
  session.serveTimer = SERVE_DELAY;
  session.ball = centeredBall(session.serveTo);
}

function substep(session: PaddleSession, input: PaddleInput, dt: number, random: () => number, events: PaddleEvent[]) {
  driveHuman(session.left, input.left, dt);
  if (session.mode === "cpu") {
    driveCpu(session, dt);
  } else {
    driveHuman(session.right, input.right, dt);
  }

  if (session.serveTimer > 0) {
    session.serveTimer -= dt;
    if (session.serveTimer <= 0) {
      launchBall(session, random);
    }
    return;
  }

  const { ball } = session;
  const previousX = ball.x;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  if (ball.y - BALL_RADIUS < 0 && ball.vy < 0) {
    ball.y = BALL_RADIUS;
    ball.vy = -ball.vy;
    events.push("wall");
  } else if (ball.y + BALL_RADIUS > FIELD_HEIGHT && ball.vy > 0) {
    ball.y = FIELD_HEIGHT - BALL_RADIUS;
    ball.vy = -ball.vy;
    events.push("wall");
  }

  const reach = PADDLE_HEIGHT / 2 + BALL_RADIUS;
  if (
    ball.vx < 0 &&
    previousX - BALL_RADIUS >= LEFT_FACE - PADDLE_WIDTH &&
    ball.x - BALL_RADIUS <= LEFT_FACE &&
    Math.abs(ball.y - session.left.y) <= reach
  ) {
    bounceOff(session, session.left, "left", random);
    events.push("paddle");
  } else if (
    ball.vx > 0 &&
    previousX + BALL_RADIUS <= RIGHT_FACE + PADDLE_WIDTH &&
    ball.x + BALL_RADIUS >= RIGHT_FACE &&
    Math.abs(ball.y - session.right.y) <= reach
  ) {
    bounceOff(session, session.right, "right", random);
    events.push("paddle");
  }

  if (ball.x + BALL_RADIUS < 0) {
    scorePoint(session, "right", events);
  } else if (ball.x - BALL_RADIUS > FIELD_WIDTH) {
    scorePoint(session, "left", events);
  }
}

/**
 * Avança a partida em `dt` segundos (em passos pequenos para a bola não atravessar a raquete).
 * Altera `session` no lugar e devolve os eventos para som e placar.
 */
export function stepSession(session: PaddleSession, input: PaddleInput, dt: number, random: () => number = Math.random) {
  const events: PaddleEvent[] = [];
  let remaining = Math.min(dt, 0.1);
  while (remaining > 1e-9 && !session.winner) {
    const step = Math.min(SUBSTEP, remaining);
    substep(session, input, step, random, events);
    remaining -= step;
  }
  return events;
}
