"use client";

import { useEffect, useState } from "react";
import { Eraser, House, Lightbulb, Mouse, Settings, Share2, Undo2 } from "lucide-react";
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
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { TakuzuBoard } from "@/components/takuzu/components/takuzu-board";
import { TakuzuHud } from "@/components/takuzu/components/takuzu-hud";
import { TakuzuMenu } from "@/components/takuzu/components/takuzu-menu";
import { TakuzuSettingsPanel } from "@/components/takuzu/components/takuzu-settings-panel";
import type { CellValue, TakuzuDifficulty } from "@/components/takuzu/game/types";
import { useTakuzuGame } from "@/components/takuzu/hooks/use-takuzu-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function TakuzuGame() {
  const { t } = useLanguage();
  const game = useTakuzuGame();
  const {
    settings,
    screen,
    puzzle,
    cells,
    size,
    difficulty,
    conflicts,
    filledCount,
    elapsedSeconds,
    hintsUsed,
    hintCell,
    generating,
    hasSave,
    canUndo,
    currentRecord,
    lastResult,
    statusMessage,
  } = game;

  const difficultyName = (value: string) => t(`takuzu.difficulty.${value}`);
  const difficultyNames = {
    easy: difficultyName("easy"),
    medium: difficultyName("medium"),
    hard: difficultyName("hard"),
  } satisfies Record<TakuzuDifficulty, string>;
  const difficultyHints = {
    easy: t("takuzu.settings.easyHint"),
    medium: t("takuzu.settings.mediumHint"),
    hard: t("takuzu.settings.hardHint"),
  } satisfies Record<TakuzuDifficulty, string>;

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "victory";
  const modeLabel = `${size}x${size} · ${difficultyName(difficulty)}`;

  const bestTimeLabel = t("takuzu.menu.bestTime").replace(
    "{value}",
    currentRecord.bestTimeSeconds === null ? t("takuzu.records.none") : formatTime(currentRecord.bestTimeSeconds),
  );
  const solvedLabel = t("takuzu.menu.solved").replace("{value}", String(currentRecord.solved));

  const share = () => void game.shareResult(t("takuzu.share.message"), t("takuzu.share.copied"), difficultyName);

  const cellLabel = (row: number, col: number, value: CellValue, given: boolean) =>
    t(given ? "takuzu.board.givenCell" : "takuzu.board.cell")
      .replace("{row}", String(row))
      .replace("{col}", String(col))
      .replace("{value}", value === -1 ? t("takuzu.board.empty") : String(value));

  return (
    <GamePage>
      <GameHeader ns="takuzu" title={t("takuzu.title")}>
        <GameTag ns="takuzu">{modeLabel}</GameTag>
        <GameTag ns="takuzu" muted>
          {settings.soundEnabled ? t("takuzu.settings.soundOn") : t("takuzu.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <TakuzuMenu
              subtitle={t("takuzu.menu.subtitle")}
              tagline={t("takuzu.menu.tagline")}
              modeLabel={modeLabel}
              playLabel={t("takuzu.menu.play")}
              generatingLabel={t("takuzu.menu.generating")}
              continueLabel={t("takuzu.menu.continue")}
              settingsLabel={t("takuzu.menu.settings")}
              shareLabel={t("takuzu.menu.share")}
              bestTimeLabel={bestTimeLabel}
              solvedLabel={solvedLabel}
              generating={generating}
              hasSave={hasSave}
              onPlay={() => void game.startGame()}
              onContinue={() => void game.continueGame()}
              onSettings={game.openSettings}
              onShare={share}
            />
          ) : screen === "settings" ? (
            <TakuzuSettingsPanel
              title={t("takuzu.settings.title")}
              backLabel={t("takuzu.settings.back")}
              boardSizeLabel={t("takuzu.settings.boardSize")}
              difficultyLabel={t("takuzu.settings.difficulty")}
              difficultyNames={difficultyNames}
              difficultyHints={difficultyHints}
              soundLabel={t("takuzu.settings.sound")}
              showErrorsLabel={t("takuzu.settings.showErrors")}
              settings={settings}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : puzzle ? (
            <TakuzuBoard
              size={puzzle.size}
              cells={cells}
              givens={puzzle.givens}
              conflicts={conflicts}
              hintCell={hintCell}
              label={t("takuzu.board.label")}
              cellLabel={cellLabel}
              onCycle={game.cycleCell}
              onSet={game.setCell}
            />
          ) : null
        }
        panel={
          <PanelCard>
            <TakuzuHud
              timeTitle={t("takuzu.layout.time")}
              filledTitle={t("takuzu.layout.filled")}
              time={formatTime(elapsedSeconds)}
              filled={inGame ? `${filledCount}/${size * size}` : "--"}
            />

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("takuzu.records.title")}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{modeLabel}</p>
              <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
              <p className="text-sm font-semibold text-ink">{solvedLabel}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Undo2 size={20} />}
                label={t("takuzu.layout.undo")}
                onClick={game.undo}
                disabled={screen !== "playing" || !canUndo}
              />
              <ActionButton
                icon={<Lightbulb size={20} />}
                label={t("takuzu.layout.hint")}
                onClick={() => game.hint(t("takuzu.hint.wrong"), t("takuzu.hint.filled"))}
                disabled={screen !== "playing"}
              />
              <ActionButton
                icon={<Eraser size={20} />}
                label={t("takuzu.layout.clear")}
                onClick={game.clearBoard}
                disabled={screen !== "playing"}
              />
              <ActionButton
                icon={<Settings size={20} />}
                label={t("takuzu.layout.settings")}
                title={t("takuzu.menu.settings")}
                onClick={game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("takuzu.layout.share")} title={t("takuzu.menu.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("takuzu.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={() => void game.startGame()} disabled={generating}>
              {generating ? t("takuzu.menu.generating") : t("takuzu.layout.newGame")}
            </PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-takuzu-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="takuzu" articleSlug="historia-do-takuzu">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("takuzu.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("takuzu.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("takuzu.help.line1")}
            />
            <HowToRow text={t("takuzu.help.line2")} />
            <HowToRow text={t("takuzu.help.line3")} />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>0</KeyChip>
                  <KeyChip>1</KeyChip>
                  <KeyChip>←↑→↓</KeyChip>
                </>
              }
              text={t("takuzu.help.keyboard")}
            />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="takuzu-victory-title" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="takuzu-victory-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("takuzu.victory.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">{t("takuzu.victory.description")}</p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-takuzu-soft px-4 py-3 font-semibold text-takuzu-ink">{modeLabel}</div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("takuzu.hud.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                </div>
                {hintsUsed > 0 ? (
                  <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                    {t("takuzu.hud.hints").replace("{value}", String(hintsUsed))}
                  </div>
                ) : null}
              </div>
              <div className="mt-6 grid gap-2">
                <button type="button" onClick={() => void game.startGame()} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("takuzu.victory.retry")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("takuzu.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("takuzu.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
