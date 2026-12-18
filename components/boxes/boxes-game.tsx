"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  LayoutGrid,
  RotateCcw,
  Share2,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ReactNode } from "react";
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
import { BoxesBoard } from "@/components/boxes/components/boxes-board";
import { BoxesMenu } from "@/components/boxes/components/boxes-menu";
import { countBoxesOnGoal, countGoalBoxes } from "@/components/boxes/game/engine";
import type { Direction } from "@/components/boxes/game/types";
import { useBoxesGame } from "@/components/boxes/hooks/use-boxes-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function PadButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex h-14 w-14 items-center justify-center rounded-xl border border-line-strong bg-surface text-ink shadow-[0_2px_0_#D5DAE5] active:translate-y-px active:bg-chip"
    >
      {children}
    </button>
  );
}

export function BoxesGame() {
  const { t } = useLanguage();
  const game = useBoxesGame();
  const { level, state, screen, settings, currentRecord, lastResult } = game;

  const worldName = t(`boxes.worlds.${level.world}`);
  const levelLabel = t("boxes.hud.level").replace("{world}", worldName).replace("{number}", String(level.number));
  const none = t("boxes.records.none");
  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "victory";
  const isLast = level.index === game.levels.length - 1;
  const shareTemplate = t("boxes.share.message").replace("{level}", levelLabel);
  const share = () => void game.shareResult(shareTemplate, t("boxes.share.copied"));
  const pad = (direction: Direction) => () => game.move(direction);

  const recordMoves = currentRecord.bestMoves === null ? none : String(currentRecord.bestMoves);
  const recordPushes = currentRecord.bestPushes === null ? none : String(currentRecord.bestPushes);
  const isNewRecord = lastResult !== null && currentRecord.bestMoves === lastResult.moves;

  return (
    <GamePage>
      <GameHeader ns="boxes" title={t("boxes.title")}>
        {inGame ? <GameTag ns="boxes">{levelLabel}</GameTag> : null}
        <GameTag ns="boxes" muted>
          {settings.soundEnabled ? t("boxes.layout.soundOn") : t("boxes.layout.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <BoxesMenu
              levels={game.levels}
              currentIndex={game.levelIndex}
              solvedCount={game.solvedCount}
              isUnlocked={game.isUnlocked}
              isLevelSolved={game.isLevelSolved}
              onPlay={(index) => void game.startLevel(index)}
            />
          ) : (
            <div className="flex w-full flex-col items-center gap-4">
              <BoxesBoard
                level={level}
                state={state}
                frame={game.magnetFrame}
                label={t("boxes.controls.board")}
                onTapCell={game.tapCell}
                onSwipe={game.move}
              />
              {/* Controles na tela, só em aparelhos de toque. */}
              <div className="flex items-center gap-4 [@media(pointer:fine)]:hidden">
                <div className="grid grid-cols-3 gap-1.5">
                  <span />
                  <PadButton label={t("boxes.controls.up")} onClick={pad("up")}>
                    <ArrowUp size={22} aria-hidden="true" />
                  </PadButton>
                  <span />
                  <PadButton label={t("boxes.controls.left")} onClick={pad("left")}>
                    <ArrowLeft size={22} aria-hidden="true" />
                  </PadButton>
                  <PadButton label={t("boxes.controls.down")} onClick={pad("down")}>
                    <ArrowDown size={22} aria-hidden="true" />
                  </PadButton>
                  <PadButton label={t("boxes.controls.right")} onClick={pad("right")}>
                    <ArrowRight size={22} aria-hidden="true" />
                  </PadButton>
                </div>
                <div className="flex flex-col gap-1.5">
                  <PadButton label={t("boxes.controls.undo")} onClick={game.undo}>
                    <Undo2 size={22} aria-hidden="true" />
                  </PadButton>
                  <PadButton label={t("boxes.controls.restart")} onClick={game.restartLevel}>
                    <RotateCcw size={20} aria-hidden="true" />
                  </PadButton>
                </div>
              </div>
            </div>
          )
        }
        panel={
          <PanelCard>
            <div className="flex flex-col gap-1">
              <PanelTitle>{worldName}</PanelTitle>
              <p className="font-display text-[22px] font-extrabold leading-tight text-ink">{levelLabel}</p>
              <p className="text-sm font-semibold text-boxes-ink">
                {t("boxes.hud.boxes")
                  .replace("{done}", String(countBoxesOnGoal(level, state)))
                  .replace("{total}", String(countGoalBoxes(level)))}
              </p>
            </div>

            <StatRow>
              <Stat label={t("boxes.hud.moves")} value={state.moves} />
              <Stat label={t("boxes.hud.pushes")} value={state.pushes} align="end" />
            </StatRow>
            <StatRow>
              <Stat label={t("boxes.hud.time")} value={formatTime(game.elapsedSeconds)} />
            </StatRow>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("boxes.records.title")}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{t("boxes.records.bestMoves").replace("{value}", recordMoves)}</p>
              <p className="text-sm font-semibold text-ink">{t("boxes.records.bestPushes").replace("{value}", recordPushes)}</p>
            </div>

            <p className="rounded-xl bg-boxes-soft p-3 text-sm leading-6 text-boxes-ink">{t(`boxes.tips.${level.world}`)}</p>

            <ActionGrid cols={2}>
              <ActionButton
                icon={<RotateCcw size={20} />}
                label={t("boxes.layout.restart")}
                onClick={game.restartLevel}
                disabled={!inGame}
              />
              <ActionButton
                icon={settings.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                label={t("boxes.layout.sound")}
                title={settings.soundEnabled ? t("boxes.layout.soundOn") : t("boxes.layout.soundOff")}
                onClick={game.toggleSound}
                pressed={settings.soundEnabled}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("boxes.layout.share")} onClick={share} />
              <ActionButton
                icon={<LayoutGrid size={20} />}
                label={t("boxes.layout.levels")}
                onClick={game.goToMenu}
                disabled={screen === "menu"}
              />
            </ActionGrid>

            {inGame ? (
              <PrimaryButton onClick={game.undo} disabled={!game.canUndo}>
                <span className="inline-flex items-center justify-center gap-2">
                  <Undo2 size={18} aria-hidden="true" />
                  {t("boxes.layout.undo")}
                </span>
              </PrimaryButton>
            ) : (
              <PrimaryButton onClick={() => void game.startLevel(game.levelIndex)}>
                {t("boxes.menu.play").replace("{level}", levelLabel)}
              </PrimaryButton>
            )}

            {game.statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-boxes-ink" role="status">
                {game.statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="boxes" articleSlug="historia-do-sokoban">
            <HowToRow
              keys={
                <>
                  <KeyChip>{t("boxes.layout.keyArrows")}</KeyChip>
                  <KeyChip>{t("boxes.layout.keyUndo")}</KeyChip>
                  <KeyChip>{t("boxes.layout.keyRestart")}</KeyChip>
                  <KeyChip>{t("boxes.layout.keySwipe")}</KeyChip>
                  <KeyChip>{t("boxes.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("boxes.help.line1")}
            />
            <HowToRow text={t("boxes.help.line2")} />
            <HowToRow text={t("boxes.help.line3")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 className="text-center font-display text-2xl font-extrabold text-ink">{t("boxes.victory.title")}</h2>
              <p className="mt-1 text-center text-sm font-semibold text-boxes-ink">{levelLabel}</p>
              <p className="mt-3 text-center text-sm leading-6 text-muted">
                {isLast ? t("boxes.victory.lastDescription") : t("boxes.victory.description")}
              </p>
              <div className="mt-5 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("boxes.victory.moves").replace("{value}", String(lastResult?.moves ?? state.moves))}
                  {isNewRecord ? <span className="ml-2 text-boxes-ink">· {t("boxes.victory.newRecord")}</span> : null}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("boxes.victory.pushes").replace("{value}", String(lastResult?.pushes ?? state.pushes))}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("boxes.victory.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? game.elapsedSeconds))}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                {!isLast ? (
                  <button
                    type="button"
                    autoFocus
                    onClick={game.nextLevel}
                    className="min-h-12 rounded-xl bg-boxes px-4 py-3 font-bold text-ink transition hover:brightness-95"
                  >
                    {t("boxes.victory.next")}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={game.restartLevel}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("boxes.victory.retry")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                    {t("boxes.victory.menu")}
                  </button>
                  <button
                    type="button"
                    onClick={share}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-chip px-4 py-3 font-semibold text-ink"
                  >
                    <Share2 size={16} aria-hidden="true" />
                    {t("boxes.layout.share")}
                  </button>
                </div>
              </div>
              {game.statusMessage ? (
                <p className="mt-3 text-center text-sm font-semibold text-boxes-ink" role="status">
                  {game.statusMessage}
                </p>
              ) : null}
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
