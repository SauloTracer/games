"use client";

import { useEffect, useState } from "react";
import { Eraser, House, Lightbulb, Mouse, Settings, Share2, Undo2, X as XIcon, Square } from "lucide-react";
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
  Segmented,
} from "@/components/game-layout";
import { MessagesExtension, useLanguage } from "@/components/language-provider";
import { NonogramBoard } from "@/components/nonogram/components/nonogram-board";
import { NonogramHud } from "@/components/nonogram/components/nonogram-hud";
import { NonogramMenu } from "@/components/nonogram/components/nonogram-menu";
import { NonogramSettingsPanel } from "@/components/nonogram/components/nonogram-settings-panel";
import type { CellState } from "@/components/nonogram/game/types";
import { useNonogramGame } from "@/components/nonogram/hooks/use-nonogram-game";
import { nonogramMessages } from "@/components/nonogram/i18n";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Largura máxima do tabuleiro: tabuleiros maiores ganham mais espaço. */
const BOARD_WIDTH: Record<number, string> = {
  5: "max-w-[26rem]",
  10: "max-w-[36rem]",
  15: "max-w-[42rem]",
};

export function NonogramGame() {
  return (
    <MessagesExtension messages={nonogramMessages}>
      <NonogramGameContent />
    </MessagesExtension>
  );
}

function NonogramGameContent() {
  const { t } = useLanguage();
  const game = useNonogramGame();
  const {
    settings,
    screen,
    puzzle,
    cells,
    tool,
    setTool,
    cursor,
    elapsedSeconds,
    hintsUsed,
    currentRecord,
    lastResult,
    statusMessage,
    hasSave,
    dailySolved,
    canUndo,
    rowDone,
    colDone,
  } = game;

  const shareTemplate = t("nonogram.share.message");
  const copiedMessage = t("nonogram.share.copied");
  const bestTimeLabel = t("nonogram.menu.bestTime").replace(
    "{value}",
    currentRecord.bestTimeSeconds === null ? t("nonogram.records.none") : formatTime(currentRecord.bestTimeSeconds),
  );
  const solvedLabel = t("nonogram.menu.solved").replace("{value}", String(currentRecord.solved));
  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "victory";
  const boardSizeLabel = `${puzzle.size}x${puzzle.size}`;
  const stateLabel: Record<CellState, string> = {
    0: t("nonogram.board.empty"),
    1: t("nonogram.board.filled"),
    2: t("nonogram.board.crossed"),
  };
  const boardLabels = {
    board: t("nonogram.board.label"),
    rowClue: (index: number, clue: string) =>
      t("nonogram.board.rowClue").replace("{index}", String(index)).replace("{clue}", clue),
    colClue: (index: number, clue: string) =>
      t("nonogram.board.colClue").replace("{index}", String(index)).replace("{clue}", clue),
    cell: (row: number, col: number, state: CellState) =>
      t("nonogram.board.cell")
        .replace("{row}", String(row))
        .replace("{col}", String(col))
        .replace("{state}", stateLabel[state]),
  };

  return (
    <GamePage>
      <GameHeader ns="nonogram" title={t("nonogram.title")}>
        <GameTag ns="nonogram">
          {inGame && puzzle.daily
            ? t("nonogram.hud.daily")
            : t("nonogram.hud.size").replace("{size}", inGame ? boardSizeLabel : `${settings.size}x${settings.size}`)}
        </GameTag>
        <GameTag ns="nonogram" muted>
          {settings.soundEnabled ? t("nonogram.settings.soundOn") : t("nonogram.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <NonogramMenu
              subtitle={t("nonogram.menu.subtitle")}
              tagline={t("nonogram.menu.tagline")}
              playLabel={t("nonogram.menu.play")}
              continueLabel={hasSave ? t("nonogram.menu.continue") : null}
              dailyLabel={dailySolved ? t("nonogram.menu.dailyDone") : t("nonogram.menu.daily")}
              settingsLabel={t("nonogram.menu.settings")}
              shareLabel={t("nonogram.menu.share")}
              bestTimeLabel={bestTimeLabel}
              solvedLabel={solvedLabel}
              onPlay={() => void game.startGame()}
              onContinue={() => void game.continueGame()}
              onDaily={() => void game.startDaily()}
              onSettings={game.openSettings}
              onShare={() => void game.shareResult(shareTemplate, copiedMessage)}
            />
          ) : screen === "settings" ? (
            <NonogramSettingsPanel
              title={t("nonogram.settings.title")}
              backLabel={t("nonogram.settings.back")}
              sizeLabel={t("nonogram.settings.size")}
              sizeOptionLabel={(size) => t(`nonogram.settings.sizes.${size}`)}
              soundLabel={t("nonogram.settings.sound")}
              showMistakesLabel={t("nonogram.settings.showMistakes")}
              settings={settings}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : (
            <div className={`flex w-full flex-col items-center gap-4 ${BOARD_WIDTH[puzzle.size] ?? BOARD_WIDTH[10]}`}>
              <NonogramBoard
                puzzle={puzzle}
                cells={cells}
                cursor={cursor}
                rowDone={rowDone}
                colDone={colDone}
                showMistakes={settings.showMistakes}
                readOnly={screen !== "playing"}
                labels={boardLabels}
                onStrokeStart={game.beginStroke}
                onStrokeMove={game.extendStroke}
                onStrokeEnd={game.endStroke}
                onCursorMove={game.moveCursor}
                onCursorAct={game.actAtCursor}
                onUndo={game.undo}
              />
              <Segmented
                label={t("nonogram.board.tools")}
                options={[
                  {
                    key: "fill",
                    label: t("nonogram.board.fill"),
                    active: tool === "fill",
                    onClick: () => setTool("fill"),
                  },
                  {
                    key: "cross",
                    label: t("nonogram.board.cross"),
                    active: tool === "cross",
                    onClick: () => setTool("cross"),
                  },
                ]}
              />
            </div>
          )
        }
        panel={
          <PanelCard>
            <NonogramHud
              timeTitle={t("nonogram.layout.time")}
              hintsTitle={t("nonogram.layout.hints")}
              time={formatTime(elapsedSeconds)}
              hints={hintsUsed}
            />

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("nonogram.records.title")}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
              <p className="text-sm font-semibold text-ink">{solvedLabel}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Undo2 size={20} />}
                label={t("nonogram.layout.undo")}
                onClick={game.undo}
                disabled={screen !== "playing" || !canUndo}
              />
              <ActionButton
                icon={<Lightbulb size={20} />}
                label={t("nonogram.layout.hint")}
                onClick={game.giveHint}
                disabled={screen !== "playing"}
              />
              <ActionButton
                icon={<Eraser size={20} />}
                label={t("nonogram.layout.clear")}
                onClick={game.clearBoard}
                disabled={screen !== "playing"}
              />
              <ActionButton
                icon={<Settings size={20} />}
                label={t("nonogram.layout.settings")}
                title={t("nonogram.menu.settings")}
                onClick={game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton
                icon={<Share2 size={20} />}
                label={t("nonogram.layout.share")}
                title={t("nonogram.menu.share")}
                onClick={() => void game.shareResult(shareTemplate, copiedMessage)}
              />
              <ActionButton
                icon={<House size={20} />}
                label={t("nonogram.layout.menu")}
                onClick={game.goToMenu}
                disabled={screen === "menu"}
              />
            </ActionGrid>

            <PrimaryButton onClick={() => void (inGame ? game.restartGame() : game.startGame())}>
              {t("nonogram.layout.newGame")}
            </PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-nonogram-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="nonogram" articleSlug="historia-do-nonograma">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("nonogram.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("nonogram.layout.keyTap")}</KeyChip>
                  <KeyChip>{t("nonogram.layout.keyDrag")}</KeyChip>
                  <KeyChip>
                    <Square size={12} aria-hidden="true" />
                    <XIcon size={12} aria-hidden="true" />
                    {t("nonogram.layout.keyRight")}
                  </KeyChip>
                </>
              }
              text={t("nonogram.help.line1")}
            />
            <HowToRow text={t("nonogram.help.line2")} />
            <HowToRow text={t("nonogram.help.line3")} device="pointer" />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="nonogram-victory-title"
              className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card"
            >
              <h2 id="nonogram-victory-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("nonogram.victory.title")}
              </h2>
              <div
                aria-hidden="true"
                className="mx-auto mt-4 grid w-32 overflow-hidden rounded-lg border-2 border-ink/70"
                style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }}
              >
                {puzzle.solution.map((filled, index) => (
                  <span key={index} className={`aspect-square ${filled ? "bg-ink" : "bg-nonogram-soft"}`} />
                ))}
              </div>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {lastResult?.daily ? t("nonogram.victory.dailyDescription") : t("nonogram.victory.description")}
              </p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("nonogram.victory.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                </div>
                {hintsUsed > 0 ? (
                  <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                    {t("nonogram.victory.hints").replace("{value}", String(hintsUsed))}
                  </div>
                ) : null}
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void game.restartGame()}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("nonogram.victory.retry")}
                </button>
                <button
                  type="button"
                  onClick={() => void game.shareResult(shareTemplate, copiedMessage)}
                  className="min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-3 font-semibold text-ink"
                >
                  {t("nonogram.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("nonogram.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
