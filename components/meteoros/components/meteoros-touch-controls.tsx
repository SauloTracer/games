"use client";

import { ChevronsUp, Crosshair, RotateCcw, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import type { MeteorosControl } from "@/components/meteoros/hooks/use-meteoros-game";

type MeteorosTouchControlsProps = {
  labels: Record<MeteorosControl, string>;
  onControl: (control: MeteorosControl, pressed: boolean) => void;
};

/**
 * Botões de toque (girar, acelerar, atirar). Cada botão acompanha o próprio dedo, então dá
 * para girar e atirar ao mesmo tempo. Só aparecem em telas de toque.
 */
export function MeteorosTouchControls({ labels, onControl }: MeteorosTouchControlsProps) {
  return (
    <div className="mt-3 flex w-full select-none items-center justify-between gap-3 [@media(pointer:fine)]:hidden" style={{ touchAction: "none" }}>
      <div className="flex gap-3">
        <HoldButton label={labels.left} onChange={(pressed) => onControl("left", pressed)}>
          <RotateCcw size={26} />
        </HoldButton>
        <HoldButton label={labels.right} onChange={(pressed) => onControl("right", pressed)}>
          <RotateCw size={26} />
        </HoldButton>
      </div>
      <div className="flex gap-3">
        <HoldButton label={labels.thrust} onChange={(pressed) => onControl("thrust", pressed)}>
          <ChevronsUp size={28} />
        </HoldButton>
        <HoldButton label={labels.fire} onChange={(pressed) => onControl("fire", pressed)} accent>
          <Crosshair size={28} />
        </HoldButton>
      </div>
    </div>
  );
}

function HoldButton({
  label,
  onChange,
  accent = false,
  children,
}: {
  label: string;
  onChange: (pressed: boolean) => void;
  accent?: boolean;
  children: ReactNode;
}) {
  const release = () => onChange(false);
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        onChange(true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
      className={`flex h-16 w-16 items-center justify-center rounded-2xl border text-ink transition active:scale-95 ${
        accent ? "border-meteoros bg-meteoros active:brightness-95" : "border-line-strong bg-chip active:bg-line"
      }`}
      style={{ touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
