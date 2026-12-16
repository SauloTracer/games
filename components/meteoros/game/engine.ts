import type {
  Bullet,
  MeteorosEvents,
  MeteorosInput,
  MeteorosSettings,
  MeteorosWorld,
  Particle,
  Rock,
  RockSize,
  Ship,
} from "@/components/meteoros/game/types";

/**
 * Simulação do Meteoros em um mundo lógico fixo (WORLD_WIDTH x WORLD_HEIGHT); o canvas só
 * escala. Tudo que sai de uma borda volta pela borda oposta.
 *
 * `stepWorld` altera o mundo no lugar (são dezenas de objetos a 60 passos por segundo) e
 * devolve os eventos do passo.
 */
export const WORLD_WIDTH = 800;
export const WORLD_HEIGHT = 600;
export const STEP_SECONDS = 1 / 60;

export const SHIP_RADIUS = 13;
const ROTATION_SPEED = 4.4;
const THRUST = 330;
/** Fração da velocidade que sobra depois de 1 segundo sem empuxo. */
const DRAG_PER_SECOND = 0.45;
const MAX_SPEED = 380;

const BULLET_SPEED = 560;
const BULLET_LIFE = 0.85;
const MAX_BULLETS = 6;
const FIRE_COOLDOWN = 0.17;

const RESPAWN_DELAY = 1.6;
const RESPAWN_CLEARANCE = 110;
const INVULNERABLE_SECONDS = 2.6;
const WAVE_DELAY = 1.6;
const START_LIVES = 3;
export const EXTRA_LIFE_EVERY = 10000;
const MAX_LIVES = 6;

export const ROCK_RADIUS: Record<RockSize, number> = { large: 46, medium: 26, small: 14 };
export const ROCK_POINTS: Record<RockSize, number> = { large: 20, medium: 50, small: 100 };
const ROCK_SPEED: Record<RockSize, [number, number]> = {
  large: [35, 70],
  medium: [60, 110],
  small: [90, 160],
};
const NEXT_SIZE: Record<RockSize, RockSize | null> = { large: "medium", medium: "small", small: null };

type Rng = () => number;

function between(rng: Rng, min: number, max: number) {
  return min + rng() * (max - min);
}

function wrap(value: number, size: number) {
  if (value < 0) return value + size;
  if (value >= size) return value - size;
  return value;
}

/** Menor distância ao quadrado considerando que as bordas se emendam. */
export function wrappedDistanceSq(ax: number, ay: number, bx: number, by: number) {
  let dx = Math.abs(ax - bx);
  let dy = Math.abs(ay - by);
  if (dx > WORLD_WIDTH / 2) dx = WORLD_WIDTH - dx;
  if (dy > WORLD_HEIGHT / 2) dy = WORLD_HEIGHT - dy;
  return dx * dx + dy * dy;
}

function waveSpeedFactor(wave: number) {
  return 1 + Math.min(0.6, (wave - 1) * 0.07);
}

export function rockCountForWave(wave: number) {
  return Math.min(3 + wave, 11);
}

function createShip(): Ship {
  return {
    x: WORLD_WIDTH / 2,
    y: WORLD_HEIGHT / 2,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    alive: true,
    thrusting: false,
    invulnerable: INVULNERABLE_SECONDS,
    respawnTimer: 0,
  };
}

function createRock(world: MeteorosWorld, size: RockSize, x: number, y: number, rng: Rng, baseVx = 0, baseVy = 0): Rock {
  const [minSpeed, maxSpeed] = ROCK_SPEED[size];
  const speed = between(rng, minSpeed, maxSpeed) * waveSpeedFactor(world.wave);
  const direction = rng() * Math.PI * 2;
  const vertices = size === "small" ? 8 : size === "medium" ? 10 : 12;
  const shape = Array.from({ length: vertices }, () => between(rng, 0.72, 1.12));
  world.nextId += 1;
  return {
    id: world.nextId,
    x,
    y,
    vx: Math.cos(direction) * speed + baseVx * 0.35,
    vy: Math.sin(direction) * speed + baseVy * 0.35,
    size,
    radius: ROCK_RADIUS[size],
    angle: rng() * Math.PI * 2,
    spin: between(rng, -1.2, 1.2),
    shape,
  };
}

/** Rochas grandes nascendo longe da nave (perto das bordas). */
function spawnWave(world: MeteorosWorld, rng: Rng) {
  const count = rockCountForWave(world.wave);
  const minDistanceSq = 200 * 200;
  for (let index = 0; index < count; index += 1) {
    let x = 0;
    let y = 0;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      // Sorteia um ponto numa faixa perto das bordas.
      if (rng() < 0.5) {
        x = rng() * WORLD_WIDTH;
        y = rng() < 0.5 ? between(rng, 0, 90) : between(rng, WORLD_HEIGHT - 90, WORLD_HEIGHT);
      } else {
        x = rng() < 0.5 ? between(rng, 0, 90) : between(rng, WORLD_WIDTH - 90, WORLD_WIDTH);
        y = rng() * WORLD_HEIGHT;
      }
      if (wrappedDistanceSq(x, y, world.ship.x, world.ship.y) > minDistanceSq) {
        break;
      }
    }
    world.rocks.push(createRock(world, "large", x, y, rng));
  }
}

export function createWorld(rng: Rng = Math.random): MeteorosWorld {
  const world: MeteorosWorld = {
    ship: createShip(),
    rocks: [],
    bullets: [],
    particles: [],
    score: 0,
    lives: START_LIVES,
    wave: 1,
    waveTimer: 0,
    fireCooldown: 0,
    fireHeld: false,
    nextLifeAt: EXTRA_LIFE_EVERY,
    nextId: 0,
    gameOver: false,
  };
  spawnWave(world, rng);
  return world;
}

function emptyEvents(): MeteorosEvents {
  return { shots: 0, explosions: [], shipDestroyed: false, extraLife: false, waveStarted: false, gameOver: false };
}

function burst(world: MeteorosWorld, x: number, y: number, count: number, speed: number, colors: string[], rng: Rng) {
  for (let index = 0; index < count; index += 1) {
    const direction = rng() * Math.PI * 2;
    const velocity = between(rng, speed * 0.25, speed);
    const life = between(rng, 0.35, 0.9);
    world.particles.push({
      x,
      y,
      vx: Math.cos(direction) * velocity,
      vy: Math.sin(direction) * velocity,
      life,
      maxLife: life,
      color: colors[Math.floor(rng() * colors.length)],
    });
  }
}

const ROCK_DEBRIS = ["#CBD2E4", "#9AA4BF", "#E9E4FF"];
const SHIP_DEBRIS = ["#B9ACFF", "#FFFFFF", "#FFD166"];

function destroyRock(world: MeteorosWorld, rock: Rock, events: MeteorosEvents, rng: Rng) {
  events.explosions.push(rock.size);
  world.score += ROCK_POINTS[rock.size];
  burst(world, rock.x, rock.y, rock.size === "large" ? 16 : rock.size === "medium" ? 11 : 7, 140, ROCK_DEBRIS, rng);
  const next = NEXT_SIZE[rock.size];
  if (next) {
    world.rocks.push(createRock(world, next, rock.x, rock.y, rng, rock.vx, rock.vy));
    world.rocks.push(createRock(world, next, rock.x, rock.y, rng, rock.vx, rock.vy));
  }
}

function destroyShip(world: MeteorosWorld, events: MeteorosEvents, rng: Rng) {
  const ship = world.ship;
  events.shipDestroyed = true;
  burst(world, ship.x, ship.y, 26, 180, SHIP_DEBRIS, rng);
  ship.alive = false;
  ship.thrusting = false;
  world.lives -= 1;
  if (world.lives <= 0) {
    world.gameOver = true;
    events.gameOver = true;
    return;
  }
  ship.respawnTimer = RESPAWN_DELAY;
}

function tryRespawn(world: MeteorosWorld) {
  const centerX = WORLD_WIDTH / 2;
  const centerY = WORLD_HEIGHT / 2;
  const blocked = world.rocks.some(
    (rock) => wrappedDistanceSq(rock.x, rock.y, centerX, centerY) < (RESPAWN_CLEARANCE + rock.radius) ** 2,
  );
  if (!blocked) {
    world.ship = createShip();
  }
}

function moveShip(ship: Ship, input: MeteorosInput, dt: number) {
  const turn = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  ship.angle += turn * ROTATION_SPEED * dt;
  ship.thrusting = input.thrust;
  if (input.thrust) {
    ship.vx += Math.cos(ship.angle) * THRUST * dt;
    ship.vy += Math.sin(ship.angle) * THRUST * dt;
  }
  const drag = Math.pow(DRAG_PER_SECOND, dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }
  ship.x = wrap(ship.x + ship.vx * dt, WORLD_WIDTH);
  ship.y = wrap(ship.y + ship.vy * dt, WORLD_HEIGHT);
  ship.invulnerable = Math.max(0, ship.invulnerable - dt);
}

function fire(world: MeteorosWorld, events: MeteorosEvents) {
  const ship = world.ship;
  const noseX = ship.x + Math.cos(ship.angle) * SHIP_RADIUS;
  const noseY = ship.y + Math.sin(ship.angle) * SHIP_RADIUS;
  const bullet: Bullet = {
    x: noseX,
    y: noseY,
    vx: Math.cos(ship.angle) * BULLET_SPEED + ship.vx * 0.5,
    vy: Math.sin(ship.angle) * BULLET_SPEED + ship.vy * 0.5,
    life: BULLET_LIFE,
  };
  world.bullets.push(bullet);
  world.fireCooldown = FIRE_COOLDOWN;
  events.shots += 1;
}

/** Avança a simulação `dt` segundos (use STEP_SECONDS). */
export function stepWorld(
  world: MeteorosWorld,
  input: MeteorosInput,
  settings: Pick<MeteorosSettings, "autoFire">,
  dt: number = STEP_SECONDS,
  rng: Rng = Math.random,
): MeteorosEvents {
  const events = emptyEvents();
  if (world.gameOver) {
    return events;
  }

  const ship = world.ship;

  // Nave e disparo.
  world.fireCooldown = Math.max(0, world.fireCooldown - dt);
  const firePressed = input.fire && !world.fireHeld;
  world.fireHeld = input.fire;
  if (ship.alive) {
    moveShip(ship, input, dt);
    const wantsToFire = settings.autoFire ? input.fire : firePressed;
    if (wantsToFire && world.fireCooldown <= 0 && world.bullets.length < MAX_BULLETS) {
      fire(world, events);
    }
  } else if (ship.respawnTimer > 0) {
    ship.respawnTimer -= dt;
  } else {
    tryRespawn(world);
  }

  // Tiros.
  for (const bullet of world.bullets) {
    bullet.x = wrap(bullet.x + bullet.vx * dt, WORLD_WIDTH);
    bullet.y = wrap(bullet.y + bullet.vy * dt, WORLD_HEIGHT);
    bullet.life -= dt;
  }
  world.bullets = world.bullets.filter((bullet) => bullet.life > 0);

  // Rochas.
  for (const rock of world.rocks) {
    rock.x = wrap(rock.x + rock.vx * dt, WORLD_WIDTH);
    rock.y = wrap(rock.y + rock.vy * dt, WORLD_HEIGHT);
    rock.angle += rock.spin * dt;
  }

  // Tiro x rocha: cada tiro acerta no máximo uma rocha.
  const hitRocks = new Set<number>();
  world.bullets = world.bullets.filter((bullet) => {
    const target = world.rocks.find(
      (rock) => !hitRocks.has(rock.id) && wrappedDistanceSq(bullet.x, bullet.y, rock.x, rock.y) < rock.radius * rock.radius,
    );
    if (!target) {
      return true;
    }
    hitRocks.add(target.id);
    return false;
  });
  if (hitRocks.size) {
    const destroyed = world.rocks.filter((rock) => hitRocks.has(rock.id));
    world.rocks = world.rocks.filter((rock) => !hitRocks.has(rock.id));
    destroyed.forEach((rock) => destroyRock(world, rock, events, rng));
  }

  // Nave x rocha.
  if (ship.alive && ship.invulnerable <= 0) {
    const crash = world.rocks.find(
      (rock) => wrappedDistanceSq(ship.x, ship.y, rock.x, rock.y) < (rock.radius + SHIP_RADIUS * 0.75) ** 2,
    );
    if (crash) {
      world.rocks = world.rocks.filter((rock) => rock !== crash);
      destroyRock(world, crash, events, rng);
      destroyShip(world, events, rng);
    }
  }

  // Vida extra.
  while (world.score >= world.nextLifeAt) {
    world.nextLifeAt += EXTRA_LIFE_EVERY;
    if (!world.gameOver && world.lives < MAX_LIVES) {
      world.lives += 1;
      events.extraLife = true;
    }
  }

  // Partículas.
  for (const particle of world.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.98;
    particle.vy *= 0.98;
    particle.life -= dt;
  }
  world.particles = world.particles.filter((particle: Particle) => particle.life > 0);

  // Próxima onda.
  if (!world.gameOver && world.rocks.length === 0) {
    if (world.waveTimer <= 0) {
      world.waveTimer = WAVE_DELAY;
    } else {
      world.waveTimer -= dt;
      if (world.waveTimer <= 0) {
        world.waveTimer = 0;
        world.wave += 1;
        spawnWave(world, rng);
        events.waveStarted = true;
      }
    }
  }

  return events;
}
