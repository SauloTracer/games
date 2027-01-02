import { HEAT_SECONDS, POP_SECONDS, SIZE, position } from "@/components/popcorn/game/engine";
import type { Direction, ItemKind, Pest, PopcornWorld } from "@/components/popcorn/game/types";

type Ctx = CanvasRenderingContext2D;

const LOOK: Record<Direction, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OUTLINE = "#3B2A1C";

/** Sorteio fixo por casa, para o desenho variar sem tremer. */
const noise = (cell: number, salt: number) => {
  const value = Math.sin(cell * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string, stroke?: string, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** Tudo abaixo é desenhado em unidades de casa: (0, 0) é o centro e a casa vai de -0,5 a 0,5. */
function drawTree(ctx: Ctx, cell: number) {
  ellipse(ctx, 0, 0.34, 0.36, 0.1, "rgba(50,40,20,0.22)");
  ctx.fillStyle = "#7A4E2D";
  ctx.fillRect(-0.07, 0.08, 0.14, 0.28);
  ctx.lineWidth = 0.045;
  ellipse(ctx, -0.17, 0, 0.25, 0.23, "#2E6B3E", "#1D4A2A");
  ellipse(ctx, 0.17, 0, 0.25, 0.23, "#2E6B3E", "#1D4A2A");
  ellipse(ctx, 0, -0.17, 0.29, 0.26, "#3F8450", "#1D4A2A");
  for (let index = 0; index < 3; index += 1) {
    ellipse(ctx, (noise(cell, index) - 0.5) * 0.5, -0.22 + noise(cell, index + 5) * 0.25, 0.045, 0.045, "#E8633A");
  }
}

function drawPond(ctx: Ctx, world: PopcornWorld, cell: number, time: number) {
  const x = cell % SIZE;
  const y = Math.floor(cell / SIZE);
  const wet = (dx: number, dy: number) =>
    x + dx >= 0 && y + dy >= 0 && x + dx < SIZE && y + dy < SIZE && world.tiles[(y + dy) * SIZE + x + dx] === "pond";
  const [up, right, down, left] = [wet(0, -1), wet(1, 0), wet(0, 1), wet(-1, 0)];
  // Margens arredondadas só onde a lagoa termina.
  const radius = (a: boolean, b: boolean) => (a || b ? 0 : 0.3);
  const corners = [radius(up, left), radius(up, right), radius(down, right), radius(down, left)];
  const shape = (inset: number, fill: string) => {
    const l = left ? 0 : inset;
    const t = up ? 0 : inset;
    ctx.beginPath();
    ctx.roundRect(-0.51 + l, -0.51 + t, 1.02 - l - (right ? 0 : inset), 1.02 - t - (down ? 0 : inset), corners);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  shape(0, "#B99A62");
  shape(0.07, "#4FA3B8");
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 0.035;
  const drift = Math.sin(time / 900 + cell) * 0.06;
  ctx.beginPath();
  ctx.moveTo(-0.2 + drift, -0.05);
  ctx.quadraticCurveTo(-0.08 + drift, -0.13, 0.04 + drift, -0.05);
  ctx.stroke();
  if (noise(cell, 9) > 0.65) ellipse(ctx, 0.16, 0.18, 0.13, 0.08, "#6DA544", "#47752A");
}

function drawHay(ctx: Ctx, cell: number) {
  ellipse(ctx, 0, 0.36, 0.42, 0.09, "rgba(50,40,20,0.2)");
  ctx.lineWidth = 0.045;
  ctx.beginPath();
  ctx.roundRect(-0.43, -0.3, 0.86, 0.66, 0.16);
  ctx.fillStyle = "#E3B04B";
  ctx.fill();
  ctx.strokeStyle = "#8D6420";
  ctx.stroke();
  ctx.strokeStyle = "#BE8A30";
  ctx.lineWidth = 0.03;
  ctx.beginPath();
  for (let index = 0; index < 6; index += 1) {
    const x = -0.34 + noise(cell, index) * 0.55;
    const y = -0.2 + index * 0.095;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.16, y + (noise(cell, index + 7) - 0.5) * 0.08);
  }
  ctx.stroke();
  ctx.strokeStyle = "#A8472F";
  ctx.lineWidth = 0.05;
  ctx.beginPath();
  ctx.moveTo(-0.2, -0.29);
  ctx.lineTo(-0.2, 0.35);
  ctx.moveTo(0.2, -0.29);
  ctx.lineTo(0.2, 0.35);
  ctx.stroke();
}

function drawBurrow(ctx: Ctx, open: boolean, time: number) {
  ctx.lineWidth = 0.045;
  if (open) {
    const pulse = 0.5 + Math.sin(time / 220) * 0.5;
    ellipse(ctx, 0, 0.05, 0.46 + pulse * 0.04, 0.42 + pulse * 0.04, `rgba(255,232,120,${0.35 + pulse * 0.35})`);
  }
  ellipse(ctx, 0, 0.06, 0.41, 0.34, "#9A6B3F", "#5B3B1F");
  ellipse(ctx, 0, 0.12, 0.27, 0.22, open ? "#24160C" : "#6E4A2A");
  if (!open) {
    ctx.strokeStyle = "#D9B37C";
    ctx.lineWidth = 0.08;
    ctx.beginPath();
    ctx.moveTo(-0.24, 0.02);
    ctx.lineTo(0.24, 0.2);
    ctx.moveTo(-0.24, 0.2);
    ctx.lineTo(0.24, 0.02);
    ctx.stroke();
  }
}

function drawPuff(ctx: Ctx, x: number, y: number, size: number) {
  ctx.lineWidth = 0.025;
  for (const [dx, dy] of [[-0.5, 0.15], [0.5, 0.15], [0, -0.45]]) {
    ellipse(ctx, x + dx * size, y + dy * size, size * 0.7, size * 0.62, "#FFF9E8", "#C9A765");
  }
  ellipse(ctx, x, y + size * 0.05, size * 0.3, size * 0.25, "#F2C14E");
}

function drawEar(ctx: Ctx, kernel: string, husk: string) {
  ctx.lineWidth = 0.04;
  ellipse(ctx, 0, -0.06, 0.14, 0.28, kernel, OUTLINE);
  ctx.strokeStyle = "rgba(120,70,10,0.45)";
  ctx.lineWidth = 0.02;
  ctx.beginPath();
  for (let row = -2; row <= 2; row += 1) {
    ctx.moveTo(-0.11, -0.06 + row * 0.085);
    ctx.lineTo(0.11, -0.06 + row * 0.085);
  }
  ctx.moveTo(0, -0.32);
  ctx.lineTo(0, 0.2);
  ctx.stroke();
  ctx.lineWidth = 0.035;
  ellipse(ctx, -0.12, 0.14, 0.08, 0.2, husk, OUTLINE, 0.45);
  ellipse(ctx, 0.12, 0.14, 0.08, 0.2, husk, OUTLINE, -0.45);
}

export function drawItem(ctx: Ctx, kind: ItemKind, time: number) {
  ellipse(ctx, 0, 0.34, 0.2, 0.06, "rgba(50,40,20,0.25)");
  ctx.save();
  ctx.translate(0, Math.sin(time / 260) * 0.03);
  ctx.lineWidth = 0.045;
  if (kind === "gold") {
    ellipse(ctx, 0, 0, 0.38, 0.38, "rgba(255,236,140,0.75)");
    drawEar(ctx, "#FFC81E", "#6DA544");
  } else if (kind === "cob") {
    ctx.rotate(0.5);
    drawEar(ctx, "#F7E3A1", "#8FBF5A");
  } else if (kind === "butter") {
    ctx.beginPath();
    ctx.roundRect(-0.27, -0.08, 0.54, 0.26, 0.05);
    ctx.fillStyle = "#FFE680";
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-0.27, -0.2, 0.3, 0.38, 0.05);
    ctx.fillStyle = "#7FB7D6";
    ctx.fill();
    ctx.stroke();
  } else if (kind === "pepper") {
    ctx.beginPath();
    ctx.moveTo(-0.14, -0.16);
    ctx.quadraticCurveTo(0.24, -0.26, 0.2, 0.02);
    ctx.quadraticCurveTo(0.14, 0.26, -0.24, 0.26);
    ctx.quadraticCurveTo(-0.02, 0.1, -0.14, -0.16);
    ctx.fillStyle = "#D93A2B";
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    ctx.strokeStyle = "#47752A";
    ctx.lineWidth = 0.07;
    ctx.beginPath();
    ctx.moveTo(0, -0.18);
    ctx.lineTo(0.04, -0.32);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, 0.24);
    ctx.bezierCurveTo(-0.42, -0.04, -0.24, -0.34, 0, -0.14);
    ctx.bezierCurveTo(0.24, -0.34, 0.42, -0.04, 0, 0.24);
    ctx.fillStyle = "#E4577A";
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
  }
  ctx.restore();
}

/** Espiga plantada: incha e treme cada vez mais até estourar. */
function drawPlantedCob(ctx: Ctx, timeLeft: number) {
  const ripe = 1 - Math.max(0, timeLeft) / POP_SECONDS;
  ellipse(ctx, 0, 0.3, 0.3, 0.1, "#7B5330");
  ctx.save();
  ctx.rotate(Math.sin(ripe * ripe * 60) * 0.12 * ripe);
  ctx.scale(1 + ripe * 0.22, 1 + ripe * 0.22);
  drawEar(ctx, ripe > 0.75 ? "#FF9D3C" : "#F7D154", "#6DA544");
  ctx.restore();
}

function drawArmadillo(ctx: Ctx, world: PopcornWorld, time: number) {
  const { player } = world;
  const [lookX, lookY] = LOOK[player.facing];
  ellipse(ctx, 0, 0.33, 0.3, 0.08, "rgba(50,40,20,0.28)");
  ctx.lineWidth = 0.045;

  if (player.rolling) {
    ctx.save();
    ctx.rotate(((time / 60) % (Math.PI * 2)) * (lookX < 0 || lookY < 0 ? -1 : 1));
    ellipse(ctx, 0, 0, 0.34, 0.34, "#C77F4F", OUTLINE);
    ctx.strokeStyle = "#8A5230";
    ctx.beginPath();
    for (const x of [-0.16, 0, 0.16]) {
      const half = Math.sqrt(0.1 - x * x);
      ctx.moveTo(x, -half);
      ctx.lineTo(x, half);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  const walking = player.progress > 0;
  const step = walking ? Math.sin(time / 55) * 0.05 : 0;
  const head = () => {
    const x = lookX * 0.3;
    const y = lookY * 0.2 + 0.03;
    ellipse(ctx, x - 0.1, y - 0.17, 0.055, 0.12, "#E8AE8A", OUTLINE, -0.3);
    ellipse(ctx, x + 0.1, y - 0.17, 0.055, 0.12, "#E8AE8A", OUTLINE, 0.3);
    ellipse(ctx, x, y, 0.17, 0.15, "#E0A078", OUTLINE);
    if (player.facing === "up") return;
    ellipse(ctx, x + lookX * 0.14, y + 0.06, 0.1, 0.07, "#F0C0A0", OUTLINE);
    ellipse(ctx, x + lookX * 0.21, y + 0.05, 0.035, 0.03, OUTLINE);
    if (lookX === 0) {
      ellipse(ctx, x - 0.07, y - 0.03, 0.025, 0.035, OUTLINE);
      ellipse(ctx, x + 0.07, y - 0.03, 0.025, 0.035, OUTLINE);
    } else {
      ellipse(ctx, x + lookX * 0.04, y - 0.04, 0.028, 0.038, OUTLINE);
    }
  };

  for (const side of [-1, 1]) ellipse(ctx, side * 0.15, 0.29 + side * step, 0.07, 0.06, "#B97A55", OUTLINE);
  if (player.facing === "up") head();
  // Rabo e carapaça com faixas.
  ctx.strokeStyle = "#B97A55";
  ctx.lineWidth = 0.07;
  if (lookX !== 0) {
    ctx.beginPath();
    ctx.moveTo(-lookX * 0.28, 0.16);
    ctx.lineTo(-lookX * 0.44, 0.24);
    ctx.stroke();
  }
  ctx.lineWidth = 0.045;
  ellipse(ctx, -lookX * 0.04, 0.03, 0.31, 0.27, "#C77F4F", OUTLINE);
  ctx.strokeStyle = "#8A5230";
  ctx.lineWidth = 0.04;
  ctx.beginPath();
  for (const offset of [-0.13, 0, 0.13]) {
    const x = offset - lookX * 0.04;
    ctx.moveTo(x, -0.19 + Math.abs(offset) * 0.3);
    ctx.quadraticCurveTo(x + (offset || lookX * 0.1) * 0.5, 0.03, x, 0.25 - Math.abs(offset) * 0.3);
  }
  ctx.stroke();
  ctx.lineWidth = 0.045;
  if (player.facing !== "up") head();
}

function drawPest(ctx: Ctx, pest: Pest, time: number) {
  const dir = pest.facing === "left" ? -1 : 1;
  const wiggle = Math.sin(time / 90 + pest.id) * 0.04;
  ctx.lineWidth = 0.04;
  ellipse(ctx, 0, 0.32, 0.27, 0.07, "rgba(50,40,20,0.25)");
  ctx.save();
  ctx.scale(dir, 1);
  const eye = (x: number, y: number) => {
    if (pest.nap !== null) {
      ctx.strokeStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(x, y, 0.04, 0, Math.PI);
      ctx.stroke();
    } else {
      ellipse(ctx, x, y, 0.055, 0.06, "#FFFFFF", OUTLINE);
      ellipse(ctx, x + 0.015, y, 0.022, 0.028, OUTLINE);
    }
  };

  if (pest.kind === "ant") {
    ctx.strokeStyle = "#5A1F1A";
    ctx.beginPath();
    for (const x of [-0.12, 0, 0.12]) {
      ctx.moveTo(x, 0.12);
      ctx.lineTo(x - 0.05 + wiggle, 0.3);
    }
    ctx.moveTo(0.24, -0.08);
    ctx.quadraticCurveTo(0.3, -0.28, 0.4, -0.26);
    ctx.stroke();
    ellipse(ctx, -0.22, 0.06, 0.19, 0.16, "#A63A2E", "#5A1F1A");
    ellipse(ctx, 0.02, 0.07, 0.1, 0.1, "#BF4A3B", "#5A1F1A");
    ellipse(ctx, 0.22, 0.02, 0.15, 0.14, "#BF4A3B", "#5A1F1A");
    eye(0.26, 0);
  } else if (pest.kind === "snail") {
    ctx.beginPath();
    ctx.roundRect(-0.36, 0.14, 0.72, 0.16, 0.08);
    ctx.fillStyle = "#B9C77A";
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    // Recolhido depois da primeira porção, só o casco aparece.
    if (pest.pause <= 0 || pest.nap !== null || pest.hunger === 2) {
      ellipse(ctx, 0.28, 0.04, 0.09, 0.14, "#B9C77A", OUTLINE);
      eye(0.3, -0.06);
    }
    ellipse(ctx, -0.06, -0.01, 0.25, 0.24, pest.hunger === 1 ? "#E59AB4" : "#8E6BBF", OUTLINE);
    ctx.beginPath();
    for (let angle = 0; angle < Math.PI * 4; angle += 0.3) {
      const r = 0.19 - angle * 0.014;
      ctx.lineTo(-0.06 + Math.cos(angle) * r, -0.01 + Math.sin(angle) * r);
    }
    ctx.stroke();
  } else {
    ctx.translate(0, pest.nap === null ? -0.08 + wiggle : 0.08);
    ctx.beginPath();
    ctx.moveTo(-0.2, 0.02);
    ctx.lineTo(-0.44, 0.1);
    ctx.lineTo(-0.38, -0.06);
    ctx.closePath();
    ctx.fillStyle = "#2D4F86";
    ctx.fill();
    ellipse(ctx, 0, 0.04, 0.26, 0.19, "#3E6CB0", "#1C2F52");
    ellipse(ctx, 0.07, 0.11, 0.15, 0.1, "#F4F1E4");
    ellipse(ctx, 0.19, -0.1, 0.15, 0.14, "#22334F", "#1C2F52");
    ctx.beginPath();
    ctx.moveTo(0.31, -0.13);
    ctx.lineTo(0.47, -0.06);
    ctx.lineTo(0.3, -0.02);
    ctx.closePath();
    ctx.fillStyle = "#F0A63A";
    ctx.fill();
    eye(0.22, -0.11);
    const flap = pest.nap === null ? Math.sin(time / 70 + pest.id) * 0.14 : 0.08;
    ellipse(ctx, -0.05, -0.02 - flap * 0.5, 0.17, 0.05 + Math.abs(flap) * 0.6, "#2D4F86", "#1C2F52", -0.3);
  }
  ctx.restore();

  if (pest.nap !== null) {
    ctx.fillStyle = "#16233F";
    ctx.font = "bold 0.28px sans-serif";
    ctx.fillText("z", 0.18, -0.24 - (1.6 - pest.nap) * 0.1);
    ctx.fillText("z", 0.32, -0.38 - (1.6 - pest.nap) * 0.1);
  }
}

export function drawWorld(ctx: Ctx, world: PopcornWorld, size: number, time: number) {
  const unit = size / SIZE;
  ctx.save();
  ctx.scale(unit, unit);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.fillStyle = "#DCC48E";
  ctx.fillRect(0, 0, SIZE, SIZE);

  const inCell = (x: number, y: number, draw: () => void) => {
    ctx.save();
    ctx.translate(x + 0.5, y + 0.5);
    draw();
    ctx.restore();
  };
  const eachCell = (draw: (cell: number) => void) => {
    for (let cell = 0; cell < world.tiles.length; cell += 1) inCell(cell % SIZE, Math.floor(cell / SIZE), () => draw(cell));
  };

  // Terra arada: sulcos ondulados que atravessam o campo, com tufos de mato.
  ctx.strokeStyle = "#CDB276";
  ctx.lineWidth = 0.05;
  ctx.beginPath();
  for (let row = 0; row < SIZE * 2; row += 1) {
    ctx.moveTo(0, row / 2 + 0.25);
    for (let x = 0; x < SIZE; x += 2) ctx.quadraticCurveTo(x + 0.5, row / 2 + 0.15, x + 1, row / 2 + 0.25), ctx.quadraticCurveTo(x + 1.5, row / 2 + 0.35, x + 2, row / 2 + 0.25);
  }
  ctx.stroke();

  eachCell((cell) => {
    const tile = world.tiles[cell];
    if (tile === "pond") drawPond(ctx, world, cell, time);
    else if (tile === "ground" && noise(cell, 3) > 0.8) {
      ctx.strokeStyle = "#93A65A";
      ctx.lineWidth = 0.04;
      ctx.beginPath();
      for (const lean of [-0.08, 0, 0.08]) {
        ctx.moveTo(0.2, 0.34);
        ctx.lineTo(0.2 + lean, 0.2);
      }
      ctx.stroke();
    }
    if (cell === world.burrow) drawBurrow(ctx, world.gold === world.goldTotal, time);
  });

  eachCell((cell) => {
    const left = world.popcorn[cell];
    if (left > 0 && world.heat[cell] <= 0) {
      ctx.globalAlpha = Math.min(1, left / 1.5);
      drawPuff(ctx, -0.1 + noise(cell, 1) * 0.1, 0.05, 0.11);
      drawPuff(ctx, 0.14, 0.18 - noise(cell, 2) * 0.2, 0.09);
      ctx.globalAlpha = 1;
    }
    if (world.tiles[cell] === "tree") drawTree(ctx, cell);
    if (world.tiles[cell] === "hay") drawHay(ctx, cell);
    const item = world.items.get(cell);
    if (item) drawItem(ctx, item, time);
  });

  for (const cob of world.cobs) inCell(cob.x, cob.y, () => drawPlantedCob(ctx, cob.time));

  // Estouro: pipocas pulando sobre uma névoa quente.
  eachCell((cell) => {
    if (world.heat[cell] <= 0) return;
    const t = 1 - world.heat[cell] / HEAT_SECONDS;
    ellipse(ctx, 0, 0, 0.5, 0.5, `rgba(255,214,110,${0.75 * (1 - t)})`);
    for (let index = 0; index < 5; index += 1) {
      const angle = noise(cell, index) * Math.PI * 2;
      const spread = 0.12 + t * 0.3;
      drawPuff(ctx, Math.cos(angle) * spread, Math.sin(angle) * spread - Math.sin(t * Math.PI) * 0.25, 0.13);
    }
  });

  for (const pest of world.pests) {
    const [x, y] = position(pest);
    inCell(x, y, () => drawPest(ctx, pest, time));
  }
  const [px, py] = position(world.player);
  const blink = world.player.safe > 0.3 && Math.floor(time / 110) % 2 === 0;
  ctx.globalAlpha = blink ? 0.45 : 1;
  inCell(px, py, () => drawArmadillo(ctx, world, time));
  ctx.restore();
}
