"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { House, Lightbulb, Mouse, Settings, Share2, Undo2 } from "lucide-react";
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
import { useLanguage } from "@/components/language-provider";
import { SolitaireBoard } from "@/components/solitaire/components/solitaire-board";
import { SolitaireMenu } from "@/components/solitaire/components/solitaire-menu";
import { SolitaireSettingsPanel } from "@/components/solitaire/components/solitaire-settings-panel";
import type { Card } from "@/components/solitaire/game/types";
import { useSolitaireGame } from "@/components/solitaire/hooks/use-solitaire-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function SolitaireGame() {
  const { t } = useLanguage();
  const {
    settings,
    screen,
    game,
    elapsedSeconds,
    currentRecord,
    lastResult,
    hasSavedGame,
    hint,
    statusMessage,
    canUndo,
    autoCompleting,
    startGame,
    continueGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    draw,
    tryMove,
    autoMove,
    undo,
    showHint,
    shareResult,
  } = useSolitaireGame();

  const none = t("solitaire.records.none");
  const modeLabel = t(`solitaire.settings.draw${settings.drawCount}`);
  const stats = [
    t("solitaire.menu.wins").replace("{wins}", String(currentRecord.wins)).replace("{played}", String(currentRecord.played)),
    t("solitaire.menu.bestTime").replace("{value}", currentRecord.bestTimeSeconds === null ? none : formatTime(currentRecord.bestTimeSeconds)),
    t("solitaire.menu.bestMoves").replace("{value}", currentRecord.bestMoves === null ? none : String(currentRecord.bestMoves)),
  ];

  const shareTemplate = t("solitaire.share.message");
  const copiedMessage = t("solitaire.share.copied");
  const share = () => void shareResult(shareTemplate, copiedMessage);

  const cardLabel = useCallback(
    (card: Card) =>
      t("solitaire.cards.label")
        .replace("{rank}", t(`solitaire.cards.ranks.${card.rank}`))
        .replace("{suit}", t(`solitaire.cards.suits.${card.suit}`)),
    [t],
  );
  const labels = useMemo(
    () => ({
      card: cardLabel,
      hiddenCard: t("solitaire.cards.hidden"),
      stock: t("solitaire.board.stock"),
      recycle: t("solitaire.board.recycle"),
      column: (index: number) => t("solitaire.board.column").replace("{n}", String(index)),
      foundation: t("solitaire.board.foundation"),
      waste: t("solitaire.board.waste"),
    }),
    [cardLabel, t],
  );

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "victory";
  const foundationCount = game.foundations.reduce((total, pile) => total + pile.length, 0);

  const toolButtonClass =
    "inline-flex h-11 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3 text-sm font-semibold text-ink transition hover:bg-chip disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <GamePage>
      <GameHeader ns="solitaire" title={t("solitaire.title")}>
        <GameTag ns="solitaire">{modeLabel}</GameTag>
        <GameTag ns="solitaire" muted>
          {settings.soundEnabled ? t("solitaire.settings.soundOn") : t("solitaire.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <SolitaireMenu
              subtitle={t("solitaire.menu.subtitle")}
              tagline={t("solitaire.menu.tagline")}
              modeLabel={modeLabel}
              playLabel={t("solitaire.menu.play")}
              continueLabel={t("solitaire.menu.continue")}
              settingsLabel={t("solitaire.menu.settings")}
              shareLabel={t("solitaire.menu.share")}
              stats={stats}
              canContinue={hasSavedGame}
              onPlay={() => void startGame()}
              onContinue={() => void continueGame()}
              onSettings={openSettings}
              onShare={share}
            />
          ) : screen === "settings" ? (
            <SolitaireSettingsPanel
              title={t("solitaire.settings.title")}
              backLabel={t("solitaire.settings.back")}
              drawLabel={t("solitaire.settings.draw")}
              drawOptions={{ 1: t("solitaire.settings.draw1"), 3: t("solitaire.settings.draw3") }}
              drawHint={t("solitaire.settings.drawHint")}
              soundLabel={t("solitaire.settings.sound")}
              tapLabel={t("solitaire.settings.tapToMove")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <div className="flex w-full max-w-[760px] flex-col gap-3">
              {/* No celular o painel fica longe, embaixo do tabuleiro: o essencial vem para cá. */}
              <div className="flex items-center justify-between gap-2 min-[900px]:hidden">
                <p className="font-display text-lg font-extrabold tabular-nums text-ink">
                  {formatTime(elapsedSeconds)}
                  <span className="ml-2 text-sm font-semibold text-muted">
                    {t("solitaire.hud.moves").replace("{value}", String(game.moves))}
                  </span>
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={undo} disabled={!canUndo} className={toolButtonClass}>
                    <Undo2 size={18} aria-hidden="true" />
                    {t("solitaire.layout.undo")}
                  </button>
                  <button
                    type="button"
                    onClick={() => showHint(t("solitaire.status.noMoves"))}
                    aria-label={t("solitaire.layout.hint")}
                    className={toolButtonClass}
                  >
                    <Lightbulb size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <SolitaireBoard
                game={game}
                hint={hint}
                tapToMove={settings.tapToMove}
                labels={labels}
                onDraw={draw}
                onMove={tryMove}
                onAutoMove={autoMove}
              />
              {statusMessage ? (
                <p className="text-sm font-semibold leading-6 text-solitaire-ink min-[900px]:hidden" role="status">
                  {statusMessage}
                </p>
              ) : null}
            </div>
          )
        }
        panel={
          <PanelCard>
            <StatRow>
              <Stat label={t("solitaire.layout.time")} value={formatTime(elapsedSeconds)} />
              <Stat label={t("solitaire.layout.moves")} value={game.moves} align="end" />
            </StatRow>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("solitaire.layout.progress")}</PanelTitle>
              <div className="h-2 overflow-hidden rounded-full bg-surface">
                <div className="h-full rounded-full bg-solitaire transition-all" style={{ width: `${(foundationCount / 52) * 100}%` }} />
              </div>
              <p className="text-sm font-semibold text-ink">
                {t("solitaire.layout.cardsHome").replace("{count}", String(inGame ? foundationCount : 0))}
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("solitaire.records.title").replace("{mode}", modeLabel)}</PanelTitle>
              {stats.map((stat) => (
                <p key={stat} className="text-sm font-semibold text-ink">
                  {stat}
                </p>
              ))}
            </div>

            <ActionGrid cols={4}>
              <ActionButton
                icon={<Undo2 size={20} />}
                label={t("solitaire.layout.undo")}
                onClick={undo}
                disabled={!canUndo}
              />
              <ActionButton
                icon={<Lightbulb size={20} />}
                label={t("solitaire.layout.hint")}
                onClick={() => showHint(t("solitaire.status.noMoves"))}
                disabled={screen !== "playing" || autoCompleting}
              />
              <ActionButton
                icon={<Settings size={20} />}
                label={t("solitaire.layout.settings")}
                title={t("solitaire.menu.settings")}
                onClick={openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<House size={20} />} label={t("solitaire.layout.menu")} onClick={goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={() => void startGame()}>{t("solitaire.layout.newGame")}</PrimaryButton>

            <button
              type="button"
              onClick={share}
              className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-muted hover:text-ink"
            >
              <Share2 size={16} aria-hidden="true" />
              {t("solitaire.menu.share")}
            </button>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-solitaire-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="solitaire" articleSlug="historia-da-paciencia">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("solitaire.layout.keyDrag")}
                  </KeyChip>
                  <KeyChip>{t("solitaire.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("solitaire.help.line1")}
            />
            <HowToRow text={t("solitaire.help.line2")} />
            <HowToRow text={t("solitaire.help.line3")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="solitaire-victory" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="solitaire-victory" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("solitaire.victory.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">{t("solitaire.victory.description")}</p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("solitaire.hud.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("solitaire.hud.moves").replace("{value}", String(lastResult?.moves ?? game.moves))}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void startGame()}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("solitaire.victory.retry")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl bg-solitaire-soft px-4 py-3 font-semibold text-solitaire-ink">
                  {t("solitaire.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("solitaire.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
