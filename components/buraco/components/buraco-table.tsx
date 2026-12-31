"use client";

import { ArrowDownToLine, ArrowDownUp, Layers, RefreshCw, Trash2, Undo2 } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BuracoCard, CARD_RATIO, CardBack, CardFan } from "@/components/buraco/components/buraco-card";
import { canastaKind, canRefuse, canUndo, roundScore, sortHand, teamOf } from "@/components/buraco/game/engine";
import type { BuracoSort, BuracoState, Card, Meld, Seat, Team } from "@/components/buraco/game/types";
import { useLanguage } from "@/components/language-provider";

type BuracoTableProps = {
  state: BuracoState;
  selected: Card[];
  myTurn: boolean;
  sort: BuracoSort;
  status: string;
  hint: string;
  hintIsError: boolean;
  seatName: (seat: Seat) => string;
  cardName: (card: Card) => string;
  onToggleCard: (card: Card) => void;
  onDraw: () => void;
  onTakePile: () => void;
  onLayDown: () => void;
  onAddTo: (meld: number) => void;
  onDiscard: () => void;
  onUndo: () => void;
  onRefuse: () => void;
  onSort: () => void;
};

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function BuracoTable(props: BuracoTableProps) {
  const { state, selected, myTurn, sort, seatName, cardName } = props;
  const { t } = useLanguage();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // O botão de jogar fica no fim do menu; no celular a mesa abriria já rolada para baixo.
  useEffect(() => {
    if (rootRef.current && rootRef.current.getBoundingClientRect().top < 60) rootRef.current.scrollIntoView({ block: "start" });
  }, []);

  const small = width < 560;
  const meldWidth = small ? 32 : 42;
  const pileWidth = small ? 44 : 56;
  const over = state.phase === "over";
  const drawing = myTurn && state.phase === "draw";
  const playing = myTurn && state.phase === "play";
  const canDropOnPile = playing && selected.length === 1;

  const teamArea = (team: Team) => {
    const score = roundScore(state, team);
    const ours = team === 0;
    const title = t(`buraco.table.${ours ? (state.mode === "solo" ? "myMelds" : "ourMelds") : state.mode === "solo" ? "cpuMelds" : "theirMelds"}`);
    return (
      <section aria-label={title} className={`rounded-2xl border p-2.5 ${ours ? "border-buraco/40 bg-buraco-soft/50" : "border-line bg-ground"}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs font-bold text-subtle">
          <h2 className="uppercase tracking-[0.06em]">{title}</h2>
          <p className="tabular-nums">
            {t("buraco.table.points").replace("{value}", String(score.cards + score.canastas))}
            {" · "}
            {t(`buraco.table.${["mortoPending", "mortoTaken", "mortosTaken"][state.mortosTaken[team]]}`)}
          </p>
        </div>
        <div className="mt-2 flex flex-wrap items-start gap-x-2.5 gap-y-2" style={{ minHeight: meldWidth * CARD_RATIO }}>
          {state.melds[team].length === 0 ? <p className="self-center text-sm text-muted">{t("buraco.table.empty")}</p> : null}
          {state.melds[team].map((meld, index) => (
            <MeldView
              key={meld.cards[0] + "-" + index}
              meld={meld}
              width={Math.min(meldWidth, (width - 24) / (1 + 0.46 * (meld.cards.length - 1)))}
              state={state}
              label={meld.cards.map(cardName).join(", ")}
              onClick={ours && playing && selected.length > 0 ? () => props.onAddTo(index) : undefined}
            />
          ))}
        </div>
      </section>
    );
  };

  return (
    <div ref={rootRef} className="scroll-mt-20 flex w-full min-w-0 flex-col gap-2.5">
      <ul className={`grid gap-1.5 ${state.hands.length === 4 ? "grid-cols-4" : "grid-cols-2"}`} aria-label={t("buraco.table.players")}>
        {state.hands.map((hand, seat) => {
          const current = seat === state.turn && !over;
          return (
            <li
              key={seat}
              aria-current={current ? "true" : undefined}
              className={`min-w-0 rounded-xl border-2 px-2 py-1.5 ${
                current ? "border-ink bg-surface" : teamOf(seat) === 0 ? "border-transparent bg-buraco-soft" : "border-transparent bg-chip"
              }`}
            >
              <span className="block truncate text-[13px] font-bold leading-tight text-ink">{seatName(seat)}</span>
              <span className="flex items-center gap-1 text-xs font-semibold tabular-nums text-muted">
                <CardBack width={11} />
                <span aria-label={t("buraco.table.handCount").replace("{count}", String(hand.length))}>{hand.length}</span>
              </span>
            </li>
          );
        })}
      </ul>

      {teamArea(1)}

      <div className="flex items-end gap-3">
        <div className="flex shrink-0 items-end gap-2.5">
          <PileButton
            label={t("buraco.table.stock")}
            count={state.stock.length}
            onClick={drawing ? props.onDraw : undefined}
            active={drawing}
          >
            {state.stock.length ? <CardBack width={pileWidth} /> : <EmptyPile width={pileWidth} />}
          </PileButton>
          <div className="flex flex-col items-center gap-1">
            <span className="flex">
              {state.mortos.length ? (
                state.mortos.map((_, index) => <CardBack key={index} width={pileWidth * 0.62} className={index ? "-ml-4" : ""} />)
              ) : (
                <EmptyPile width={pileWidth * 0.62} />
              )}
            </span>
            <span className="text-xs font-semibold text-muted">
              {t("buraco.table.mortos")} <span className="tabular-nums">{state.mortos.length}</span>
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <PileButton
            label={t("buraco.table.pile")}
            count={state.pile.length}
            onClick={drawing && state.pile.length ? props.onTakePile : canDropOnPile ? props.onDiscard : undefined}
            active={canDropOnPile || (drawing && state.pile.length > 0 && !state.pileBlocked)}
            description={
              state.pile.length ? (state.rules.pileVisible ? state.pile : state.pile.slice(-1)).map(cardName).join(", ") : t("buraco.table.pileEmpty")
            }
          >
            {state.pile.length === 0 ? (
              <EmptyPile width={pileWidth} />
            ) : state.rules.pileVisible ? (
              <CardFan
                cards={state.pile}
                width={pileWidth}
                step={Math.min(0.46, (width - pileWidth * 3.4 - 40) / pileWidth / Math.max(1, state.pile.length - 1))}
              />
            ) : (
              <span className="relative block" style={{ paddingLeft: Math.min(4, state.pile.length - 1) * 3 }}>
                {Array.from({ length: Math.min(4, state.pile.length - 1) }, (_, index) => (
                  <span key={index} className="absolute top-0" style={{ left: index * 3 }}>
                    <CardBack width={pileWidth} />
                  </span>
                ))}
                <BuracoCard card={state.pile[state.pile.length - 1]} width={pileWidth} style={{ position: "relative" }} />
              </span>
            )}
          </PileButton>
        </div>
      </div>

      {teamArea(0)}

      {/* A mão acompanha a rolagem: a mesa cresce, mas as cartas e os botões ficam sempre à mão. */}
      <div className="sticky bottom-[78px] z-10 -mx-3 rounded-2xl border border-line bg-surface p-3 shadow-card sm:mx-0 min-[900px]:bottom-2">
        <div className="flex items-start gap-2" role="status" aria-live="polite">
          <div className="min-h-[42px] min-w-0 flex-1">
            <p className="font-display text-base font-extrabold leading-tight text-ink">{props.status}</p>
            <p className={`text-[13px] font-medium leading-snug ${props.hintIsError ? "font-bold text-buraco-ink" : "text-muted"}`}>{props.hint}</p>
          </div>
          <button
            type="button"
            onClick={props.onSort}
            className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-line-strong px-3 text-[13px] font-semibold text-ink hover:bg-chip ${focusRing}`}
          >
            <ArrowDownUp size={16} aria-hidden="true" />
            {t(`buraco.sort.${sort}`)}
          </button>
        </div>

        <Hand
          cards={state.hands[0]}
          sort={sort}
          width={width - (small ? 2 : 26)}
          small={small}
          selected={selected}
          fresh={state.turn === 0 ? state.fresh : []}
          cardName={cardName}
          label={t("buraco.table.hand")}
          onToggle={props.onToggleCard}
        />

        <div className={`mt-2.5 grid gap-2 ${drawing ? "grid-cols-2" : "grid-cols-3"}`}>
          {drawing ? (
            <>
              <TableButton primary onClick={props.onDraw} icon={<Layers size={18} />} label={t("buraco.actions.draw")} />
              <TableButton
                primary={false}
                onClick={props.onTakePile}
                disabled={!state.pile.length || state.pileBlocked}
                icon={<ArrowDownToLine size={18} />}
                label={t("buraco.actions.takePile")}
              />
            </>
          ) : (
            <>
              <TableButton
                primary
                onClick={props.onLayDown}
                disabled={!playing || !selected.length}
                icon={<ArrowDownToLine size={18} className="rotate-180" />}
                label={t("buraco.actions.meld")}
              />
              <TableButton
                primary
                onClick={props.onDiscard}
                disabled={!canDropOnPile}
                icon={<Trash2 size={18} />}
                label={t("buraco.actions.discard")}
              />
              {playing && canRefuse(state) ? (
                <TableButton primary={false} onClick={props.onRefuse} icon={<RefreshCw size={18} />} label={t("buraco.actions.refuse")} />
              ) : (
                <TableButton
                  primary={false}
                  onClick={props.onUndo}
                  disabled={!playing || !canUndo(state)}
                  icon={<Undo2 size={18} />}
                  label={t("buraco.actions.undo")}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyPile({ width }: { width: number }) {
  return (
    <span
      aria-hidden="true"
      className="block border-2 border-dashed border-line-strong bg-chip/60"
      style={{ width, height: width * CARD_RATIO, borderRadius: width * 0.11 }}
    />
  );
}

function PileButton({
  label,
  count,
  description,
  active,
  onClick,
  children,
}: {
  label: string;
  count: number;
  description?: string;
  active: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-disabled={!onClick}
      aria-label={`${label}: ${count}${description ? `. ${description}` : ""}`}
      className={`flex max-w-full flex-col items-start gap-1 rounded-xl text-left ${focusRing} ${onClick ? "cursor-pointer" : "cursor-default"}`}
      style={{ touchAction: "manipulation" }}
    >
      <span className={`block rounded-lg ${active ? "ring-[3px] ring-buraco ring-offset-2 ring-offset-surface" : ""}`}>{children}</span>
      <span className="text-xs font-semibold text-muted">
        {label} <span className="tabular-nums">{count}</span>
      </span>
    </button>
  );
}

function MeldView({
  meld,
  width,
  state,
  label,
  onClick,
}: {
  meld: Meld;
  width: number;
  state: BuracoState;
  label: string;
  onClick?: () => void;
}) {
  const { t } = useLanguage();
  const kind = canastaKind(meld, state.rules);
  const content = (
    <>
      <CardFan cards={meld.cards} width={width} wild={meld.wild} fresh={state.fresh} />
      {kind ? (
        <span
          className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-[11px] font-bold leading-none ${
            kind === "dirty" ? "bg-chip text-ink" : "bg-buraco text-white"
          }`}
        >
          {t(`buraco.canasta.${kind}`)}
        </span>
      ) : null}
    </>
  );
  const name = kind ? `${t(`buraco.canasta.${kind}`)}: ${label}` : label;
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("buraco.table.addTo").replace("{cards}", name)}
      className={`block rounded-lg text-left ring-2 ring-buraco/60 ring-offset-2 ring-offset-surface transition hover:ring-buraco ${focusRing}`}
      style={{ touchAction: "manipulation" }}
    >
      {content}
    </button>
  ) : (
    <div role="img" aria-label={name}>
      {content}
    </div>
  );
}

function Hand({
  cards,
  sort,
  width,
  small,
  selected,
  fresh,
  cardName,
  label,
  onToggle,
}: {
  cards: Card[];
  sort: BuracoSort;
  width: number;
  small: boolean;
  selected: Card[];
  fresh: Card[];
  cardName: (card: Card) => string;
  label: string;
  onToggle: (card: Card) => void;
}) {
  const sorted = useMemo(() => sortHand(cards, sort), [cards, sort]);
  const cardWidth = small ? 48 : 62;
  // Quantas cabem por linha sem esconder valor e naipe; o que passar disso vai para outra linha.
  const perRow = Math.max(1, Math.floor((width - cardWidth) / (cardWidth * 0.55)) + 1);
  const rows = Math.max(1, Math.ceil(sorted.length / perRow));
  const size = Math.ceil(sorted.length / rows);
  const step = Math.min(cardWidth * 0.86, (width - cardWidth) / Math.max(1, size - 1));
  if (width <= 0) return <div style={{ height: cardWidth * CARD_RATIO + 14 }} />;
  return (
    <div role="group" aria-label={label} className="mt-1" style={{ minHeight: cardWidth * CARD_RATIO + 14 }}>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex justify-center" style={{ marginTop: row ? -cardWidth * CARD_RATIO * 0.36 : 0, paddingTop: 14 }}>
          {sorted.slice(row * size, (row + 1) * size).map((card, index) => {
            const active = selected.includes(card);
            return (
              <button
                key={card}
                type="button"
                aria-pressed={active}
                aria-label={cardName(card)}
                onClick={() => onToggle(card)}
                className={`relative block rounded-lg transition-transform focus-visible:z-10 ${focusRing}`}
                style={{
                  marginLeft: index ? step - cardWidth : 0,
                  transform: active ? "translateY(-12px)" : undefined,
                  touchAction: "manipulation",
                }}
              >
                <BuracoCard
                  card={card}
                  width={cardWidth}
                  fresh={fresh.includes(card)}
                  style={active ? { boxShadow: "inset 0 0 0 2.5px #16233F" } : undefined}
                />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function TableButton({
  primary,
  icon,
  label,
  onClick,
  disabled = false,
}: {
  primary: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-12 min-w-0 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-bold leading-tight transition disabled:cursor-not-allowed disabled:opacity-45 ${focusRing} ${
        primary ? "bg-buraco text-white hover:brightness-95" : "border border-line-strong bg-surface text-ink hover:bg-chip"
      }`}
      style={{ touchAction: "manipulation" }}
    >
      <span aria-hidden="true" className="shrink-0 max-[359px]:hidden">
        {icon}
      </span>
      {label}
    </button>
  );
}
