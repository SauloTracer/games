"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, House, Settings, Share2 } from "lucide-react";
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
import { Game2048Board } from "@/components/2048/components/game-2048-board";
import { Game2048Hud } from "@/components/2048/components/game-2048-hud";
import { Game2048Menu } from "@/components/2048/components/game-2048-menu";
import { Game2048SettingsPanel } from "@/components/2048/components/game-2048-settings-panel";
import { maxTile } from "@/components/2048/game/engine";
import { use2048Game } from "@/components/2048/hooks/use-2048-game";
import { numberLocale } from "@/lib/i18n";

export function Game2048() {
  const { t, language } = useLanguage();
  const {
    settings,
    screen,
    board,
    hasSave,
    activeSize,
    currentRecord,
    lastResult,
    lastGain,
    statusMessage,
    startGame,
    continueGame,
    keepPlaying,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    move,
    shareResult,
  } = use2048Game();

  const formatNumber = (value: number) => value.toLocaleString(numberLocale[language]);
  const none = t("2048.records.none");
  const bestScoreLabel = t("2048.menu.bestScore").replace(
    "{value}",
    currentRecord.bestScore ? formatNumber(currentRecord.bestScore) : none,
  );
  const bestTileLabel = t("2048.menu.bestTile").replace(
    "{value}",
    currentRecord.bestTile ? String(currentRecord.bestTile) : none,
  );
  const share = () => void shareResult(t("2048.share.message"), t("2048.share.copied"));

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = (screen === "playing" || screen === "won" || screen === "over") && board;
  const score = inGame ? board.score : 0;
  const best = Math.max(currentRecord.bestScore, score);

  return (
    <GamePage>
      <GameHeader ns="2048" title={t("2048.title")}>
        <GameTag ns="2048">{t("2048.hud.size").replace("{size}", `${activeSize}x${activeSize}`)}</GameTag>
        <GameTag ns="2048" muted>
          {settings.soundEnabled ? t("2048.settings.soundOn") : t("2048.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <Game2048Menu
              subtitle={t("2048.menu.subtitle")}
              tagline={t("2048.menu.tagline")}
              playLabel={t("2048.menu.play")}
              continueLabel={t("2048.menu.continue")}
              newGameLabel={t("2048.layout.newGame")}
              settingsLabel={t("2048.menu.settings")}
              shareLabel={t("2048.menu.share")}
              bestScoreLabel={bestScoreLabel}
              bestTileLabel={bestTileLabel}
              hasSave={hasSave}
              onPlay={() => void startGame()}
              onContinue={() => void continueGame()}
              onSettings={openSettings}
              onShare={share}
            />
          ) : screen === "settings" || !board ? (
            <Game2048SettingsPanel
              title={t("2048.settings.title")}
              backLabel={t("2048.settings.back")}
              boardSizeLabel={t("2048.settings.boardSize")}
              soundLabel={t("2048.settings.sound")}
              animationsLabel={t("2048.settings.animations")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <Game2048Board
              board={board}
              animations={settings.animationsEnabled}
              label={t("2048.layout.boardLabel")}
              onMove={move}
            />
          )
        }
        panel={
          <PanelCard>
            <Game2048Hud
              scoreTitle={t("2048.layout.score")}
              bestTitle={t("2048.layout.best")}
              score={score}
              best={best}
              gain={screen === "playing" ? lastGain : null}
              formatNumber={formatNumber}
            />

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("2048.records.title")}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestScoreLabel}</p>
              <p className="text-sm font-semibold text-ink">{bestTileLabel}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("2048.layout.settings")}
                title={t("2048.menu.settings")}
                onClick={openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton
                icon={<Share2 size={20} />}
                label={t("2048.layout.share")}
                title={t("2048.menu.share")}
                onClick={share}
              />
              <ActionButton
                icon={<House size={20} />}
                label={t("2048.layout.menu")}
                onClick={goToMenu}
                disabled={screen === "menu"}
              />
            </ActionGrid>

            <PrimaryButton onClick={() => void startGame()}>{t("2048.layout.newGame")}</PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-game2048-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="2048" articleSlug="historia-do-2048">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <ArrowUp size={14} aria-hidden="true" />
                    <ArrowDown size={14} aria-hidden="true" />
                    <ArrowLeft size={14} aria-hidden="true" />
                    <ArrowRight size={14} aria-hidden="true" />
                  </KeyChip>
                  <KeyChip>W A S D</KeyChip>
                </>
              }
              text={t("2048.help.desktop")}
              device="pointer"
            />
            <HowToRow keys={<KeyChip>{t("2048.layout.keySwipe")}</KeyChip>} text={t("2048.help.mobile")} device="touch" />
            <HowToRow text={t("2048.help.goal")} />
          </GameFooter>
        }
      />

      {!reviewing && ((screen === "won" || screen === "over") && board) ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="g2048-result-title" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="g2048-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {screen === "won" ? t("2048.victory.title") : t("2048.gameOver.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {screen === "won" ? t("2048.victory.description") : t("2048.gameOver.description")}
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("2048.hud.score").replace("{value}", formatNumber(lastResult?.score ?? board.score))}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("2048.hud.tile").replace("{value}", String(lastResult?.bestTile ?? maxTile(board)))}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                {screen === "won" ? (
                  <button type="button" onClick={keepPlaying} className="min-h-12 rounded-xl bg-game2048 px-4 py-3 font-bold text-white">
                    {t("2048.victory.keepPlaying")}
                  </button>
                ) : null}
                <button type="button" onClick={() => void startGame()} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("2048.victory.retry")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("2048.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("2048.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
