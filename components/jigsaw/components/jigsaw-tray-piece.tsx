"use client";

import { memo, useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

export type TrayDrag = { piece: number; clientX: number; clientY: number; touch: boolean };

type JigsawTrayPieceProps = {
  piece: number;
  sprite: HTMLCanvasElement;
  label: string;
  selected: boolean;
  onToggle: (piece: number) => void;
  onDrag: (drag: TrayDrag) => void;
  onDragEnd: (drag: TrayDrag | null) => void;
};

/**
 * Peça na bandeja: toque seleciona, arrastar leva para a mesa ou para uma caixa. No celular a
 * bandeja rola para os lados (touch-action: pan-x), então só puxar na vertical pega a peça.
 */
export const JigsawTrayPiece = memo(function JigsawTrayPiece({ piece, sprite, label, selected, onToggle, onDrag, onDragEnd }: JigsawTrayPieceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startRef = useRef<{ x: number; y: number; dragging: boolean } | null>(null);
  const draggedRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const scale = Math.min(canvas.width / sprite.width, canvas.height / sprite.height);
    const width = sprite.width * scale;
    const height = sprite.height * scale;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(sprite, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }, [sprite]);

  const at = (event: ReactPointerEvent): TrayDrag => ({
    piece,
    clientX: event.clientX,
    clientY: event.clientY,
    touch: event.pointerType !== "mouse",
  });

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      data-piece={piece}
      className={`flex h-16 w-16 shrink-0 cursor-grab touch-pan-x select-none items-center justify-center rounded-xl border-2 transition-colors [-webkit-touch-callout:none] min-[900px]:h-[72px] min-[900px]:w-[72px] ${
        selected ? "border-jigsaw bg-jigsaw-soft" : "border-transparent hover:bg-chip"
      }`}
      onClick={() => {
        if (!draggedRef.current) onToggle(piece);
        draggedRef.current = false;
      }}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        draggedRef.current = false;
        startRef.current = { x: event.clientX, y: event.clientY, dragging: false };
      }}
      onPointerMove={(event) => {
        const start = startRef.current;
        if (!start) return;
        if (!start.dragging) {
          const x = Math.abs(event.clientX - start.x);
          const y = Math.abs(event.clientY - start.y);
          const ready = event.pointerType === "mouse" ? Math.hypot(x, y) > 5 : y > 6 && y > x;
          if (!ready) return;
          start.dragging = true;
          draggedRef.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        onDrag(at(event));
      }}
      onPointerUp={(event) => {
        const dragging = startRef.current?.dragging;
        startRef.current = null;
        if (dragging) onDragEnd(at(event));
      }}
      onPointerCancel={() => {
        const dragging = startRef.current?.dragging;
        startRef.current = null;
        if (dragging) onDragEnd(null);
      }}
    >
      <canvas ref={canvasRef} width={128} height={128} className="pointer-events-none h-[58px] w-[58px] min-[900px]:h-16 min-[900px]:w-16" />
    </button>
  );
});
