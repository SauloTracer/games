"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, type PointerEvent as ReactPointerEvent, type Ref } from "react";
import { groupMembers, LOCKED, TABLE_MARGIN } from "@/components/jigsaw/game/engine";
import type { JigsawState } from "@/components/jigsaw/game/types";
import type { JigsawAssets } from "@/components/jigsaw/hooks/use-jigsaw-game";

export type JigsawBoardHandle = {
  /** Ponto da tela em coordenadas da obra, ou null se estiver fora da mesa visível. */
  toWorld: (clientX: number, clientY: number) => { x: number; y: number } | null;
  scale: () => number;
  zoom: (factor: number) => void;
  fit: () => void;
};

/** Onde uma peça única, arrastada da mesa, está passando; quem recebe decide o que fazer com ela. */
type Outside = { piece: number; clientX: number; clientY: number };

type JigsawBoardProps = {
  ref: Ref<JigsawBoardHandle>;
  label: string;
  state: JigsawState;
  assets: JigsawAssets;
  guide: boolean;
  hint: number | null;
  className: string;
  onDrop: (group: number, dx: number, dy: number) => void;
  onDragOutside: (at: Outside | null) => void;
  /** Devolve true se a peça foi guardada em uma caixa. */
  onDropOutside: (at: Outside) => boolean;
};

type Drag = {
  pointer: number;
  group: number;
  members: number[];
  startX: number;
  startY: number;
  fromX: number;
  fromY: number;
  dx: number;
  dy: number;
  outside: boolean;
};

const PADDING = 14;

export function JigsawBoard({ ref, label, state, assets, guide, hint, className, onDrop, onDragOutside, onDropOutside }: JigsawBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewRef = useRef({ scale: 0, x: 0, y: 0 });
  const sizeRef = useRef({ width: 0, height: 0 });
  const dragRef = useRef<Drag | null>(null);
  const panRef = useRef<{ pointer: number; x: number; y: number } | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const frameRef = useRef(0);
  const propsRef = useRef({ state, assets, guide, hint });
  propsRef.current = { state, assets, guide, hint };

  const draw = useCallback(() => {
    frameRef.current = 0;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const { state, assets, guide, hint } = propsRef.current;
    const { image, pieces } = assets;
    const { cellWidth, cellHeight, pad, sprites, paths } = pieces;
    const width = cellWidth * state.cols;
    const height = cellHeight * state.rows;
    const ratio = canvas.width / Math.max(1, sizeRef.current.width);
    const { scale, x, y } = viewRef.current;
    const margin = TABLE_MARGIN * Math.max(width, height);

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = "#C9CFDD";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * x, ratio * y);
    context.imageSmoothingQuality = "high";
    context.fillStyle = "#DDE2EC";
    context.fillRect(-margin, -margin, width + margin * 2, height + margin * 2);
    context.fillStyle = "#F8F9FC";
    context.fillRect(0, 0, width, height);
    if (guide) {
      context.globalAlpha = 0.2;
      context.drawImage(image, 0, 0, width, height);
      context.globalAlpha = 1;
    }
    context.lineWidth = 3 / scale;
    context.strokeStyle = "#B8892B";
    context.strokeRect(0, 0, width, height);

    const drag = dragRef.current;
    const members = groupMembers(state);
    const drawGroup = (group: number, dx: number, dy: number) => {
      for (const piece of members.get(group) ?? []) {
        context.drawImage(
          sprites[piece],
          (piece % state.cols) * cellWidth - pad + dx,
          Math.floor(piece / state.cols) * cellHeight - pad + dy,
        );
      }
    };
    drawGroup(LOCKED, 0, 0);
    [...members.keys()]
      .filter((group) => group !== LOCKED && group !== drag?.group)
      .sort((a, b) => state.groups[a].z - state.groups[b].z)
      .forEach((group) => drawGroup(group, state.groups[group].dx, state.groups[group].dy));

    if (hint !== null) {
      const { group } = state.pieces[hint];
      const places = [{ dx: 0, dy: 0 }, ...(group !== null && group !== LOCKED ? [state.groups[group]] : [])];
      for (const place of places) {
        context.save();
        context.translate((hint % state.cols) * cellWidth + place.dx, Math.floor(hint / state.cols) * cellHeight + place.dy);
        context.fillStyle = "rgba(245,184,61,0.35)";
        context.fill(paths[hint]);
        context.lineWidth = 4 / scale;
        context.strokeStyle = "#D98A00";
        context.stroke(paths[hint]);
        context.restore();
      }
    }
    if (drag && !drag.outside) {
      // A sombra é por peça e custa caro em grupos grandes: só os pequenos levantam da mesa.
      if (drag.members.length <= 6) {
        context.shadowColor = "rgba(22,35,63,0.45)";
        context.shadowBlur = 14 * ratio;
        context.shadowOffsetY = 5 * ratio;
      }
      drawGroup(drag.group, drag.dx, drag.dy);
      context.shadowColor = "transparent";
      context.shadowBlur = 0;
      context.shadowOffsetY = 0;
    }
  }, []);

  const redraw = useCallback(() => {
    if (!frameRef.current) frameRef.current = window.requestAnimationFrame(draw);
  }, [draw]);

  useEffect(redraw, [redraw, state, assets, guide, hint]);

  const bounds = useCallback(() => {
    const { state, assets } = propsRef.current;
    const width = assets.pieces.cellWidth * state.cols;
    const height = assets.pieces.cellHeight * state.rows;
    return { width, height, margin: TABLE_MARGIN * Math.max(width, height) };
  }, []);

  const fitScale = useCallback(() => {
    const { width, height } = bounds();
    return Math.min((sizeRef.current.width - PADDING * 2) / width, (sizeRef.current.height - PADDING * 2) / height);
  }, [bounds]);

  /** Aplica a posição sem deixar a mesa sumir da tela. */
  const setView = useCallback(
    (scale: number, x: number, y: number) => {
      const { width, height, margin } = bounds();
      const fit = (value: number, length: number, view: number) => {
        const low = view - (length + margin) * scale;
        const high = margin * scale;
        return low > high ? (low + high) / 2 : Math.min(Math.max(value, low), high);
      };
      viewRef.current = {
        scale,
        x: fit(x, width, sizeRef.current.width),
        y: fit(y, height, sizeRef.current.height),
      };
      redraw();
    },
    [bounds, redraw],
  );

  const fit = useCallback(() => {
    const scale = fitScale();
    const { width, height } = bounds();
    setView(scale, (sizeRef.current.width - width * scale) / 2, (sizeRef.current.height - height * scale) / 2);
  }, [bounds, fitScale, setView]);

  const zoomAt = useCallback(
    (factor: number, atX: number, atY: number) => {
      const view = viewRef.current;
      const { width, height, margin } = bounds();
      const lowest = Math.min(sizeRef.current.width / (width + margin * 2), sizeRef.current.height / (height + margin * 2));
      const scale = Math.min(Math.max(view.scale * factor, lowest), fitScale() * 6);
      const ratio = scale / view.scale;
      setView(scale, atX - (atX - view.x) * ratio, atY - (atY - view.y) * ratio);
    },
    [bounds, fitScale, setView],
  );

  useImperativeHandle(
    ref,
    () => ({
      toWorld: (clientX, clientY) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect || clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
        const { scale, x, y } = viewRef.current;
        return { x: (clientX - rect.left - x) / scale, y: (clientY - rect.top - y) / scale };
      },
      scale: () => viewRef.current.scale,
      zoom: (factor) => zoomAt(factor, sizeRef.current.width / 2, sizeRef.current.height / 2),
      fit,
    }),
    [fit, zoomAt],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const before = sizeRef.current;
      const view = viewRef.current;
      const wasFit = view.scale === 0 || Math.abs(view.scale - fitScale()) < 1e-6;
      sizeRef.current = { width, height };
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      if (wasFit) fit();
      else setView(view.scale, view.x + (width - before.width) / 2, view.y + (height - before.height) / 2);
      // Mudar o tamanho apaga o canvas: desenha já, para não piscar.
      window.cancelAnimationFrame(frameRef.current);
      draw();
    });
    observer.observe(canvas);
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const step = event.deltaMode === 1 ? event.deltaY * 30 : event.deltaY;
      zoomAt(Math.exp(-Math.max(-120, Math.min(120, step)) * 0.0022), event.clientX - rect.left, event.clientY - rect.top);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      canvas.removeEventListener("wheel", onWheel);
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [draw, fit, fitScale, setView, zoomAt]);

  /** Grupo solto mais ao alto sob o ponto. No toque, aceita também um pouco fora do contorno. */
  const groupAt = (x: number, y: number, slack: number) => {
    const { state, assets } = propsRef.current;
    const { cellWidth, cellHeight, paths } = assets.pieces;
    const context = canvasRef.current?.getContext("2d");
    if (!context) return null;
    const members = groupMembers(state);
    const ordered = [...members.keys()].filter((group) => group !== LOCKED).sort((a, b) => state.groups[b].z - state.groups[a].z);
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    const find = (hit: (piece: number, left: number, top: number) => boolean) =>
      ordered.find((group) => {
        const { dx, dy } = state.groups[group];
        return members
          .get(group)!
          .some((piece) => hit(piece, x - (piece % state.cols) * cellWidth - dx, y - Math.floor(piece / state.cols) * cellHeight - dy));
      });
    const found =
      find((piece, left, top) => context.isPointInPath(paths[piece], left, top)) ??
      (slack > 0 ? find((_, left, top) => left > -slack && top > -slack && left < cellWidth + slack && top < cellHeight + slack) : undefined);
    context.restore();
    return found === undefined ? null : { group: found, members: members.get(found)! };
  };

  const cancelDrag = () => {
    if (dragRef.current?.outside) onDragOutside(null);
    dragRef.current = null;
    redraw();
  };

  const local = (event: ReactPointerEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top, inside: event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const at = local(event);
    pointersRef.current.set(event.pointerId, at);
    if (pointersRef.current.size > 1) {
      // Dois dedos: é zoom. A peça que estava na mão volta para onde estava.
      cancelDrag();
      panRef.current = null;
      return;
    }
    const { scale, x, y } = viewRef.current;
    const hit = groupAt((at.x - x) / scale, (at.y - y) / scale, event.pointerType === "touch" ? 12 / scale : 0);
    if (!hit) {
      panRef.current = { pointer: event.pointerId, x: at.x, y: at.y };
      return;
    }
    const { dx, dy } = propsRef.current.state.groups[hit.group];
    dragRef.current = { pointer: event.pointerId, ...hit, startX: at.x, startY: at.y, fromX: dx, fromY: dy, dx, dy, outside: false };
    redraw();
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const before = pointersRef.current.get(event.pointerId);
    if (!before) return;
    const at = local(event);
    if (pointersRef.current.size === 2) {
      const other = [...pointersRef.current].find(([id]) => id !== event.pointerId)![1];
      const spread = Math.hypot(before.x - other.x, before.y - other.y);
      const middleX = (at.x + other.x) / 2;
      const middleY = (at.y + other.y) / 2;
      const view = viewRef.current;
      setView(view.scale, view.x + middleX - (before.x + other.x) / 2, view.y + middleY - (before.y + other.y) / 2);
      if (spread > 0) zoomAt(Math.hypot(at.x - other.x, at.y - other.y) / spread, middleX, middleY);
    }
    pointersRef.current.set(event.pointerId, at);

    const pan = panRef.current;
    if (pan?.pointer === event.pointerId) {
      const view = viewRef.current;
      setView(view.scale, view.x + at.x - pan.x, view.y + at.y - pan.y);
      panRef.current = { pointer: event.pointerId, x: at.x, y: at.y };
      return;
    }
    const drag = dragRef.current;
    if (drag?.pointer !== event.pointerId) return;
    const { scale } = viewRef.current;
    drag.dx = drag.fromX + (at.x - drag.startX) / scale;
    drag.dy = drag.fromY + (at.y - drag.startY) / scale;
    if (drag.members.length === 1) {
      const outside = !at.inside;
      if (outside || drag.outside) onDragOutside(outside ? { piece: drag.members[0], clientX: event.clientX, clientY: event.clientY } : null);
      drag.outside = outside;
    }
    redraw();
  };

  const onPointerEnd = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (panRef.current?.pointer === event.pointerId) panRef.current = null;
    const drag = dragRef.current;
    if (drag?.pointer !== event.pointerId) return;
    const at = local(event);
    const canceled = event.type === "pointercancel";
    const moved = Math.hypot(at.x - drag.startX, at.y - drag.startY) > 2;
    cancelDrag();
    if (canceled || !moved) return;
    if (at.inside) onDrop(drag.group, drag.dx, drag.dy);
    else if (drag.members.length === 1) onDropOutside({ piece: drag.members[0], clientX: event.clientX, clientY: event.clientY });
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className={`block w-full cursor-grab touch-none select-none rounded-2xl active:cursor-grabbing ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    />
  );
}
