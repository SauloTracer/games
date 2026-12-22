"use client";

import { House, Keyboard, Settings, Share2 } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import {
  ActionButton,
  ActionGrid,
  BodyPortal,
  GameBody,
  GameFooter,
  GameHeader,
  GamePage,
  GameTag,
  HowToRow,
  KeyChip,
  PanelCard,
  PanelTitle,
  Stat,
  StatRow,
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { rankLabel } from "@/components/poker/components/poker-card";
import { PokerControls } from "@/components/poker/components/poker-controls";
import { PokerMenu } from "@/components/poker/components/poker-menu";
import { PokerRanking } from "@/components/poker/components/poker-ranking";
import { PokerSettingsPanel } from "@/components/poker/components/poker-settings-panel";
import { PokerTable } from "@/components/poker/components/poker-table";
import { handsRevealed, handsToNextLevel, HUMAN } from "@/components/poker/game/engine";
import { describeScore, scoreHand } from "@/components/poker/game/hands";
import type { PokerCard } from "@/components/poker/game/types";
import { usePokerGame } from "@/components/poker/hooks/use-poker-game";

const CPU_NAMES = ["Ana", "Beto", "Caio", "Duda", "Eva"];

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
}

export function PokerGame() {
  const { t } = useLanguage();
  const game = usePokerGame();
  const { settings, screen, state, options, record, canSkip, canDeal, nextHand, skipHand } = game;
  const over = state?.phase === "over";

  const playerName = (seat: number) => (seat === HUMAN ? t("poker.table.you") : CPU_NAMES[seat - 1]);

  const handName = useCallback(
    (cards: PokerCard[]) => {
      const { category, high, low } = describeScore(scoreHand(cards));
      return fill(t(`poker.handNames.${category}`), { high: rankLabel(high), low: rankLabel(low) });
    },
    [t],
  );

  // No celular o botão de jogar fica abaixo do topo: ao abrir a mesa, traz ela inteira para a tela.
  const matchRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (screen !== "playing" || !window.matchMedia("(max-width: 899px)").matches) return;
    matchRef.current?.scrollIntoView({ block: "start" });
  }, [screen]);

  // Espaço ou N seguem para a próxima mão, menos quando o foco está em outro controle.
  useEffect(() => {
    if (!canDeal && !canSkip) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || target?.closest("input, select, textarea, a, button, summary")) return;
      if (event.key === " " || event.key.toLowerCase() === "n") {
        event.preventDefault();
        if (canDeal) nextHand();
        else skipHand();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canDeal, canSkip, nextHand, skipHand]);

  const status = () => {
    if (!state) return "";
    if (state.result) {
      const { won, showdown } = state.result;
      return won
        .flatMap((amount, seat) => {
          if (!amount) return [];
          const who = seat === HUMAN ? "you" : "other";
          const hand = showdown ? handName([...state.players[seat].hole, ...state.board]) : "";
          return [fill(t(`poker.status.${who}${showdown ? "WonWith" : "Won"}`), { name: playerName(seat), amount, hand })];
        })
        .join(" ");
    }
    if (options) {
      return options.toCall ? fill(t("poker.status.yourTurnCall"), { amount: options.toCall }) : t("poker.status.yourTurn");
    }
    if (state.phase === "deal") return t(handsRevealed(state) ? "poker.status.allIn" : "poker.status.dealing");
    return fill(t("poker.status.thinking"), { name: playerName(state.turn ?? HUMAN) });
  };

  const placeText = state?.place ? fill(t("poker.result.place"), { place: state.place, total: state.players.length }) : "";
  const share = () => {
    const text = !over
      ? t("poker.share.invite")
      : state.place === 1
        ? fill(t("poker.share.win"), { count: state.players.length - 1 })
        : fill(t("poker.share.loss"), { place: state.place ?? 0, total: state.players.length });
    void game.shareResult(text, t("poker.share.copied"));
  };

  const nextLevel = state ? handsToNextLevel(state) : null;
  const difficulty = screen !== "menu" && state ? state.difficulty : settings.difficulty;
  const bigButton = "min-h-12 w-full rounded-xl bg-ink px-4 text-[15px] font-bold text-white transition hover:bg-ink-soft";

  return (
    <GamePage>
      <GameHeader ns="poker" title={t("poker.title")}>
        <GameTag ns="poker">{fill(t("poker.hud.cpuLevel"), { difficulty: t(`poker.difficulty.${difficulty}`) })}</GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <PokerSettingsPanel settings={settings} onBack={game.toggleSettings} onFieldChange={game.updateSettingsField} />
          ) : screen === "menu" || !state ? (
            <PokerMenu
              opponents={settings.opponents}
              difficulty={settings.difficulty}
              canResume={game.canResume}
              onOpponentsChange={(value) => game.updateSettingsField("opponents", value)}
              onDifficultyChange={(value) => game.updateSettingsField("difficulty", value)}
              onPlay={game.startGame}
              onResume={game.resumeGame}
              onSettings={game.toggleSettings}
            />
          ) : (
            <div ref={matchRef} className="flex w-full max-w-[720px] scroll-mt-[68px] flex-col gap-2 sm:gap-3">
              <PokerTable state={state} playerName={playerName} handName={handName} showHandName={settings.showHandName} />
              <p role="status" aria-live="polite" className="min-h-6 text-center text-[15px] font-semibold leading-6 text-ink">
                {status()}
              </p>
              <div className="min-h-12">
                {options ? (
                  <PokerControls
                    key={`${state.hand}-${state.street}-${state.currentBet}`}
                    state={state}
                    options={options}
                    onAction={game.play}
                  />
                ) : canDeal ? (
                  <button type="button" onClick={nextHand} className={bigButton}>
                    {t("poker.actions.nextHand")}
                  </button>
                ) : canSkip ? (
                  <button type="button" onClick={skipHand} className={bigButton}>
                    {t("poker.actions.skip")}
                  </button>
                ) : over ? (
                  <button type="button" onClick={game.startGame} className={bigButton}>
                    {t("poker.result.retry")}
                  </button>
                ) : null}
              </div>
            </div>
          )
        }
        panel={
          <PanelCard>
            {state && screen !== "menu" ? (
              <div className="flex flex-col gap-1">
                <StatRow>
                  <Stat label={t("poker.panel.blinds")} value={`${state.smallBlind}/${state.bigBlind}`} />
                  <Stat label={t("poker.panel.hand")} value={state.hand} align="end" />
                </StatRow>
                <p className="text-sm text-muted">
                  {nextLevel ? fill(t(nextLevel === 1 ? "poker.panel.nextLevelOne" : "poker.panel.nextLevel"), { count: nextLevel }) : t("poker.panel.fixedLevel")}
                </p>
              </div>
            ) : null}

            <div className="flex flex-col gap-1 rounded-xl bg-poker-soft p-3 text-sm font-semibold text-poker-ink">
              <PanelTitle>{t("poker.records.title")}</PanelTitle>
              <p>{fill(t("poker.records.summary"), { wins: record.wins, losses: record.losses })}</p>
              <p>{fill(t("poker.records.bestStreak"), { value: record.bestStreak })}</p>
              <p>{fill(t("poker.records.biggestPot"), { value: record.biggestPot })}</p>
            </div>

            <PokerRanking />

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("poker.layout.settings")}
                onClick={game.toggleSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("poker.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("poker.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            {game.statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-poker-ink" role="status">
                {game.statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="poker" articleSlug="historia-do-poker">
            <HowToRow text={t("poker.help.line1")} />
            <HowToRow text={t("poker.help.line2")} />
            <HowToRow text={t("poker.help.line3")} />
            <HowToRow text={t("poker.help.line4")} />
            <HowToRow text={t("poker.help.line5")} />
            <HowToRow text={t("poker.help.line6")} />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />F
                  </KeyChip>
                  <KeyChip>C</KeyChip>
                  <KeyChip>R</KeyChip>
                  <KeyChip>{t("poker.help.space")}</KeyChip>
                </>
              }
              text={t("poker.help.keyboard")}
            />
            <HowToRow text={t("poker.menu.noMoney")} />
          </GameFooter>
        }
      />

      {game.resultOpen && screen === "playing" && state && over ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="poker-result-title"
              className="max-h-full w-full max-w-md overflow-y-auto rounded-[20px] bg-surface p-6 shadow-card"
            >
              <h2 id="poker-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {state.place === 1 ? t("poker.result.win") : t("poker.result.loss")}
              </h2>
              <p className="mt-2 text-center text-base font-semibold text-poker-ink">{placeText}</p>
              <p className="mt-2 text-center text-sm leading-6 text-muted">{status()}</p>
              <p className="text-center text-sm leading-6 text-muted">{fill(t("poker.result.hands"), { value: state.hand })}</p>
              <div className="mt-6 grid gap-2">
                <button type="button" autoFocus onClick={game.startGame} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("poker.result.retry")}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={game.closeResult} className="min-h-12 rounded-xl bg-chip px-3 py-3 font-semibold text-ink">
                    {t("poker.result.review")}
                  </button>
                  <button type="button" onClick={share} className="min-h-12 rounded-xl bg-chip px-3 py-3 font-semibold text-ink">
                    {t("poker.layout.share")}
                  </button>
                </div>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
                  {t("poker.result.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
