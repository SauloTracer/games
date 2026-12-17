import { SHIP_RADIUS, WORLD_HEIGHT, WORLD_WIDTH } from "@/components/meteoros/game/engine";
import type { MeteorosWorld, Rock, Ship } from "@/components/meteoros/game/types";

const SPACE = "#0B1024";
const ROCK_FILL = "#1E2747";
const ROCK_STROKE = "#CBD2E4";
const SHIP_FILL = "#9D8CF5";
const BULLET = "#FFD166";

/** Estrelas fixas (sempre as mesmas, para o fundo não "piscar" entre partidas). */
const STARS = (() => {
  let seed = 7;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 90 }, () => ({
    x: next() * WORLD_WIDTH,
    y: next() * WORLD_HEIGHT,
    r: next() < 0.15 ? 1.6 : 0.9,
    alpha: 0.25 + next() * 0.55,
  }));
})();

/** Desenha nas 9 posições "emendadas" que tocam a tela, para nada sumir de repente na borda. */
function eachWrappedPosition(x: number, y: number, radius: number, draw: (x: number, y: number) => void) {
  const xs = [x];
  const ys = [y];
  if (x < radius) xs.push(x + WORLD_WIDTH);
  if (x > WORLD_WIDTH - radius) xs.push(x - WORLD_WIDTH);
  if (y < radius) ys.push(y + WORLD_HEIGHT);
  if (y > WORLD_HEIGHT - radius) ys.push(y - WORLD_HEIGHT);
  for (const px of xs) {
    for (const py of ys) {
      draw(px, py);
    }
  }
}

function drawRock(context: CanvasRenderingContext2D, rock: Rock, x: number, y: number) {
  const step = (Math.PI * 2) / rock.shape.length;
  context.beginPath();
  rock.shape.forEach((scale, index) => {
    const angle = rock.angle + index * step;
    const px = x + Math.cos(angle) * rock.radius * scale;
    const py = y + Math.sin(angle) * rock.radius * scale;
    if (index === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  });
  context.closePath();
  context.fillStyle = ROCK_FILL;
  context.fill();
  context.lineWidth = 2.5;
  context.strokeStyle = ROCK_STROKE;
  context.stroke();
}

function drawShip(context: CanvasRenderingContext2D, ship: Ship, x: number, y: number, time: number) {
  context.save();
  context.translate(x, y);
  context.rotate(ship.angle);

  if (ship.thrusting) {
    const flicker = 0.75 + Math.sin(time / 30) * 0.25;
    context.beginPath();
    context.moveTo(-SHIP_RADIUS * 0.7, -SHIP_RADIUS * 0.4);
    context.lineTo(-SHIP_RADIUS * (1.3 + flicker * 0.7), 0);
    context.lineTo(-SHIP_RADIUS * 0.7, SHIP_RADIUS * 0.4);
    context.closePath();
    context.fillStyle = "#FF9F43";
    context.fill();
  }

  context.beginPath();
  context.moveTo(SHIP_RADIUS * 1.25, 0);
  context.lineTo(-SHIP_RADIUS * 0.9, -SHIP_RADIUS * 0.85);
  context.lineTo(-SHIP_RADIUS * 0.5, 0);
  context.lineTo(-SHIP_RADIUS * 0.9, SHIP_RADIUS * 0.85);
  context.closePath();
  context.fillStyle = SHIP_FILL;
  context.fill();
  context.lineWidth = 2;
  context.strokeStyle = "#FFFFFF";
  context.lineJoin = "round";
  context.stroke();
  context.restore();
}

/**
 * Desenha o mundo num canvas de `width` x `height` pixels CSS (a escala do devicePixelRatio
 * já deve estar aplicada no contexto). `time` é o relógio do requestAnimationFrame.
 */
export function drawWorld(context: CanvasRenderingContext2D, world: MeteorosWorld | null, width: number, height: number, time: number) {
  context.save();
  context.fillStyle = SPACE;
  context.fillRect(0, 0, width, height);
  context.scale(width / WORLD_WIDTH, height / WORLD_HEIGHT);

  for (const star of STARS) {
    context.globalAlpha = star.alpha;
    context.fillStyle = "#FFFFFF";
    context.fillRect(star.x, star.y, star.r, star.r);
  }
  context.globalAlpha = 1;

  if (!world) {
    context.restore();
    return;
  }

  for (const rock of world.rocks) {
    eachWrappedPosition(rock.x, rock.y, rock.radius * 1.15, (x, y) => drawRock(context, rock, x, y));
  }

  context.fillStyle = BULLET;
  for (const bullet of world.bullets) {
    context.beginPath();
    context.arc(bullet.x, bullet.y, 2.6, 0, Math.PI * 2);
    context.fill();
  }

  for (const particle of world.particles) {
    context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    context.fillStyle = particle.color;
    context.fillRect(particle.x - 1.5, particle.y - 1.5, 3, 3);
  }
  context.globalAlpha = 1;

  const ship = world.ship;
  // Pisca enquanto está invencível.
  const visible = ship.alive && (ship.invulnerable <= 0 || Math.floor(time / 110) % 2 === 0);
  if (visible) {
    eachWrappedPosition(ship.x, ship.y, SHIP_RADIUS * 1.6, (x, y) => drawShip(context, ship, x, y, time));
  }

  context.restore();
}
