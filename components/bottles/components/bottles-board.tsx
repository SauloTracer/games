"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { CAPACITY, isComplete } from "@/components/bottles/game/engine";
import { BOTTLE_COLORS } from "@/components/bottles/game/palette";
import type { Bottle } from "@/components/bottles/game/types";
import { POUR_DELAY_MS, UNIT_MS, type Hint, type PourEvent } from "@/components/bottles/hooks/use-bottles-game";

/** Quanto mais cheia a garrafa, menos ela precisa inclinar para o líquido chegar à boca. */
const TILT_BY_UNITS = [80, 80, 70, 60, 50];
const GAP = 10;

type BottleViewProps = {
  bottle: Bottle;
  label: string;
  selected: boolean;
  hinted: "from" | "to" | null;
  symbols: boolean;
  animated: boolean;
  /** Papel na última jogada, para escalonar a subida e a descida do líquido. */
  pouring: { role: "from" | "to"; amount: number } | null;
  onTap: () => void;
};

function BottleView({ bottle, label, selected, hinted, symbols, animated, pouring, onTap }: BottleViewProps) {
  // Guarda a última cor de cada espaço: ela ainda aparece enquanto o líquido desce.
  const lastColors = useRef<number[]>([]);
  bottle.forEach((color, slot) => {
    lastColors.current[slot] = color;
  });
  const complete = isComplete(bottle);

  const slotStyle = (slot: number): CSSProperties => {
    const filled = slot < bottle.length;
    const color = lastColors.current[slot];
    let delay = 0;
    if (pouring?.role === "from" && !filled) {
      delay = POUR_DELAY_MS + (bottle.length + pouring.amount - 1 - slot) * UNIT_MS;
    } else if (pouring?.role === "to" && filled && slot >= bottle.length - pouring.amount) {
      delay = POUR_DELAY_MS + (slot - (bottle.length - pouring.amount)) * UNIT_MS;
    }
    return {
      height: filled ? `${100 / CAPACITY}%` : "0%",
      backgroundColor: color === undefined ? "transparent" : BOTTLE_COLORS[color].fill,
      transition: animated ? `height ${UNIT_MS}ms linear ${Math.max(0, delay)}ms` : undefined,
    };
  };

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={label}
      aria-pressed={selected}
      className="group relative block w-full touch-manipulation rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      style={{ aspectRatio: "1 / 3.3" }}
    >
      <span
        data-lift
        className={`absolute inset-0 block ${animated ? "transition-transform duration-150" : ""} ${selected ? "-translate-y-[9%]" : ""}`}
      >
        {/* Bocal */}
        <span
          aria-hidden="true"
          className={`absolute left-[6%] right-[6%] top-0 z-10 h-[6%] rounded-full border-2 bg-white ${
            hinted || selected ? "border-bottles" : "border-[#8C98B3]"
          }`}
        />
        {/* Vidro */}
        <span
          aria-hidden="true"
          className={`absolute inset-x-[10%] bottom-0 top-[4%] overflow-hidden rounded-b-[999px] rounded-t-[4px] border-2 bg-[#F7F9FD] ${
            hinted || selected ? "border-bottles ring-2 ring-bottles/40" : "border-[#8C98B3]"
          }`}
        >
          {/* O líquido gira ao contrário da garrafa, para a superfície continuar na horizontal. */}
          <span data-liquid className="absolute inset-x-[-450%] bottom-0 top-[12%] flex origin-bottom flex-col-reverse">
            {Array.from({ length: CAPACITY }, (_, slot) => (
              <span key={slot} className="relative block w-full shrink-0" style={slotStyle(slot)}>
                {slot === 0 ? <span className="absolute inset-x-0 top-full block h-[200%]" style={{ backgroundColor: "inherit" }} /> : null}
                {symbols && slot < bottle.length ? (
                  <span
                    className="absolute inset-0 flex items-center justify-center text-[clamp(11px,3.2vw,18px)] leading-none"
                    style={{ color: BOTTLE_COLORS[bottle[slot]].light ? "rgba(255,255,255,0.92)" : "rgba(22,35,63,0.75)" }}
                  >
                    {BOTTLE_COLORS[bottle[slot]].symbol}
                  </span>
                ) : null}
              </span>
            ))}
          </span>
          <span className="absolute bottom-[12%] left-[14%] top-[8%] w-[12%] rounded-full bg-white/40" />
        </span>
        {/* Rolha das garrafas prontas */}
        <span
          aria-hidden="true"
          className={`absolute left-[22%] right-[22%] top-[-5%] z-20 h-[10%] rounded-[4px] bg-[#B98352] shadow-[inset_0_-3px_0_rgba(0,0,0,0.15)] ${
            animated ? "transition duration-200" : ""
          } ${complete ? "opacity-100" : "-translate-y-full opacity-0"}`}
          style={{ transitionDelay: complete && pouring && animated ? `${POUR_DELAY_MS + pouring.amount * UNIT_MS}ms` : "0ms" }}
        />
        {hinted ? (
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-[40%] z-20 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full bg-ink text-xs font-bold text-white"
          >
            {hinted === "from" ? 1 : 2}
          </span>
        ) : null}
      </span>
    </button>
  );
}

type BottlesBoardProps = {
  bottles: Bottle[];
  selected: number | null;
  hint: Hint;
  pourEvent: PourEvent | null;
  refused: { bottle: number; id: number } | null;
  symbols: boolean;
  animated: boolean;
  label: string;
  bottleLabel: (index: number, bottle: Bottle) => string;
  onTap: (index: number) => void;
};

export function BottlesBoard({
  bottles,
  selected,
  hint,
  pourEvent,
  refused,
  symbols,
  animated,
  label,
  bottleLabel,
  onTap,
}: BottlesBoardProps) {
  const cellsRef = useRef<(HTMLDivElement | null)[]>([]);
  const streamRef = useRef<HTMLSpanElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);

  // A garrafa vai até a outra, inclina, despeja e volta. O estado do jogo já mudou: é só desenho.
  useEffect(() => {
    if (!pourEvent || !animated) return;
    const source = cellsRef.current[pourEvent.from];
    const target = cellsRef.current[pourEvent.to];
    const board = boardRef.current;
    const stream = streamRef.current;
    if (!source || !target || !board || !stream) return;

    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const frame = board.getBoundingClientRect();
    // Inclina para o lado de onde veio; nas bordas, para o lado que tem espaço.
    const targetCenter = to.left + to.width / 2 - frame.left;
    const side = from.left === to.left ? (targetCenter > frame.width / 2 ? -1 : 1) : from.left < to.left ? -1 : 1;
    const tilt = TILT_BY_UNITS[bottles[pourEvent.from].length + pourEvent.amount];
    const angle = -side * tilt;
    const radians = (tilt * Math.PI) / 180;
    // Posição do centro da garrafa inclinada que deixa a boca logo acima da outra garrafa.
    const half = from.height / 2;
    const dx = to.left - from.left + side * Math.sin(radians) * half;
    const dy = to.top - from.top - half - to.height * 0.08 + Math.cos(radians) * half - half * 0.06;

    const pourMs = pourEvent.amount * UNIT_MS;
    const total = POUR_DELAY_MS + pourMs + 260;
    const arrive = POUR_DELAY_MS / total;
    const leave = (POUR_DELAY_MS + pourMs + 20) / total;
    const held = `translate(${dx}px, ${dy}px) rotate(${angle}deg)`;
    source.style.zIndex = "30";
    const motion = source.animate(
      [
        { transform: "translate(0, -9%) rotate(0deg)", easing: "ease-in-out" },
        { transform: held, offset: arrive },
        { transform: held, offset: leave, easing: "ease-in-out" },
        { transform: "none" },
      ],
      { duration: total },
    );
    motion.onfinish = motion.oncancel = () => {
      source.style.zIndex = "";
    };
    const liquid = source.querySelector("[data-liquid]")?.animate(
      [
        { transform: "rotate(0deg)", easing: "ease-in-out" },
        { transform: `rotate(${-angle}deg)`, offset: arrive },
        { transform: `rotate(${-angle}deg)`, offset: leave, easing: "ease-in-out" },
        { transform: "rotate(0deg)" },
      ],
      { duration: total },
    );

    const color = bottles[pourEvent.to][bottles[pourEvent.to].length - 1];
    const before = bottles[pourEvent.to].length - pourEvent.amount;
    stream.style.backgroundColor = BOTTLE_COLORS[color].fill;
    stream.style.left = `${targetCenter - 2.5}px`;
    stream.style.top = `${to.top - frame.top - to.height * 0.06}px`;
    stream.style.height = `${to.height * (1.04 - (before * 0.84) / CAPACITY)}px`;
    const falling = stream.animate(
      [
        { opacity: 1, transform: "scaleY(0)", transformOrigin: "top" },
        { opacity: 1, transform: "scaleY(1)", transformOrigin: "top", offset: 0.3 },
        { opacity: 1, transform: "scaleY(1)", offset: 0.9 },
        { opacity: 0, transform: "scaleY(1)" },
      ],
      { duration: pourMs + 80, delay: POUR_DELAY_MS - 40 },
    );
    return () => {
      motion.cancel();
      liquid?.cancel();
      falling.cancel();
    };
    // Só uma jogada nova dispara a animação.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pourEvent]);

  // Vindo do menu com a página rolada, as garrafas de cima ficariam atrás do cabeçalho.
  useEffect(() => {
    const board = boardRef.current;
    if (board && board.getBoundingClientRect().top < 64) board.scrollIntoView({ block: "start" });
  }, []);

  useEffect(() => {
    if (!refused || !animated) return;
    cellsRef.current[refused.bottle]?.animate(
      [0, -4, 4, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 260 },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refused]);

  const columns = bottles.length <= 5 ? bottles.length : Math.ceil(bottles.length / 2);
  const rows = bottles.length <= 5 ? [0] : [0, columns];
  // Em duas fileiras, a altura da tela também limita: os botões precisam caber embaixo, acima do menu do celular.
  const byHeight = rows.length > 1 ? "max(34px, calc((100svh - 370px) / 6.6))" : "66px";
  const width = `min(66px, ${byHeight}, calc((100% - ${(columns - 1) * GAP}px) / ${columns}))`;

  return (
    <div ref={boardRef} role="group" aria-label={label} className="relative isolate flex w-full scroll-mt-16 flex-col gap-9 pb-2 pt-8 sm:gap-12 sm:pt-12">
      {rows.map((start) => (
        <div key={start} className="flex w-full justify-center" style={{ gap: GAP }}>
          {bottles.slice(start, start + columns).map((bottle, offset) => {
            const index = start + offset;
            const move = hint?.type === "move" ? hint.move : null;
            return (
              <div
                key={index}
                ref={(element) => {
                  cellsRef.current[index] = element;
                }}
                className="relative shrink-0"
                style={{ width }}
              >
                <BottleView
                  bottle={bottle}
                  label={bottleLabel(index, bottle)}
                  selected={selected === index}
                  hinted={move?.from === index ? "from" : move?.to === index ? "to" : null}
                  symbols={symbols}
                  animated={animated}
                  pouring={
                    pourEvent?.from === index
                      ? { role: "from", amount: pourEvent.amount }
                      : pourEvent?.to === index
                        ? { role: "to", amount: pourEvent.amount }
                        : null
                  }
                  onTap={() => onTap(index)}
                />
              </div>
            );
          })}
        </div>
      ))}
      <span ref={streamRef} aria-hidden="true" className="pointer-events-none absolute z-20 w-[5px] rounded-full opacity-0" />
    </div>
  );
}
