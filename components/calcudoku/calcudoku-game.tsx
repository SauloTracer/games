"use client";

import { useEffect, useState } from "react";
import { House, Keyboard, Mouse, Settings, Share2 } from "lucide-react";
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
import { CalcudokuBoard } from "@/components/calcudoku/components/calcudoku-board";
import { CalcudokuMenu } from "@/components/calcudoku/components/calcudoku-menu";
import { CalcudokuPad } from "@/components/calcudoku/components/calcudoku-pad";
import { CalcudokuSettingsPanel } from "@/components/calcudoku/components/calcudoku-settings-panel";
import { difficulties, difficultyProfiles } from "@/components/calcudoku/game/engine";
import { useCalcudokuGame } from "@/components/calcudoku/hooks/use-calcudoku-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function CalcudokuGame() {
  const { t } = useLanguage();
  const game = useCalcudokuGame();
  const {
    settings,
    screen,
    puzzle,
    elapsedSeconds,
    hints,
    records,
    lastResult,
    statusMessage,
    startGame,
    goToMenu,
    openSettings,
  } = game;

  const difficultyName = (difficulty: string) => t(`calcudoku.difficulty.${difficulty}`);
  const sizeLabel = (size: number) => `${size}x${size}`;
  const currentRecord = records[settings.difficulty] ?? { bestTimeSeconds: null, solved: 0 };
  const bestTimeLabel = t("calcudoku.menu.bestTime").replace(
    "{value}",
    currentRecord.bestTimeSeconds === null ? t("calcudoku.records.none") : formatTime(currentRecord.bestTimeSeconds),
  );
  const solvedLabel = t("calcudoku.menu.solved").replace("{value}", String(currentRecord.solved));
  const share = () =>
    void game.shareResult(
      t("calcudoku.share.message"),
      t("calcudoku.share.copied"),
      difficultyName(lastResult?.difficulty ?? settings.difficulty),
    );
  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const showBoard = puzzle && (screen === "playing" || screen === "victory");

  return (
    <GamePage>
      <GameHeader ns="calcudoku" title={t("calcudoku.title")}>
        <GameTag ns="calcudoku">
          {difficultyName(settings.difficulty)} · {sizeLabel(difficultyProfiles[settings.difficulty].size)}
        </GameTag>
        <GameTag ns="calcudoku" muted>
          {settings.soundEnabled ? t("calcudoku.settings.soundOn") : t("calcudoku.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <CalcudokuSettingsPanel
              title={t("calcudoku.settings.title")}
              backLabel={t("calcudoku.settings.back")}
              conflictsLabel={t("calcudoku.settings.conflicts")}
              conflictsHint={t("calcudoku.settings.conflictsHint")}
              soundLabel={t("calcudoku.settings.sound")}
              settings={settings}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : showBoard ? (
            <div className="flex w-full flex-col gap-3 sm:gap-4">
              <CalcudokuBoard
                puzzle={puzzle}
                values={game.values}
                notes={game.notes}
                given={game.given}
                selected={game.selected}
                cageMap={game.cageMap}
                conflicts={game.conflicts}
                brokenCages={game.brokenCages}
                onSelect={game.setSelected}
                cellLabel={(row, col, value, cage) =>
                  t("calcudoku.board.cell")
                    .replace("{row}", String(row))
                    .replace("{col}", String(col))
                    .replace("{value}", value ? String(value) : t("calcudoku.board.empty"))
                    .replace("{cage}", cage)
                }
              />
              <CalcudokuPad
                size={puzzle.size}
                notesMode={game.notesMode}
                canUndo={game.canUndo}
                labels={{
                  erase: t("calcudoku.pad.erase"),
                  notes: t("calcudoku.pad.notes"),
                  undo: t("calcudoku.pad.undo"),
                  hint: t("calcudoku.pad.hint"),
                  number: t("calcudoku.pad.number"),
                }}
                onNumber={game.inputNumber}
                onErase={game.erase}
                onToggleNotes={() => game.setNotesMode((current) => !current)}
                onUndo={game.undo}
                onHint={game.hint}
              />
            </div>
          ) : (
            <CalcudokuMenu
              subtitle={t("calcudoku.menu.subtitle")}
              tagline={t("calcudoku.menu.tagline")}
              difficultyLabel={t("calcudoku.menu.difficulty")}
              difficulties={difficulties.map((value) => ({
                value,
                label: difficultyName(value),
                detail: sizeLabel(difficultyProfiles[value].size),
              }))}
              difficulty={settings.difficulty}
              playLabel={t("calcudoku.menu.play")}
              resumeLabel={t("calcudoku.menu.resume")}
              settingsLabel={t("calcudoku.menu.settings")}
              shareLabel={t("calcudoku.menu.share")}
              bestTimeLabel={bestTimeLabel}
              solvedLabel={solvedLabel}
              canResume={game.inProgress}
              onDifficultyChange={(value) => game.updateSettingsField("difficulty", value)}
              onPlay={() => void startGame()}
              onResume={game.resumeGame}
              onSettings={openSettings}
              onShare={share}
            />
          )
        }
        panel={
          <PanelCard>
            <StatRow>
              <Stat label={t("calcudoku.layout.time")} value={formatTime(elapsedSeconds)} />
              <Stat label={t("calcudoku.layout.hints")} value={hints} align="end" />
            </StatRow>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>
                {t("calcudoku.records.title")} · {difficultyName(settings.difficulty)}
              </PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
              <p className="text-sm font-semibold text-ink">{solvedLabel}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("calcudoku.layout.settings")}
                title={t("calcudoku.menu.settings")}
                onClick={openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("calcudoku.layout.share")} title={t("calcudoku.menu.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("calcudoku.layout.menu")} onClick={goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={() => void startGame()}>{t("calcudoku.layout.newGame")}</PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-calcudoku-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="calcudoku" articleSlug="historia-do-calcudoku">
            <HowToRow text={t("calcudoku.help.line1")} />
            <HowToRow text={t("calcudoku.help.line2")} />
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("calcudoku.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("calcudoku.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("calcudoku.help.line3")}
            />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />1–{difficultyProfiles[settings.difficulty].size}
                  </KeyChip>
                  <KeyChip>← ↑ → ↓</KeyChip>
                  <KeyChip>N</KeyChip>
                  <KeyChip>Del</KeyChip>
                </>
              }
              text={t("calcudoku.help.keyboard")}
            />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="calcudoku-victory-title" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="calcudoku-victory-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("calcudoku.victory.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {(lastResult?.hints ?? hints) > 0 ? t("calcudoku.victory.withHints") : t("calcudoku.victory.description")}
              </p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("calcudoku.hud.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("calcudoku.hud.hints").replace("{value}", String(lastResult?.hints ?? hints))}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button type="button" onClick={() => void startGame()} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("calcudoku.victory.retry")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-3 font-semibold text-ink">
                  {t("calcudoku.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("calcudoku.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
