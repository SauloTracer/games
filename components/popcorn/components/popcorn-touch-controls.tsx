"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Sprout } from "lucide-react";
import { useState, type PointerEvent } from "react";
import { useLanguage } from "@/components/language-provider";
import type { Direction } from "@/components/popcorn/game/types";
import type { PopcornAction } from "@/components/popcorn/hooks/use-popcorn-game";

type PopcornTouchControlsProps = {
  rollReady: boolean;
  onDirection: (direction: Direction | null) => void;
  onAction: (action: PopcornAction) => void;
};

const ARROWS: [Direction, typeof ChevronUp, string][] = [
  ["up", ChevronUp, "left-1/2 top-1 -translate-x-1/2"],
  ["down", ChevronDown, "bottom-1 left-1/2 -translate-x-1/2"],
  ["left", ChevronLeft, "left-1 top-1/2 -translate-y-1/2"],
  ["right", ChevronRight, "right-1 top-1/2 -translate-y-1/2"],
];

/**
 * Direcional à esquerda (o dedo pode deslizar de um lado para o outro sem soltar) e ações à
 * direita. Só aparece em telas de toque.
 */
export function PopcornTouchControls({ rollReady, onDirection, onAction }: PopcornTouchControlsProps) {
  const { t } = useLanguage();
  const [active, setActive] = useState<Direction | null>(null);

  const change = (direction: Direction | null) => {
    setActive(direction);
    onDirection(direction);
  };
  const track = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2;
    const dy = event.clientY - box.top - box.height / 2;
    if (Math.hypot(dx, dy) < 10) return;
    change(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  };
  const button = "flex h-[76px] w-[76px] flex-col items-center justify-center gap-0.5 rounded-full text-xs font-bold transition active:scale-95";

  return (
    <div className="mt-3 flex w-full select-none items-center justify-between [@media(pointer:fine)]:hidden" style={{ touchAction: "none", WebkitUserSelect: "none" }}>
      <div
        role="group"
        aria-label={t("popcorn.controls.pad")}
        className="relative h-[136px] w-[136px] rounded-full border border-line-strong bg-chip"
        style={{ touchAction: "none" }}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture?.(event.pointerId);
          track(event);
        }}
        onPointerMove={(event) => {
          if (active) track(event);
        }}
        onPointerUp={() => change(null)}
        onPointerCancel={() => change(null)}
        onLostPointerCapture={() => change(null)}
        onContextMenu={(event) => event.preventDefault()}
      >
        {ARROWS.map(([direction, Icon, place]) => (
          <span
            key={direction}
            aria-hidden="true"
            className={`absolute flex h-11 w-11 items-center justify-center rounded-full ${place} ${active === direction ? "bg-popcorn text-white" : "text-ink"}`}
          >
            <Icon size={28} />
          </span>
        ))}
      </div>

      <div className="flex items-end gap-2">
        <button
          type="button"
          onPointerDown={(event) => {
            event.preventDefault();
            onAction("roll");
          }}
          onContextMenu={(event) => event.preventDefault()}
          className={`${button} mb-10 border border-line-strong bg-surface text-ink ${rollReady ? "" : "opacity-40"}`}
          style={{ touchAction: "none" }}
        >
          <RollIcon />
          {t("popcorn.controls.roll")}
        </button>
        <button
          type="button"
          onPointerDown={(event) => {
            event.preventDefault();
            onAction("plant");
          }}
          onContextMenu={(event) => event.preventDefault()}
          className={`${button} bg-popcorn text-white`}
          style={{ touchAction: "none" }}
        >
          <Sprout size={28} aria-hidden="true" />
          {t("popcorn.controls.plant")}
        </button>
      </div>
    </div>
  );
}

/** O tatu enrolado. */
export function RollIcon({ size = 26 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 26 26" fill="#E0A078" stroke="#3B2A1C" strokeWidth="2">
      <circle cx="13" cy="13" r="11" />
      <path d="M8 3.5v19M13 2v22M18 3.5v19" fill="none" />
    </svg>
  );
}
