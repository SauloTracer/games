import { cardValue, handTotal, legalActions } from "@/components/blackjack/game/engine";
import type { BlackjackAction, BlackjackState } from "@/components/blackjack/game/types";

/**
 * Estratégia básica (tabela clássica de vários baralhos, com dobra depois de dividir):
 * a jogada de menor perda no longo prazo olhando só a própria mão e a carta aberta do crupiê.
 */
export function basicStrategy(state: BlackjackState): BlackjackAction | null {
  const legal = legalActions(state);
  if (!legal.length) return null;
  const { cards } = state.hands[state.active];
  const { total, soft } = handTotal(cards);
  const up = cardValue(state.dealer[0]);
  const h17 = state.rules.hitSoft17;
  const can = (action: BlackjackAction) => legal.includes(action);
  const between = (low: number, high: number) => up >= low && up <= high;

  const pair = can("split") ? cardValue(cards[0]) : 0;

  if (can("surrender") && !soft) {
    if (total === 16 && pair !== 8 && up >= 9) return "surrender";
    if (total === 15 && (up === 10 || (h17 && up === 11))) return "surrender";
    if (h17 && up === 11 && (total === 17 || pair === 8)) return "surrender";
  }

  if (
    pair === 11 ||
    pair === 8 ||
    (pair === 9 && between(2, 9) && up !== 7) ||
    ((pair === 7 || pair === 3 || pair === 2) && between(2, 7)) ||
    (pair === 6 && between(2, 6)) ||
    (pair === 4 && between(5, 6))
  ) {
    return "split";
  }

  if (soft) {
    const double =
      (total === 19 && h17 && up === 6) ||
      (total === 18 && between(h17 ? 2 : 3, 6)) ||
      (total === 17 && between(3, 6)) ||
      ((total === 15 || total === 16) && between(4, 6)) ||
      ((total === 13 || total === 14) && between(5, 6));
    if (double && can("double")) return "double";
    return total >= 19 || (total === 18 && up <= 8) ? "stand" : "hit";
  }

  const double = (total === 11 && (h17 || up <= 10)) || (total === 10 && up <= 9) || (total === 9 && between(3, 6));
  if (double && can("double")) return "double";
  if (total >= 17 || (total >= 13 && up <= 6) || (total === 12 && between(4, 6))) return "stand";
  return "hit";
}
