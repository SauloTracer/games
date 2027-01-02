"use client";

import { useEffect, useRef } from "react";
import { drawItem } from "@/components/popcorn/game/render";
import type { ItemKind } from "@/components/popcorn/game/types";

/** O mesmo desenho do tabuleiro, para a legenda do painel. */
export function PopcornItemIcon({ kind, size = 32 }: { kind: ItemKind; size?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = canvas.height = Math.round(size * ratio);
    context.scale(size * ratio, size * ratio);
    context.translate(0.5, 0.5);
    context.lineJoin = context.lineCap = "round";
    drawItem(context, kind, 0);
  }, [kind, size]);
  return <canvas ref={ref} aria-hidden="true" className="shrink-0" style={{ width: size, height: size }} />;
}
