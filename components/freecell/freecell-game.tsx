"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { House, Lightbulb, Mouse, RotateCcw, Settings, Share2, Undo2 } from "lucide-react";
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
  PrimaryButton,
  Stat,
  StatRow,
} from "@/components/game-layout";
import { FreecellBoard } from "@/components/freecell/components/freecell-board";
import { FreecellMenu } from "@/components/freecell/components/freecell-menu";
import { FreecellSettingsPanel } from "@/components/freecell/components/freecell-settings-panel";
import type { Card } from "@/components/freecell/game/types";
import { useFreecellGame } from "@/components/freecell/hooks/use-freecell-game";
import { useLanguage } from "@/components/language-provider";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function FreecellGame() {
  const { t } = useLanguage();
  const {
    settings,
    screen,
    game,
    elapsedSeconds,
    record,
    lastResult,
    hasSavedGame,
    hint,
    status,
    preparing,
    canUndo,
    autoCompleting,
    stuck,
    startGame,
    restartDeal,
    continueGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    tryMove,
    autoMove,
    undo,
    showHint,
    shareResult,
  } = useFreecellGame();

  const none = t("freecell.records.none");
  const stats = [
    t("freecell.records.wins").replace("{wins}", String(record.wins)).replace("{played}", String(record.played)),
    t("freecell.records.bestTime").replace("{value}", record.bestTimeSeconds === null ? none : formatTime(record.bestTimeSeconds)),
    t("freecell.records.bestMoves").replace("{value}", record.bestMoves === null ? none : String(record.bestMoves)),
  ];

  const labels = useMemo(
    () => ({
      card: (card: Card) =>
        t("solitaire.cards.label")
          .replace("{rank}", t(`solitaire.cards.ranks.${card.rank}`))
          .replace("{suit}", t(`solitaire.cards.suits.${card.suit}`)),
      column: (index: number) => t("freecell.board.column").replace("{n}", String(index)),
      cell: (index: number) => t("freecell.board.cell").replace("{n}", String(index)),
      foundation: t("freecell.board.foundation"),
      cells: t("freecell.board.cells"),
      foundations: t("freecell.board.foundations"),
    }),
    [t],
  );

  const inGame = screen === "playing" || screen === "victory";
  const dealLabel = t("freecell.hud.deal").replace("{value}", String(game.deal));

  const share = useCallback(() => {
    // Com uma partida na mesa, o convite é para ela; no menu, vale a última vencida.
    const playing = screen === "playing" || (screen === "settings" && game.moves > 0);
    if (playing) {
      void shareResult(t("freecell.share.challenge").replace("{deal}", String(game.deal)), game.deal);
    } else if (lastResult) {
      const text = t("freecell.share.message")
        .replace("{deal}", String(lastResult.deal))
        .replace("{time}", formatTime(lastResult.elapsedSeconds))
        .replace("{moves}", String(lastResult.moves));
      void shareResult(text, lastResult.deal);
    } else {
      void shareResult(t("freecell.share.invite"), null);
    }
  }, [game.deal, game.moves, lastResult, screen, shareResult, t]);

  const message = status
    ? t(`freecell.status.${status.kind}`).replace("{n}", status.kind === "tooMany" ? String(status.limit) : "")
    : stuck
      ? t("freecell.status.stuck")
      : preparing
        ? t("freecell.status.preparing")
        : "";

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const foundationCount = game.foundations.reduce((total, pile) => total + pile.length, 0);

  const toolButtonClass =
    "inline-flex h-11 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3 text-sm font-semibold text-ink transition hover:bg-chip disabled:cursor-not-allowed disabled:opacity-40";
  const hintDisabled = screen !== "playing" || autoCompleting || status?.kind === "thinking";

  return (
    <GamePage>
      <GameHeader ns="freecell" title={t("freecell.title")}>
        {inGame ? <GameTag ns="freecell">{dealLabel}</GameTag> : null}
        <GameTag ns="freecell" muted>
          {settings.soundEnabled ? t("freecell.settings.soundOn") : t("freecell.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <FreecellMenu
              subtitle={t("freecell.menu.subtitle")}
              tagline={t("freecell.menu.tagline")}
              playLabel={t("freecell.menu.play")}
              continueLabel={t("freecell.menu.continue")}
              settingsLabel={t("freecell.layout.settings")}
              shareLabel={t("freecell.layout.share")}
              stats={stats}
              canContinue={hasSavedGame}
              preparing={preparing}
              dealLabel={t("freecell.menu.deal")}
              dealHint={t("freecell.menu.dealHint")}
              dealOpenLabel={t("freecell.menu.dealOpen")}
              message={message}
              onPlay={() => void startGame()}
              onOpenDeal={(deal) => void startGame(deal)}
              onContinue={() => void continueGame()}
              onSettings={openSettings}
              onShare={share}
            />
          ) : screen === "settings" ? (
            <FreecellSettingsPanel
              title={t("freecell.layout.settings")}
              backLabel={t("freecell.settings.back")}
              options={[
                { field: "autoFoundation", label: t("freecell.settings.autoFoundation"), hint: t("freecell.settings.autoFoundationHint") },
                { field: "tapToMove", label: t("freecell.settings.tapToMove") },
                { field: "soundEnabled", label: t("freecell.settings.sound") },
              ]}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <div className="flex w-full max-w-[840px] flex-col gap-3">
              {/* No celular o painel fica longe, embaixo do tabuleiro: o essencial vem para cá. */}
              <div className="flex items-center justify-between gap-2 min-[900px]:hidden">
                <p className="font-display text-lg font-extrabold tabular-nums text-ink">
                  {formatTime(elapsedSeconds)}
                  <span className="ml-2 text-sm font-semibold text-muted">
                    {t("freecell.hud.moves").replace("{value}", String(game.moves))}
                  </span>
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={undo} disabled={!canUndo} className={toolButtonClass}>
                    <Undo2 size={18} aria-hidden="true" />
                    {t("freecell.layout.undo")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void showHint()}
                    disabled={hintDisabled}
                    aria-label={t("freecell.layout.hint")}
                    className={toolButtonClass}
                  >
                    <Lightbulb size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <FreecellBoard game={game} hint={hint} tapToMove={settings.tapToMove} labels={labels} onMove={tryMove} onAutoMove={autoMove} />
              {/* Altura reservada: o aviso não empurra o resto da página quando aparece. */}
              <p className="min-h-12 text-sm font-semibold leading-6 text-freecell-ink" role="status">
                {message}
              </p>
            </div>
          )
        }
        panel={
          <PanelCard>
            <StatRow>
              <Stat label={t("freecell.layout.time")} value={formatTime(elapsedSeconds)} />
              <Stat label={t("freecell.layout.moves")} value={game.moves} align="end" />
            </StatRow>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("freecell.layout.progress")}</PanelTitle>
              <div className="h-2 overflow-hidden rounded-full bg-surface">
                <div className="h-full rounded-full bg-freecell transition-all" style={{ width: `${(foundationCount / 52) * 100}%` }} />
              </div>
              <p className="text-sm font-semibold text-ink">{t("freecell.layout.cardsHome").replace("{count}", String(foundationCount))}</p>
            </div>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("freecell.records.title")}</PanelTitle>
              {stats.map((stat) => (
                <p key={stat} className="text-sm font-semibold text-ink">
                  {stat}
                </p>
              ))}
            </div>

            <ActionGrid cols={3}>
              <ActionButton icon={<Undo2 size={20} />} label={t("freecell.layout.undo")} onClick={undo} disabled={!canUndo} />
              <ActionButton icon={<Lightbulb size={20} />} label={t("freecell.layout.hint")} onClick={() => void showHint()} disabled={hintDisabled} />
              <ActionButton
                icon={<RotateCcw size={20} />}
                label={t("freecell.layout.restart")}
                title={t("freecell.layout.restartTitle")}
                onClick={restartDeal}
                disabled={!inGame || game.moves === 0}
              />
              <ActionButton
                icon={<Settings size={20} />}
                label={t("freecell.layout.settings")}
                onClick={openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("freecell.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("freecell.layout.menu")} onClick={goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={() => void startGame()} disabled={preparing}>
              {t("freecell.menu.play")}
            </PrimaryButton>
          </PanelCard>
        }
        below={
          <GameFooter ns="freecell" articleSlug="historia-do-freecell">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("freecell.layout.keyDrag")}
                  </KeyChip>
                  <KeyChip>{t("freecell.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("freecell.help.controls")}
            />
            <HowToRow text={t("freecell.help.goal")} />
            <HowToRow text={t("freecell.help.columns")} />
            <HowToRow text={t("freecell.help.cells")} />
            <HowToRow text={t("freecell.help.sequences")} />
            <HowToRow text={t("freecell.help.solvable")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="freecell-victory" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="freecell-victory" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("freecell.victory.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {t("freecell.victory.description").replace("{deal}", String(game.deal))}
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("freecell.hud.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("freecell.hud.moves").replace("{value}", String(lastResult?.moves ?? game.moves))}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void startGame()}
                  disabled={preparing}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white disabled:opacity-60"
                >
                  {t("freecell.menu.play")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl bg-freecell-soft px-4 py-3 font-semibold text-freecell-ink">
                  {status?.kind === "copied" ? t("freecell.status.copied") : t("freecell.layout.share")}
                </button>
                <button type="button" onClick={restartDeal} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("freecell.layout.restartTitle")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("freecell.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
