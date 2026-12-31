"use client";

import { useEffect, useState } from "react";
import { House, Keyboard, Mouse, RotateCcw, Settings, Share2 } from "lucide-react";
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
import { FloodBoard } from "@/components/flood/components/flood-board";
import { FloodColorPad } from "@/components/flood/components/flood-color-pad";
import { FloodHud } from "@/components/flood/components/flood-hud";
import { FloodMenu } from "@/components/flood/components/flood-menu";
import { FloodSettingsPanel } from "@/components/flood/components/flood-settings-panel";
import { FLOOD_LEVELS, getLevel } from "@/components/flood/game/engine";
import { useFloodGame } from "@/components/flood/hooks/use-flood-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, String(value)), template);
}

export function FloodGame() {
  const { t } = useLanguage();
  const {
    settings,
    level,
    screen,
    board,
    regionDistances,
    progress,
    moves,
    moveLimit,
    elapsedSeconds,
    currentRecord,
    lastResult,
    statusMessage,
    startGame,
    retryBoard,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    pickColor,
    shareResult,
  } = useFloodGame();

  const none = t("flood.records.none");
  const sizeLabel = `${level.size}x${level.size}`;
  const bestMovesLabel = fill(t("flood.menu.bestMoves"), {
    value: currentRecord.bestMoves === null ? none : currentRecord.bestMoves,
  });
  const bestTimeLabel = fill(t("flood.menu.bestTime"), {
    value: currentRecord.bestTimeSeconds === null ? none : formatTime(currentRecord.bestTimeSeconds),
  });
  const winsLabel = fill(t("flood.menu.wins"), { value: currentRecord.wins });
  const shareTemplate = t("flood.share.message");
  const copiedMessage = t("flood.share.copied");
  const share = () => void shareResult(shareTemplate, copiedMessage);

  const levelOptions = FLOOD_LEVELS.map((option) => ({
    id: option.id,
    label: t(`flood.levels.${option.id}`),
    detail: fill(t("flood.levels.detail"), { size: `${option.size}x${option.size}`, colors: option.colors }),
    active: option.id === settings.level,
    onSelect: () => updateSettingsField("level", option.id),
  }));

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "victory" || screen === "defeat";
  const resultLevel = getLevel(lastResult?.level ?? settings.level);
  const movesLeft = Math.max(0, (lastResult?.moveLimit ?? moveLimit) - (lastResult?.moves ?? moves));

  return (
    <GamePage>
      <GameHeader ns="flood" title={t("flood.title")}>
        <GameTag ns="flood">{fill(t("flood.hud.level"), { level: t(`flood.levels.${level.id}`), size: sizeLabel })}</GameTag>
        <GameTag ns="flood" muted>
          {fill(t("flood.hud.colors"), { count: level.colors })}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <FloodMenu
              subtitle={t("flood.menu.subtitle")}
              tagline={t("flood.menu.tagline")}
              levelLabel={t("flood.settings.level")}
              levels={levelOptions}
              playLabel={t("flood.menu.play")}
              settingsLabel={t("flood.menu.settings")}
              shareLabel={t("flood.menu.share")}
              bestMovesLabel={bestMovesLabel}
              winsLabel={winsLabel}
              onPlay={() => void startGame()}
              onSettings={openSettings}
              onShare={share}
            />
          ) : screen === "settings" ? (
            <FloodSettingsPanel
              title={t("flood.settings.title")}
              backLabel={t("flood.settings.back")}
              levelLabel={t("flood.settings.level")}
              levels={levelOptions}
              soundLabel={t("flood.settings.sound")}
              animationsLabel={t("flood.settings.animations")}
              symbolsLabel={t("flood.settings.symbols")}
              symbolsHint={t("flood.settings.symbolsHint")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <div className="flex w-full max-w-[600px] flex-col items-center gap-4 sm:gap-5">
              <div className="w-full rounded-2xl bg-chip p-2 sm:p-3">
                <FloodBoard
                  board={board}
                  size={level.size}
                  regionDistances={regionDistances}
                  animationsEnabled={settings.animationsEnabled}
                  symbolsEnabled={settings.symbolsEnabled}
                  label={fill(t("flood.layout.boardLabel"), { size: sizeLabel, percent: Math.round(progress * 100) })}
                  onPickColor={pickColor}
                />
              </div>
              <FloodColorPad
                colors={level.colors}
                currentColor={board[0]}
                disabled={screen !== "playing"}
                symbolsEnabled={settings.symbolsEnabled}
                label={t("flood.layout.palette")}
                colorName={(key) => t(`flood.colors.${key}`)}
                onPickColor={pickColor}
              />
            </div>
          )
        }
        panel={
          <PanelCard>
            <FloodHud
              movesTitle={t("flood.layout.moves")}
              timeTitle={t("flood.layout.time")}
              moves={moves}
              moveLimit={moveLimit}
              time={formatTime(elapsedSeconds)}
              progressLabel={t("flood.layout.progress")}
              progress={progress}
            />

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{fill(t("flood.records.title"), { size: sizeLabel })}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestMovesLabel}</p>
              <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
              <p className="text-sm font-semibold text-ink">{winsLabel}</p>
            </div>

            <ActionGrid cols={4}>
              <ActionButton
                icon={<RotateCcw size={20} />}
                label={t("flood.layout.retry")}
                title={t("flood.layout.retryTitle")}
                onClick={() => void retryBoard()}
                disabled={!inGame}
              />
              <ActionButton
                icon={<Settings size={20} />}
                label={t("flood.layout.settings")}
                title={t("flood.menu.settings")}
                onClick={openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton
                icon={<Share2 size={20} />}
                label={t("flood.layout.share")}
                title={t("flood.menu.share")}
                onClick={share}
              />
              <ActionButton
                icon={<House size={20} />}
                label={t("flood.layout.menu")}
                onClick={goToMenu}
                disabled={screen === "menu"}
              />
            </ActionGrid>

            <PrimaryButton onClick={() => void startGame()}>{t("flood.layout.newGame")}</PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-flood-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="flood" articleSlug="historia-dos-jogos-de-inundar-cores">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("flood.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("flood.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("flood.help.line1")}
            />
            <HowToRow
              device="pointer"
              keys={
                <KeyChip>
                  <Keyboard size={14} aria-hidden="true" />{`1 – ${level.colors}`}
                </KeyChip>
              }
              text={t("flood.help.keys")}
            />
            <HowToRow text={t("flood.help.line2")} />
            <HowToRow text={t("flood.help.line3")} />
          </GameFooter>
        }
      />

      {!reviewing && (screen === "victory" || screen === "defeat") ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="flood-result-title"
              className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card"
            >
              <h2 id="flood-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {screen === "victory" ? t("flood.victory.title") : t("flood.defeat.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {screen === "victory"
                  ? fill(t(movesLeft > 0 ? "flood.victory.description" : "flood.victory.descriptionExact"), {
                      size: `${resultLevel.size}x${resultLevel.size}`,
                      left: movesLeft,
                    })
                  : fill(t("flood.defeat.description"), { percent: Math.round(progress * 100) })}
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {fill(t("flood.hud.moves"), { value: lastResult?.moves ?? moves, limit: lastResult?.moveLimit ?? moveLimit })}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {fill(t("flood.hud.time"), { value: formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds) })}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void startGame()}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("flood.victory.next")}
                </button>
                <button
                  type="button"
                  onClick={() => void retryBoard()}
                  className="min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-3 font-semibold text-ink"
                >
                  {t("flood.victory.retry")}
                </button>
                {screen === "victory" ? (
                  <button type="button" onClick={share} className="min-h-12 rounded-xl bg-flood px-4 py-3 font-semibold text-ink">
                    {t("flood.menu.share")}
                  </button>
                ) : null}
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("flood.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
