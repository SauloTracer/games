"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { getGhostPiece, TETRIS_COLUMNS, TETRIS_ROWS } from "@/components/tetris/game/engine";
import { TETROMINO_COLORS, TETROMINO_SYMBOLS, TILE_INK } from "@/components/tetris/game/tetrominos";
import type { GameInstance, PlayerBoardState, TetrominoType, ThemeMode } from "@/components/tetris/game/types";

function drawCell(context: CanvasRenderingContext2D, x: number, y: number, size: number, type: TetrominoType, alpha = 1) {
  context.save();
  context.globalAlpha = alpha;
  context.translate(x + 1, y + 1);
  context.scale((size - 2) / 10, (size - 2) / 10);
  context.fillStyle = TETROMINO_COLORS[type];
  context.beginPath();
  context.roundRect(0, 0, 10, 10, 3);
  context.fill();
  context.fillStyle = TILE_INK;
  context.fill(new Path2D(TETROMINO_SYMBOLS[type]));
  context.restore();
}

/** Onde a peça vai cair: só um anel da cor dela em cada casa. */
function drawLanding(context: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  context.save();
  context.globalAlpha = 0.85;
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x + size / 2, y + size / 2, size * 0.2, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function paintBoard(context: CanvasRenderingContext2D, board: PlayerBoardState, cellSize: number, theme: ThemeMode, showGhostPiece: boolean, gameOverLabel: string) {
  const dark = theme === "arcade-dark";
  const columnFills = dark ? ["#22315A", "#1C294C"] : ["#FBF6EA", "#F3EBD8"];
  // No tema claro, as cores das peças são suaves demais para o contorno de onde a peça cai.
  const landingColor = (type: TetrominoType) => (dark ? TETROMINO_COLORS[type] : TILE_INK);

  context.clearRect(0, 0, cellSize * TETRIS_COLUMNS, cellSize * TETRIS_ROWS);
  for (let column = 0; column < TETRIS_COLUMNS; column += 1) {
    context.fillStyle = columnFills[column % 2];
    context.fillRect(column * cellSize, 0, cellSize, cellSize * TETRIS_ROWS);
  }

  for (let row = 0; row < TETRIS_ROWS; row += 1) {
    const flashing = board.clearingRows.includes(row) ? 0.35 + 0.65 * Math.abs(Math.sin(board.clearAnimationMs / 22)) : 1;
    for (let column = 0; column < TETRIS_COLUMNS; column += 1) {
      const value = board.grid[row][column];
      if (value) {
        drawCell(context, column * cellSize, row * cellSize, cellSize, value, flashing);
      }
    }
  }

  if (showGhostPiece && !board.clearingRows.length && !board.gameOver) {
    const ghost = getGhostPiece(board);
    ghost.matrix.forEach((line, row) => {
      line.forEach((cell, column) => {
        if (!cell) {
          return;
        }
        const x = (ghost.x + column) * cellSize;
        const y = (ghost.y + row) * cellSize;
        if (ghost.y + row >= 0) {
          drawLanding(context, x, y, cellSize, landingColor(ghost.type));
        }
      });
    });
  }

  board.activePiece.matrix.forEach((line, row) => {
    line.forEach((cell, column) => {
      if (!cell) {
        return;
      }
      const x = (board.activePiece.x + column) * cellSize;
      const y = (board.activePiece.y + row) * cellSize;
      if (board.activePiece.y + row >= 0) {
        drawCell(context, x, y, cellSize, board.activePiece.type);
      }
    });
  });

  if (board.gameOver) {
    context.fillStyle = "rgba(22,35,63,0.78)";
    context.fillRect(0, 0, cellSize * TETRIS_COLUMNS, cellSize * TETRIS_ROWS);
    context.fillStyle = "rgba(255,255,255,0.92)";
    context.font = "700 28px 'Trebuchet MS', sans-serif";
    context.textAlign = "center";
    context.fillText(gameOverLabel, (cellSize * TETRIS_COLUMNS) / 2, (cellSize * TETRIS_ROWS) / 2);
  }
}

export function TetrisCanvas({
  instance,
  settings,
}: {
  instance: GameInstance;
  settings: { theme: ThemeMode; showGhostPiece: boolean };
}) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [boardWidth, setBoardWidth] = useState(340);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) {
      return;
    }

    const updateBoardWidth = () => {
      const isMobile = window.innerWidth < 768;
      const containerWidth = frame.clientWidth;
      // Desconta cabeçalho, painel do jogo e a barra inferior do celular.
      const mobileMaxHeight = Math.max(320, window.innerHeight - 330);
      const nextWidth = isMobile
        ? Math.max(180, Math.min(containerWidth, mobileMaxHeight / 2, 340))
        : Math.max(200, Math.min(containerWidth, (window.innerHeight - 140) / 2, 340));
      setBoardWidth(Math.floor(nextWidth));
    };

    updateBoardWidth();
    const observer = new ResizeObserver(() => updateBoardWidth());
    observer.observe(frame);
    window.addEventListener("resize", updateBoardWidth);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateBoardWidth);
    };
  }, []);

  // Ao começar a partida, rola a página até o tabuleiro se ele não couber inteiro na tela
  // (descontando o cabeçalho fixo e, no celular, a barra inferior).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const rect = frameRef.current?.getBoundingClientRect();
      const visibleBottom = window.innerHeight - (window.innerWidth < 768 ? 80 : 0);
      if (rect && rect.bottom > visibleBottom) {
        window.scrollBy({ top: Math.min(rect.top - 72, rect.bottom - visibleBottom + 16), behavior: "smooth" });
      }
    }, 100);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }
    const width = boardWidth;
    const height = boardWidth * 2;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintBoard(context, instance.board, width / TETRIS_COLUMNS, settings.theme, settings.showGhostPiece, t("tetris.gameOver.title").toUpperCase());
  }, [boardWidth, instance, settings, t]);

  return (
    <div ref={frameRef} className="rounded-2xl bg-ink p-3">
      <div className="mb-3 hidden items-center justify-between gap-3 text-sm font-semibold text-slate-200 md:flex">
        <span>{instance.board.name}</span>
        <span className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.08em]">
          {instance.controlMode === "local" ? t("tetris.canvas.local") : t("tetris.canvas.remote")}
        </span>
      </div>
      <canvas ref={canvasRef} width={340} height={680} className="mx-auto block max-w-full rounded-xl" />
    </div>
  );
}
