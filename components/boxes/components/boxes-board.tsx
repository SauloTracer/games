"use client";

import { Magnet } from "lucide-react";
import { useRef, type CSSProperties, type PointerEvent } from "react";
import { pressedButtons, type MagnetFrame } from "@/components/boxes/game/engine";
import { MAGNET_STEP_MS } from "@/components/boxes/hooks/use-boxes-game";
import type { BoxKind, BoxesLevel, BoxesState, BoxesWorldId, Direction, Tile } from "@/components/boxes/game/types";

type Theme = { floor: string; floorAlt: string; wall: string; wallEdge: string };

/** Cores de chão e parede de cada mundo (os mesmos temas do SokoboX original). */
export const WORLD_THEMES: Record<BoxesWorldId, Theme> = {
  forest: { floor: "#EAF5DF", floorAlt: "#E1EFD3", wall: "#4E7B3B", wallEdge: "#3B5F2C" },
  industry: { floor: "#E7EAF0", floorAlt: "#DEE2EA", wall: "#5C6678", wallEdge: "#454E5E" },
  desert: { floor: "#F8EBCB", floorAlt: "#F2E1B8", wall: "#B98A52", wallEdge: "#97703F" },
  ice: { floor: "#E6F5FC", floorAlt: "#D9EEF8", wall: "#7EB2D0", wallEdge: "#5E95B5" },
  cave: { floor: "#EDE2D6", floorAlt: "#E4D6C7", wall: "#6E5340", wallEdge: "#543E2F" },
  dungeon: { floor: "#E5E2EC", floorAlt: "#DAD6E4", wall: "#433D57", wallEdge: "#302B41" },
};

const BUTTON_COLORS = { red: "#E25555", blue: "#3B82D9" } as const;
const SWIPE_MIN_PX = 24;

const rotation: Record<Direction, number> = { up: 0, right: 90, down: 180, left: 270 };

/** Tremor do ímã enquanto ele move uma caixa. */
const SHAKE_CSS = `@keyframes boxes-magnet-shake {
  0%, 100% { transform: translate(0, 0); }
  20% { transform: translate(-7%, 4%); }
  40% { transform: translate(6%, -5%); }
  60% { transform: translate(-5%, -4%); }
  80% { transform: translate(5%, 5%); }
}
@media (prefers-reduced-motion: reduce) { .boxes-magnet-shake { animation: none !important; } }`;

function TileView({
  tile,
  theme,
  open,
  active,
  index,
  width,
}: {
  tile: Tile;
  theme: Theme;
  open: boolean;
  active: boolean;
  index: number;
  width: number;
}) {
  const x = index % width;
  const y = Math.floor(index / width);
  const floor = (x + y) % 2 === 0 ? theme.floor : theme.floorAlt;

  switch (tile.kind) {
    case "outside":
      return <div />;
    case "wall":
      return <div className="rounded-[18%]" style={{ background: theme.wall, boxShadow: `inset 0 -3px 0 ${theme.wallEdge}` }} />;
    case "magnet":
      // Ímã preso na parede: vermelho puxa, azul empurra; o ícone aponta para onde ele age.
      return (
        <div
          className="flex items-center justify-center rounded-[18%]"
          style={{ background: theme.wall, boxShadow: `inset 0 -3px 0 ${theme.wallEdge}` }}
        >
          <Magnet
            aria-hidden="true"
            className={`h-[70%] w-[70%] ${active ? "boxes-magnet-shake" : ""}`}
            strokeWidth={2.6}
            color={tile.pull ? "#FF8A8A" : "#8CC2FF"}
            // O ícone do lucide abre para baixo e à esquerda (225°); giramos para abrir para onde o ímã age.
            style={{ rotate: `${rotation[tile.facing] + 135}deg`, animation: active ? "boxes-magnet-shake 110ms linear infinite" : undefined }}
          />
        </div>
      );
    case "door": {
      const color = BUTTON_COLORS[tile.color];
      return open ? (
        <div style={{ background: floor }} className="p-[8%]">
          <div className="h-full w-full rounded-[18%] border-2 border-dashed" style={{ borderColor: color }} />
        </div>
      ) : (
        <div
          className="rounded-[18%]"
          style={{
            background: `repeating-linear-gradient(135deg, ${color} 0 18%, ${theme.wall} 18% 36%)`,
            boxShadow: `inset 0 -3px 0 ${theme.wallEdge}`,
          }}
        />
      );
    }
    case "button":
      return (
        <div style={{ background: floor }} className="flex items-center justify-center">
          <div
            className="h-[56%] w-[56%] rounded-full"
            style={{ background: BUTTON_COLORS[tile.color], boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.25)" }}
          />
        </div>
      );
    case "goal":
      return (
        <div style={{ background: floor }} className="flex items-center justify-center">
          <div className="h-[44%] w-[44%] rounded-full border-[3px] border-[#16233F]/35 bg-[#16233F]/10" />
        </div>
      );
    default:
      return <div style={{ background: floor }} />;
  }
}

function BoxView({ kind, onGoal, metal }: { kind: BoxKind; onGoal: boolean; metal: boolean }) {
  if (kind === "stone") {
    return (
      <div
        className="h-full w-full rounded-[42%]"
        style={{ background: "radial-gradient(circle at 35% 30%, #A59D97, #7A716B 70%)", boxShadow: "inset 0 -3px 0 #5E5651" }}
      />
    );
  }
  if (kind === "ice") {
    return (
      <div
        className="relative h-full w-full rounded-[16%] border-2"
        style={{
          background: onGoal ? "linear-gradient(135deg, #D8FFF0, #8FE3C3)" : "linear-gradient(135deg, #F2FCFF, #A9DDF2)",
          borderColor: onGoal ? "#2FB37A" : "#6FB7D6",
        }}
      >
        <div className="absolute left-[16%] top-[14%] h-[14%] w-[44%] rounded-full bg-white/80" />
      </div>
    );
  }
  if (metal) {
    // Nas fases com ímãs, as caixas comuns são de metal (são elas que os ímãs atraem).
    return (
      <div
        className="relative h-full w-full overflow-hidden rounded-[14%] border-2"
        style={{
          background: onGoal
            ? "linear-gradient(145deg, #B9EBD3 0%, #5FC195 55%, #2E9A6C 100%)"
            : "linear-gradient(145deg, #E9EDF2 0%, #A9B3C1 55%, #7D8899 100%)",
          borderColor: onGoal ? "#1E7F55" : "#5B6576",
          boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.2), inset 0 2px 0 rgba(255,255,255,0.5)",
        }}
      >
        <svg viewBox="0 0 10 10" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <rect x="2.4" y="2.4" width="5.2" height="5.2" rx="0.6" fill="none" stroke={onGoal ? "#1E7F55" : "#5B6576"} strokeWidth="0.6" />
          {[
            [1.3, 1.3],
            [8.7, 1.3],
            [1.3, 8.7],
            [8.7, 8.7],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.55" fill={onGoal ? "#1E7F55" : "#4A5363"} />
          ))}
        </svg>
      </div>
    );
  }
  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-[14%] border-2"
      style={{
        background: onGoal ? "#2FB37A" : "#D39A5B",
        borderColor: onGoal ? "#1E7F55" : "#8F5F2E",
        boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.18)",
      }}
    >
      <svg viewBox="0 0 10 10" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke={onGoal ? "#1E7F55" : "#8F5F2E"} strokeWidth="1.1" />
      </svg>
    </div>
  );
}

function PlayerView({ facing }: { facing: Direction }) {
  const eye: Record<Direction, string> = {
    up: "translate(0,-18%)",
    down: "translate(0,14%)",
    left: "translate(-16%,0)",
    right: "translate(16%,0)",
  };
  return (
    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#16233F] shadow-[0_3px_0_rgba(0,0,0,0.2)]">
      <div className="flex gap-[16%]" style={{ width: "60%", justifyContent: "center", transform: eye[facing] }}>
        <span className="block aspect-square w-[26%] rounded-full bg-white" />
        <span className="block aspect-square w-[26%] rounded-full bg-white" />
      </div>
    </div>
  );
}

type BoxesBoardProps = {
  level: BoxesLevel;
  state: BoxesState;
  label: string;
  onTapCell: (position: number) => void;
  onSwipe: (direction: Direction) => void;
  /** Quadro da animação dos ímãs, quando há caixas andando sozinhas. */
  frame?: MagnetFrame | null;
};

export function BoxesBoard({ level, state, label, onTapCell, onSwipe, frame = null }: BoxesBoardProps) {
  const theme = WORLD_THEMES[level.world];
  const boxes = frame?.boxes ?? state.boxes;
  const pressed = pressedButtons(level, boxes);
  const activeMagnets = new Set(frame?.magnets ?? []);
  const metal = level.magnets.length > 0;
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const cellStyle = (position: number): CSSProperties => ({
    left: `${((position % level.width) / level.width) * 100}%`,
    top: `${(Math.floor(position / level.width) / level.height) * 100}%`,
    width: `${100 / level.width}%`,
    height: `${100 / level.height}%`,
  });

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    start.current = { x: event.clientX, y: event.clientY };
    swiped.current = false;
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const origin = start.current;
    start.current = null;
    if (!origin) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN_PX) return;
    swiped.current = true;
    onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  };

  return (
    <div
      role="application"
      aria-label={label}
      className="relative mx-auto w-full select-none"
      style={{
        aspectRatio: `${level.width} / ${level.height}`,
        maxWidth: `min(100%, ${level.width * 44}px, calc((100svh - 220px) * ${level.width / level.height}))`,
        touchAction: "none",
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        start.current = null;
      }}
    >
      {metal ? <style>{SHAKE_CSS}</style> : null}
      <div
        className="grid h-full w-full gap-px"
        style={{
          gridTemplateColumns: `repeat(${level.width}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${level.height}, minmax(0, 1fr))`,
        }}
        onClick={(event) => {
          if (swiped.current) {
            swiped.current = false;
            return;
          }
          const rect = event.currentTarget.getBoundingClientRect();
          const x = Math.floor(((event.clientX - rect.left) / rect.width) * level.width);
          const y = Math.floor(((event.clientY - rect.top) / rect.height) * level.height);
          if (x >= 0 && x < level.width && y >= 0 && y < level.height) {
            onTapCell(y * level.width + x);
          }
        }}
      >
        {level.tiles.map((tile, index) => (
          <TileView
            key={index}
            tile={tile}
            theme={theme}
            index={index}
            width={level.width}
            open={tile.kind === "door" && pressed.has(tile.color)}
            active={activeMagnets.has(index)}
          />
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0">
        {boxes.map((position, index) => (
          <div
            key={index}
            className="absolute transition-[left,top] duration-100 ease-out motion-reduce:transition-none"
            style={{
              ...cellStyle(position),
              // Movidas por ímã, as caixas andam devagar e em ritmo constante.
              ...(frame ? { transitionDuration: `${MAGNET_STEP_MS}ms`, transitionTimingFunction: "linear" } : null),
            }}
          >
            <div className="absolute inset-[6%]">
              <BoxView kind={level.boxKinds[index]} onGoal={level.tiles[position].kind === "goal"} metal={metal} />
            </div>
          </div>
        ))}
        <div
          className="absolute transition-[left,top] duration-100 ease-out motion-reduce:transition-none"
          style={cellStyle(state.player)}
        >
          <div className="absolute inset-[10%]">
            <PlayerView facing={state.facing} />
          </div>
        </div>
      </div>
    </div>
  );
}
