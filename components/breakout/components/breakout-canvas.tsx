"use client";

import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import {
  BALL_RADIUS,
  BRICK_ROW_COLORS,
  FIELD_HEIGHT,
  FIELD_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_Y,
  POWER_UP_SIZE,
} from "@/components/breakout/game/engine";
import type { Brick, BreakoutSession, PowerUpKind } from "@/components/breakout/game/types";
import { useGameFullscreen } from "@/components/game-layout";

export const POWER_UP_STYLE: Record<PowerUpKind, { color: string; glyph: string }> = {
  wide: { color: "#38BDF8", glyph: "↔" },
  multi: { color: "#F472B6", glyph: "✦" },
  slow: { color: "#FBBF24", glyph: "«" },
  life: { color: "#4ADE80", glyph: "♥" },
};

const PADDLE_COLOR = "#A78BFA";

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

function drawBrick(context: CanvasRenderingContext2D, brick: Brick, time: number) {
  const { x, y, width, height } = brick;
  if (brick.kind === "steel") {
    const gradient = context.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, "#E2E8F0");
    gradient.addColorStop(1, "#64748B");
    context.fillStyle = gradient;
    roundedRect(context, x, y, width, height, 3);
    context.fill();
    context.fillStyle = "rgba(15,23,42,0.45)";
    for (const rivetX of [x + 4, x + width - 4]) {
      context.beginPath();
      context.arc(rivetX, y + height / 2, 1.4, 0, Math.PI * 2);
      context.fill();
    }
  } else {
    const color = BRICK_ROW_COLORS[brick.row % BRICK_ROW_COLORS.length];
    context.fillStyle = color;
    roundedRect(context, x, y, width, height, 3);
    context.fill();
    // Brilho em cima e sombra embaixo dão volume ao tijolo.
    context.fillStyle = "rgba(255,255,255,0.28)";
    context.fillRect(x + 2, y + 2, width - 4, 3);
    context.fillStyle = "rgba(0,0,0,0.18)";
    context.fillRect(x + 2, y + height - 3, width - 4, 2);

    // Tijolos reforçados mostram quantos golpes faltam.
    if (brick.hits > 1) {
      context.strokeStyle = "rgba(255,255,255,0.85)";
      context.lineWidth = 1.5;
      roundedRect(context, x + 1, y + 1, width - 2, height - 2, 3);
      context.stroke();
      context.fillStyle = "rgba(15,23,42,0.55)";
      const dots = brick.hits;
      const startX = x + width / 2 - ((dots - 1) * 5) / 2;
      for (let index = 0; index < dots; index += 1) {
        context.beginPath();
        context.arc(startX + index * 5, y + height / 2 + 0.5, 1.6, 0, Math.PI * 2);
        context.fill();
      }
    }
  }

  const sinceHit = time - brick.flashAt;
  if (sinceHit >= 0 && sinceHit < 110) {
    context.fillStyle = `rgba(255,255,255,${0.7 * (1 - sinceHit / 110)})`;
    roundedRect(context, x, y, width, height, 3);
    context.fill();
  }
}

export type CanvasLabels = {
  level: string;
  launchHint: string;
};

function paint(context: CanvasRenderingContext2D, session: BreakoutSession, labels: CanvasLabels, active: boolean) {
  const background = context.createLinearGradient(0, 0, 0, FIELD_HEIGHT);
  background.addColorStop(0, "#1E1B4B");
  background.addColorStop(1, "#0F172A");
  context.fillStyle = background;
  context.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);

  // Faixa de informações acima dos tijolos.
  context.fillStyle = "rgba(255,255,255,0.75)";
  context.font = "700 13px Inter, system-ui, sans-serif";
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.fillText(labels.level, 10, 22);
  context.textAlign = "right";
  context.fillStyle = "#F87171";
  context.fillText("♥".repeat(Math.max(0, session.lives)), FIELD_WIDTH - 10, 22);

  for (const brick of session.bricks) {
    drawBrick(context, brick, session.time);
  }

  for (const particle of session.particles) {
    context.globalAlpha = Math.max(0, particle.life / 450);
    context.fillStyle = particle.color;
    context.fillRect(particle.x - 1.5, particle.y - 1.5, 3, 3);
  }
  context.globalAlpha = 1;

  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "800 11px Inter, system-ui, sans-serif";
  for (const powerUp of session.powerUps) {
    const style = POWER_UP_STYLE[powerUp.kind];
    context.fillStyle = style.color;
    roundedRect(context, powerUp.x - POWER_UP_SIZE / 2 - 3, powerUp.y - POWER_UP_SIZE / 2, POWER_UP_SIZE + 6, POWER_UP_SIZE, 6);
    context.fill();
    context.fillStyle = "#0F172A";
    context.fillText(style.glyph, powerUp.x, powerUp.y + 0.5);
  }

  // Raquete.
  const paddleLeft = session.paddleX - session.paddleWidth / 2;
  const blink = session.wideMs > 0 && session.wideMs < 2000 && Math.floor(session.wideMs / 150) % 2 === 0;
  context.fillStyle = session.wideMs > 0 && !blink ? POWER_UP_STYLE.wide.color : PADDLE_COLOR;
  roundedRect(context, paddleLeft, PADDLE_Y, session.paddleWidth, PADDLE_HEIGHT, 5);
  context.fill();
  context.fillStyle = "rgba(255,255,255,0.4)";
  context.fillRect(paddleLeft + 5, PADDLE_Y + 2, session.paddleWidth - 10, 2);

  // Bolas.
  for (const ball of session.balls) {
    context.shadowColor = session.slowMs > 0 ? POWER_UP_STYLE.slow.color : "rgba(255,255,255,0.8)";
    context.shadowBlur = 10;
    context.fillStyle = "#FFFFFF";
    context.beginPath();
    context.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    context.fill();
  }
  context.shadowBlur = 0;

  if (active && session.balls.some((ball) => ball.stuck)) {
    context.fillStyle = "rgba(255,255,255,0.85)";
    context.font = "700 14px Inter, system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText(labels.launchHint, FIELD_WIDTH / 2, PADDLE_Y - 70);
  }
}

/** Abaixo de md o site tem cabeçalho fixo (60px) e barra de navegação embaixo (76px). */
const COMPACT_QUERY = "(max-width: 767px)";
const MOBILE_HEADER = 60;
const MOBILE_BOTTOM_NAV = 76;

/** Altura máxima do tabuleiro para caber inteiro na tela. */
function availableHeight(fullscreen: boolean) {
  if (fullscreen) {
    // Em pé, deixa embaixo o começo do painel (sair e placar).
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    return window.innerHeight - (portrait ? 150 : 24);
  }
  if (window.matchMedia(COMPACT_QUERY).matches) {
    // Tira o cabeçalho, a barra de baixo e o padding/borda do cartão do tabuleiro.
    return window.innerHeight - MOBILE_HEADER - MOBILE_BOTTOM_NAV - 36;
  }
  return window.innerHeight * 0.72;
}

type BreakoutCanvasProps = {
  sessionRef: MutableRefObject<BreakoutSession>;
  labels: CanvasLabels;
  active: boolean;
  onMove: (fieldX: number) => void;
  onLaunch: () => void;
  children?: ReactNode;
};

/**
 * Desenha a partida num laço próprio de animação, lendo a sessão direto da ref:
 * a simulação roda fora do React e só o HUD passa por estado.
 * Mouse e dedo movem a raquete até o ponto tocado; um toque rápido (ou clique) lança a bola.
 */
export function BreakoutCanvas({ sessionRef, labels, active, onMove, onLaunch, children }: BreakoutCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelsRef = useRef(labels);
  const activeRef = useRef(active);
  const pressRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const [width, setWidth] = useState(300);
  const { active: fullscreen } = useGameFullscreen();
  labelsRef.current = labels;
  activeRef.current = active;

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) {
      return;
    }
    const update = () => {
      const maxByHeight = (availableHeight(fullscreen) * FIELD_WIDTH) / FIELD_HEIGHT;
      setWidth(Math.floor(Math.max(200, Math.min(element.clientWidth, maxByHeight, 540))));
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    // As barras do navegador somem ao entrar em tela cheia e só a altura muda.
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [fullscreen]);

  // No celular, centraliza o tabuleiro entre o cabeçalho e a barra de baixo ao começar,
  // para a raquete não ficar escondida atrás da navegação.
  useEffect(() => {
    const element = wrapperRef.current;
    if (!element || !window.matchMedia(COMPACT_QUERY).matches) {
      return;
    }
    const timer = window.setTimeout(() => {
      const rect = element.getBoundingClientRect();
      const visibleTop = MOBILE_HEADER;
      const visibleBottom = window.innerHeight - MOBILE_BOTTOM_NAV;
      const offset = rect.top - visibleTop - (visibleBottom - visibleTop - rect.height) / 2;
      if (Math.abs(offset) > 4) {
        window.scrollBy({ top: offset, behavior: "smooth" });
      }
    }, 50);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    const height = Math.round((width * FIELD_HEIGHT) / FIELD_WIDTH);
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const scale = (width / FIELD_WIDTH) * ratio;

    let frame = 0;
    const draw = () => {
      context.setTransform(scale, 0, 0, scale, 0, 0);
      paint(context, sessionRef.current, labelsRef.current, activeRef.current);
      frame = window.requestAnimationFrame(draw);
    };
    draw();
    return () => window.cancelAnimationFrame(frame);
  }, [sessionRef, width]);

  const toFieldX = (clientX: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) {
      return FIELD_WIDTH / 2;
    }
    return ((clientX - rect.left) / rect.width) * FIELD_WIDTH;
  };

  return (
    <div
      ref={wrapperRef}
      className="relative flex w-full select-none items-center justify-center"
      style={{ touchAction: "none" }}
      onPointerDown={(event) => {
        if (!active) {
          return;
        }
        pressRef.current = { x: event.clientX, y: event.clientY, time: performance.now() };
        // Mantém o arraste mesmo se o dedo sair do tabuleiro.
        if (event.pointerType !== "mouse") {
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }
        onMove(toFieldX(event.clientX));
      }}
      onPointerMove={(event) => {
        if (!active) {
          return;
        }
        // Mouse acompanha sempre; no toque, só enquanto o dedo está na tela.
        if (event.pointerType === "mouse" || pressRef.current) {
          onMove(toFieldX(event.clientX));
        }
      }}
      onPointerUp={(event) => {
        const press = pressRef.current;
        pressRef.current = null;
        if (!active || !press) {
          return;
        }
        const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
        if (event.pointerType === "mouse" || (moved < 14 && performance.now() - press.time < 300)) {
          onLaunch();
        }
      }}
      onPointerCancel={() => {
        pressRef.current = null;
      }}
    >
      <canvas ref={canvasRef} className="block rounded-xl" aria-hidden="true" />
      {children}
    </div>
  );
}
