"use client";

import { ChipIcon, PokerCardBack, PokerCardFace, PokerCardSlot, rankLabel } from "@/components/poker/components/poker-card";
import { HUMAN, inHand, potTotal, showsCards } from "@/components/poker/game/engine";
import { bestFive, sameCard, scoreHand } from "@/components/poker/game/hands";
import type { PokerCard, PokerState } from "@/components/poker/game/types";
import { useLanguage } from "@/components/language-provider";

/**
 * Lugar de cada adversário na grade de três colunas, em sentido horário a partir da
 * esquerda da pessoa. A primeira linha é o fundo da mesa; a segunda, as laterais.
 */
const SPOTS: Record<number, string[]> = {
  1: ["col-start-2 row-start-1"],
  2: ["col-start-1 row-start-1", "col-start-3 row-start-1"],
  3: ["col-start-1 row-start-1", "col-start-2 row-start-1", "col-start-3 row-start-1"],
  4: ["col-start-1 row-start-2", "col-start-1 row-start-1", "col-start-3 row-start-1", "col-start-3 row-start-2"],
  5: [
    "col-start-1 row-start-2",
    "col-start-1 row-start-1",
    "col-start-2 row-start-1",
    "col-start-3 row-start-1",
    "col-start-3 row-start-2",
  ],
};

type PokerTableProps = {
  state: PokerState;
  playerName: (seat: number) => string;
  handName: (cards: PokerCard[]) => string;
  showHandName: boolean;
};

export function PokerTable({ state, playerName, handName, showHandName }: PokerTableProps) {
  const { t } = useLanguage();
  const { players, board, result } = state;
  const human = players[HUMAN];
  const spots = SPOTS[players.length - 1];
  const crowded = players.length > 4;

  // Destaca as cinco cartas de quem levou o pote principal (ou da pessoa, se ela ganhou algo).
  const winner = result?.showdown ? (result.won[HUMAN] > 0 ? HUMAN : result.pots[0].winners[0]) : null;
  const winning = winner === null ? [] : bestFive([...players[winner].hole, ...board]);
  const winningScore = winner === null ? 0 : scoreHand(winning);
  const isWinning = (card: PokerCard) => winning.some((other) => sameCard(card, other));
  /** Em empate, a mão dividida também vence, com cartas próprias. */
  const tied = (seat: number) => winner !== null && showsCards(state, seat) && scoreHand([...players[seat].hole, ...board]) === winningScore;
  const holeWins = (seat: number, card: PokerCard) =>
    tied(seat) && bestFive([...players[seat].hole, ...board]).some((other) => sameCard(card, other));

  const cardLabel = (card: PokerCard) =>
    t("poker.table.card").replace("{rank}", rankLabel(card.rank)).replace("{suit}", t(`poker.suits.${card.suit}`));

  const moveText = (seat: number) => {
    const player = players[seat];
    if (player.out && !result?.busted.includes(seat)) return t("poker.move.out");
    if (result) {
      if (result.won[seat] > 0) return `+${result.won[seat]}`;
      if (result.busted.includes(seat)) return t("poker.move.out");
    }
    if (player.folded) return t("poker.move.fold");
    if (player.stack === 0) return t("poker.move.allIn");
    return player.lastMove ? t(`poker.move.${player.lastMove}`) : "";
  };

  const dealer = (
    <span
      title={t("poker.table.dealer")}
      aria-label={t("poker.table.dealer")}
      role="img"
      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFD15C] text-[11px] font-extrabold text-ink"
    >
      D
    </span>
  );

  const bet = (amount: number) => (
    <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold tabular-nums text-white">
      <ChipIcon className="h-3.5 w-3.5 max-[359px]:hidden" />
      <span className="sr-only">{t("poker.table.bet")} </span>
      {amount}
    </span>
  );

  const seatTone = (seat: number) =>
    result?.won[seat]
      ? "border-[#FFD15C] bg-[#FFF4D2] text-ink"
      : state.turn === seat
        ? "border-[#FFD15C] bg-white text-ink"
        : "border-transparent bg-white/90 text-ink";

  const humanCards = human.hole.length === 2 ? human.hole : [];

  return (
    <section
      aria-label={t("poker.table.label")}
      className="relative w-full rounded-[36px] border-[6px] border-poker-ink bg-poker p-2 shadow-[inset_0_0_60px_rgba(0,0,0,0.28)] sm:rounded-[72px] sm:border-[10px] sm:p-5"
    >
      <div className="grid grid-cols-3 gap-x-1.5 gap-y-2 sm:gap-x-4 sm:gap-y-3">
        {spots.map((spot, index) => {
          const seat = index + 1;
          const player = players[seat];
          const open = showsCards(state, seat);
          const faded = player.folded || (player.out && !player.hole.length);
          return (
            <div
              key={seat}
              className={`flex min-w-0 flex-col items-center ${spot}`}
              aria-current={state.turn === seat ? "true" : undefined}
            >
              <div className={`flex h-[49px] items-end gap-0.5 text-[34px] sm:h-[69px] sm:text-[48px] ${faded ? "opacity-0" : ""}`}>
                {player.hole.map((card, cardIndex) =>
                  open ? (
                    <PokerCardFace
                      key={cardIndex}
                      card={card}
                      label={cardLabel(card)}
                      highlighted={holeWins(seat, card)}
                      dimmed={winner !== null && !holeWins(seat, card)}
                    />
                  ) : player.folded ? null : (
                    <PokerCardBack key={cardIndex} />
                  ),
                )}
              </div>
              <div
                className={`relative -mt-1.5 w-full max-w-[136px] rounded-xl border-2 px-1.5 py-1 text-center shadow-sm sm:-mt-2.5 sm:py-1.5 ${seatTone(seat)} ${
                  faded ? "opacity-60" : ""
                }`}
              >
                <p className="flex items-center justify-center gap-1 text-[13px] font-bold leading-tight sm:text-sm">
                  {state.button === seat ? dealer : null}
                  <span className="truncate">{playerName(seat)}</span>
                </p>
                <p className="text-[13px] font-extrabold tabular-nums leading-tight sm:text-base">{player.stack}</p>
              </div>
              <p className="mt-1 flex h-4 max-w-full items-center justify-center gap-1.5 text-xs font-semibold leading-none text-white">
                <span className="truncate">{moveText(seat)}</span>
                {player.bet > 0 && !result ? bet(player.bet) : null}
              </p>
              {open && (board.length >= 3 || result) ? (
                <p className="mt-0.5 max-w-full text-center text-[11px] font-semibold leading-tight text-white/90 sm:text-xs">
                  {handName([...player.hole, ...board])}
                </p>
              ) : null}
            </div>
          );
        })}
        <div
          className={
            crowded
              ? "col-start-2 row-start-2 flex items-center justify-center"
              : "col-span-3 col-start-1 row-start-2 flex items-center justify-center"
          }
        >
          <p className="flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-sm font-bold tabular-nums text-white sm:text-base">
            <ChipIcon className={crowded ? "h-4 w-4 max-[479px]:hidden" : "h-4 w-4"} />
            <span className="whitespace-nowrap">
              {t("poker.table.pot")} {result ? result.pots.reduce((sum, pot) => sum + pot.amount, 0) : potTotal(state)}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-2 flex justify-center gap-1.5 text-[min(50px,13.2vw)] sm:mt-3 sm:gap-2.5 sm:text-[72px]" role="group" aria-label={t("poker.table.board")}>
        {Array.from({ length: 5 }, (_, index) => {
          const card = board[index];
          return card ? (
            <PokerCardFace
              key={index}
              card={card}
              label={cardLabel(card)}
              highlighted={isWinning(card)}
              dimmed={winner !== null && !isWinning(card)}
            />
          ) : (
            <PokerCardSlot key={index} />
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-center gap-3 sm:mt-4 sm:gap-5" role="group" aria-label={playerName(HUMAN)}>
        <div className={`flex gap-1.5 text-[min(54px,14vw)] sm:text-[76px] ${human.folded ? "opacity-45" : ""}`}>
          {humanCards.map((card, index) => (
            <PokerCardFace
              key={index}
              card={card}
              label={cardLabel(card)}
              highlighted={holeWins(HUMAN, card)}
              dimmed={winner !== null && !human.folded && !holeWins(HUMAN, card)}
            />
          ))}
        </div>
        <div className="flex w-[150px] min-w-0 flex-col items-start gap-1 sm:w-[190px]">
          <div className={`w-full rounded-xl border-2 px-2.5 py-1 sm:py-1.5 ${seatTone(HUMAN)}`}>
            <p className="flex items-center gap-1 text-sm font-bold leading-tight">
              {state.button === HUMAN ? dealer : null}
              {playerName(HUMAN)}
            </p>
            <p className="text-base font-extrabold tabular-nums leading-tight sm:text-lg">{human.stack}</p>
          </div>
          <p className="flex h-4 items-center gap-1.5 text-xs font-semibold leading-none text-white">
            <span>{moveText(HUMAN)}</span>
            {human.bet > 0 && !result ? bet(human.bet) : null}
          </p>
          {humanCards.length && (showHandName || result?.showdown) && (inHand(human) || (human.out && !human.folded)) ? (
            <p className="text-xs font-bold leading-tight text-[#FFE39A] sm:text-sm">{handName([...humanCards, ...board])}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
