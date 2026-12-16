import {
  BALL_RADIUS,
  FIELD_HEIGHT,
  FIELD_WIDTH,
  LEFT_FACE,
  PADDLE_HEIGHT,
  PADDLE_WIDTH,
  RIGHT_FACE,
} from "@/components/paddle/game/engine";
import type { PaddleSession } from "@/components/paddle/game/types";

export const paddleColors = {
  field: "#16233F",
  line: "rgba(255,255,255,0.14)",
  left: "#FF8FC0",
  right: "#FFE27A",
  ball: "#FFFFFF",
  score: "rgba(255,255,255,0.16)",
};

function roundedRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

/** Desenha o campo inteiro. `width` é a largura em pixels CSS; a altura segue a proporção do campo. */
export function drawPaddleField(context: CanvasRenderingContext2D, session: PaddleSession, width: number, time: number) {
  const scale = width / FIELD_WIDTH;
  const height = FIELD_HEIGHT * scale;

  context.fillStyle = paddleColors.field;
  context.fillRect(0, 0, width, height);

  // Rede tracejada no meio.
  context.strokeStyle = paddleColors.line;
  context.lineWidth = Math.max(1, scale * 0.8);
  context.setLineDash([scale * 3, scale * 3]);
  context.beginPath();
  context.moveTo(width / 2, scale * 2);
  context.lineTo(width / 2, height - scale * 2);
  context.stroke();
  context.setLineDash([]);

  // Placar grande e discreto no fundo.
  context.fillStyle = paddleColors.score;
  context.font = `800 ${Math.round(scale * 22)}px "Bricolage Grotesque", system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "top";
  context.fillText(String(session.score.left), width * 0.3, scale * 6);
  context.fillText(String(session.score.right), width * 0.7, scale * 6);

  const drawPaddle = (faceX: number, y: number, color: string, side: "left" | "right") => {
    const x = side === "left" ? faceX - PADDLE_WIDTH : faceX;
    context.fillStyle = color;
    roundedRect(context, x * scale, (y - PADDLE_HEIGHT / 2) * scale, PADDLE_WIDTH * scale, PADDLE_HEIGHT * scale, scale * 1.5);
    context.fill();
  };
  drawPaddle(LEFT_FACE, session.left.y, paddleColors.left, "left");
  drawPaddle(RIGHT_FACE, session.right.y, paddleColors.right, "right");

  if (session.winner) {
    return;
  }

  const { ball } = session;
  const waiting = session.serveTimer > 0;
  // Antes do saque a bola pisca no centro.
  if (waiting && Math.floor(time / 180) % 2 === 1) {
    return;
  }

  if (!waiting) {
    // Rastro curto na direção contrária ao movimento.
    const speed = Math.hypot(ball.vx, ball.vy) || 1;
    for (let index = 3; index >= 1; index -= 1) {
      const back = index * 1.6;
      context.fillStyle = `rgba(255,255,255,${0.08 * (4 - index)})`;
      context.beginPath();
      context.arc((ball.x - (ball.vx / speed) * back) * scale, (ball.y - (ball.vy / speed) * back) * scale, BALL_RADIUS * scale * (1 - index * 0.15), 0, Math.PI * 2);
      context.fill();
    }
  }

  context.fillStyle = paddleColors.ball;
  context.beginPath();
  context.arc(ball.x * scale, ball.y * scale, BALL_RADIUS * scale, 0, Math.PI * 2);
  context.fill();
}
