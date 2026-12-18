"use client";

import { useEffect, useMemo, useState } from "react";
import { House, Lightbulb, Mouse, RotateCcw, Settings } from "lucide-react";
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
import { LightsHud } from "@/components/lights/components/lights-hud";
import { LightsMenu } from "@/components/lights/components/lights-menu";
import { LightsSettingsPanel } from "@/components/lights/components/lights-settings-panel";
import { useLightsGame } from "@/components/lights/hooks/use-lights-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function LightsGame() {
  const { t } = useLanguage();
  const {
    settings,
    screen,
    board,
    boardSize,
    litCount,
    par,
    moves,
    elapsedSeconds,
    hintIndex,
    hintsUsed,
    currentRecord,
    statusMessage,
    startGame,
    restartGame,
    resetPuzzle,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    press,
    showHint,
    shareResult,
    lastResult,
  } = useLightsGame();

  const shareTemplate = t("lights.share.message");
  const copiedMessage = t("lights.share.copied");
  const bestTimeLabel = t("lights.menu.bestTime").replace(
    "{value}",
    currentRecord.bestTimeSeconds === null ? t("lights.records.none") : formatTime(currentRecord.bestTimeSeconds),
  );
  const bestMovesLabel = t("lights.menu.bestMoves").replace(
    "{value}",
    currentRecord.bestMoves === null ? t("lights.records.none") : String(currentRecord.bestMoves),
  );

  const boardWidthClass = useMemo(() => {
    if (boardSize <= 4) {
      return "max-w-[26rem]";
    }
    if (boardSize <= 5) {
      return "max-w-[32rem]";
    }
    return "max-w-[38rem]";
  }, [boardSize]);

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "victory";
  const victoryResult = lastResult ?? { elapsedSeconds, moves, par, hintsUsed, boardSize };

  return (
    <GamePage>
      <GameHeader ns="lights" title={t("lights.title")}>
        <GameTag ns="lights">{t("lights.hud.size").replace("{size}", `${settings.boardSize}x${settings.boardSize}`)}</GameTag>
        <GameTag ns="lights" muted>
          {settings.soundEnabled ? t("lights.settings.soundOn") : t("lights.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <LightsMenu
              subtitle={t("lights.menu.subtitle")}
              tagline={t("lights.menu.tagline")}
              playLabel={t("lights.menu.play")}
              settingsLabel={t("lights.menu.settings")}
              shareLabel={t("lights.menu.share")}
              bestTimeLabel={bestTimeLabel}
              bestMovesLabel={bestMovesLabel}
              onPlay={() => void startGame()}
              onSettings={openSettings}
              onShare={() => void shareResult(shareTemplate, copiedMessage)}
            />
          ) : screen === "settings" ? (
            <LightsSettingsPanel
              title={t("lights.settings.title")}
              backLabel={t("lights.settings.back")}
              boardSizeLabel={t("lights.settings.boardSize")}
              soundLabel={t("lights.settings.sound")}
              animationsLabel={t("lights.settings.animations")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <div className="w-full max-w-[600px] rounded-2xl bg-ink p-2.5 sm:p-4">
              <div
                data-lights-board
                className={`relative mx-auto aspect-square w-full ${boardWidthClass}`}
                style={{ touchAction: "manipulation" }}
              >
                <div
                  role="grid"
                  aria-label={t("lights.layout.boardLabel")}
                  className="grid h-full w-full gap-1.5 sm:gap-2"
                  style={{ gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))` }}
                >
                  {board.map((lit, index) => {
                    const row = Math.floor(index / boardSize) + 1;
                    const col = (index % boardSize) + 1;
                    const isHint = hintIndex === index;
                    return (
                      <button
                        key={index}
                        type="button"
                        role="gridcell"
                        onClick={() => press(index)}
                        disabled={screen !== "playing"}
                        aria-pressed={lit}
                        aria-label={`${t(lit ? "lights.layout.cellOn" : "lights.layout.cellOff")
                          .replace("{row}", String(row))
                          .replace("{col}", String(col))}${isHint ? ` (${t("lights.layout.hint")})` : ""}`}
                        className={[
                          "relative aspect-square rounded-xl border-2 outline-none focus-visible:ring-4 focus-visible:ring-white/70",
                          settings.animationsEnabled ? "transition duration-200 ease-out active:scale-95" : "",
                          lit
                            ? "border-[#FFF3C2] bg-[#FFD84D] shadow-[0_0_18px_rgba(255,216,77,0.65)]"
                            : "border-[#34436A] bg-[#22304F] hover:bg-[#2B3B60]",
                        ].join(" ")}
                      >
                        {isHint ? (
                          <span
                            data-lights-hint
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-1.5 animate-pulse rounded-[14px] border-4 border-[#F4A9CF]"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )
        }
        panel={
          <>
            <PanelCard>
              <LightsHud
                timeTitle={t("lights.layout.time")}
                movesTitle={t("lights.layout.moves")}
                litTitle={t("lights.layout.lit")}
                time={formatTime(elapsedSeconds)}
                moves={moves}
                lit={inGame ? litCount : 0}
              />

              {inGame ? (
                <p className="rounded-xl bg-lights-soft px-3 py-2 text-sm font-semibold text-lights-ink">
                  {t("lights.layout.par").replace("{value}", String(par))}
                </p>
              ) : null}

              <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
                <PanelTitle>{t("lights.records.title")}</PanelTitle>
                <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
                <p className="text-sm font-semibold text-ink">{bestMovesLabel}</p>
              </div>

              <ActionGrid cols={4}>
                <ActionButton
                  icon={<Lightbulb size={20} />}
                  label={t("lights.layout.hint")}
                  title={t("lights.layout.hintTitle")}
                  onClick={showHint}
                  disabled={screen !== "playing"}
                />
                <ActionButton
                  icon={<RotateCcw size={20} />}
                  label={t("lights.layout.reset")}
                  title={t("lights.layout.resetTitle")}
                  onClick={resetPuzzle}
                  disabled={screen !== "playing" || moves === 0}
                />
                <ActionButton
                  icon={<Settings size={20} />}
                  label={t("lights.layout.settings")}
                  title={t("lights.menu.settings")}
                  onClick={openSettings}
                  pressed={screen === "settings"}
                />
                <ActionButton
                  icon={<House size={20} />}
                  label={t("lights.layout.menu")}
                  onClick={goToMenu}
                  disabled={screen === "menu"}
                />
              </ActionGrid>

              <PrimaryButton onClick={() => void (inGame ? restartGame() : startGame())}>
                {t("lights.layout.newGame")}
              </PrimaryButton>

              {statusMessage ? (
                <p className="text-sm font-semibold leading-6 text-lights-ink" role="status">
                  {statusMessage}
                </p>
              ) : null}
            </PanelCard>
          </>
        }
        below={
          <GameFooter ns="lights" articleSlug="historia-do-apague-as-luzes">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("lights.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("lights.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("lights.help.line1")}
            />
            <HowToRow text={t("lights.help.line2")} />
            <HowToRow text={t("lights.help.line3")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="lights-victory-title" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="lights-victory-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("lights.victory.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {victoryResult.moves <= victoryResult.par
                  ? t("lights.victory.perfect")
                  : t("lights.victory.description").replace("{par}", String(victoryResult.par))}
              </p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("lights.hud.time").replace("{value}", formatTime(victoryResult.elapsedSeconds))}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("lights.hud.moves").replace("{value}", String(victoryResult.moves))}
                </div>
                {victoryResult.hintsUsed > 0 ? (
                  <div className="rounded-xl bg-lights-soft px-4 py-3 text-sm font-semibold text-lights-ink">
                    {t("lights.victory.hintsUsed").replace("{count}", String(victoryResult.hintsUsed))}
                  </div>
                ) : null}
              </div>
              <div className="mt-6 grid gap-2">
                <button type="button" onClick={() => void restartGame()} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("lights.victory.retry")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("lights.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
