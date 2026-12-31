"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { SeaFrame } from "@/components/naval/components/sea-frame";
import { ShipShape, shipBox } from "@/components/naval/components/ship-shape";
import { BOARD_SIZE, canPlace, cellName, clampShip } from "@/components/naval/game/engine";
import type { Ship, ShipId } from "@/components/naval/game/types";

type Drag = {
  ship: Ship;
  /** Casa do navio onde o dedo pegou. */
  grab: number;
  startX: number;
  startY: number;
  moved: boolean;
  preview: Ship;
};

type PlacementBoardProps = {
  fleet: Ship[];
  allowTouching: boolean;
  onMove: (ship: Ship) => boolean;
  onRotate: (id: ShipId, pivot: number) => boolean;
  /** Avisa que o navio não coube no lugar pedido (ou limpa o aviso). */
  onBlocked: (blocked: boolean) => void;
  shipName: (id: ShipId) => string;
  labels: { board: string; ship: string };
};

/** Distância (px) a partir da qual o toque vira arrasto. */
const DRAG_THRESHOLD = 6;

export function PlacementBoard({ fleet, allowTouching, onMove, onRotate, onBlocked, shipName, labels }: PlacementBoardProps) {
  const seaRef = useRef<HTMLDivElement | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);

  const cellAt = (x: number, y: number) => {
    const box = seaRef.current?.getBoundingClientRect();
    if (!box) return { row: 0, col: 0 };
    return {
      row: Math.floor(((y - box.top) / box.height) * BOARD_SIZE),
      col: Math.floor(((x - box.left) / box.width) * BOARD_SIZE),
    };
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, ship: Ship) => {
    if (drag || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const cell = cellAt(event.clientX, event.clientY);
    const grab = Math.min(Math.max(ship.horizontal ? cell.col - ship.col : cell.row - ship.row, 0), ship.size - 1);
    setDrag({ ship, grab, startX: event.clientX, startY: event.clientY, moved: false, preview: ship });
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_THRESHOLD) return;
    const { row, col } = cellAt(event.clientX, event.clientY);
    const { ship, grab } = drag;
    const preview = clampShip({ ...ship, row: ship.horizontal ? row : row - grab, col: ship.horizontal ? col - grab : col });
    setDrag({ ...drag, moved: true, preview });
  };

  const onPointerUp = () => {
    if (!drag) return;
    const { ship, grab, moved, preview } = drag;
    const pivot = ship.horizontal ? ship.row * BOARD_SIZE + ship.col + grab : (ship.row + grab) * BOARD_SIZE + ship.col;
    onBlocked(!(moved ? onMove(preview) : onRotate(ship.id, pivot)));
    setDrag(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, ship: Ship) => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    // Se outro navio estiver no caminho, pula para o próximo lugar livre na mesma direção.
    for (let distance = 1; distance < BOARD_SIZE; distance += 1) {
      const next = { ...ship, row: ship.row + step[0] * distance, col: ship.col + step[1] * distance };
      if (onMove(next)) {
        onBlocked(false);
        return;
      }
    }
    onBlocked(true);
  };

  return (
    <SeaFrame seaRef={seaRef}>
      <div role="group" aria-label={labels.board} className="absolute inset-0">
        {fleet.map((ship) => {
          const dragging = drag?.ship.id === ship.id;
          const shown = dragging ? drag.preview : ship;
          const valid = !dragging || canPlace(shown, fleet, allowTouching);
          return (
            <button
              key={ship.id}
              type="button"
              aria-label={labels.ship.replace("{ship}", shipName(ship.id)).replace("{cell}", cellName(ship.row * BOARD_SIZE + ship.col))}
              onPointerDown={(event) => onPointerDown(event, ship)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(event) => onKeyDown(event, ship)}
              onClick={(event) => {
                // detail 0 = teclado ou leitor de tela; mouse e toque já foram tratados no pointerup.
                if (event.detail === 0) onBlocked(!onRotate(ship.id, ship.row * BOARD_SIZE + ship.col));
              }}
              className={`absolute select-none rounded-lg p-[1px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sudoku ${
                dragging ? "z-10 cursor-grabbing" : "cursor-grab"
              }`}
              style={{ ...shipBox(shown), touchAction: "none" }}
            >
              <ShipShape size={ship.size} horizontal={ship.horizontal} tone={valid ? "normal" : "invalid"} />
            </button>
          );
        })}
      </div>
    </SeaFrame>
  );
}
