"use client";

import { House, Pause, Play, Settings, Share2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { BreakoutCanvas, POWER_UP_STYLE } from "@/components/breakout/components/breakout-canvas";
import { BreakoutHud } from "@/components/breakout/components/breakout-hud";
import { BreakoutMenu } from "@/components/breakout/components/breakout-menu";
import { BreakoutSettingsPanel } from "@/components/breakout/components/breakout-settings-panel";
import { LEVEL_COUNT } from "@/components/breakout/game/engine";
import { LEVELS } from "@/components/breakout/game/levels";
import type { PowerUpKind } from "@/components/breakout/game/types";
import { useBreakoutGame } from "@/components/breakout/hooks/use-breakout-game";
import {
  ActionButton,
  ActionGrid,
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

const POWER_UPS: PowerUpKind[] = ["wide", "multi", "slow", "life"];

export function BreakoutGame() {
  const { t } = useLanguage();
  const {
    settings,
    screen,
    hud,
    bestScore,
    bestLevel,
    statusMessage,
    sessionRef,
    startGame,
    nextLevel,
    pauseGame,
    resumeGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    launch,
    movePaddleTo,
    shareScore,
  } = useBreakoutGame();

  const fill = (key: string, values: Record<string, string | number>) =>
    Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), t(key));

  const levelNumber = `${hud.level + 1}/${LEVEL_COUNT}`;
  const levelName = t(`breakout.levels.${LEVELS[hud.level % LEVELS.length].key}`);
  const inGame = screen !== "menu" && screen !== "settings";
  const shareMessage = t("breakout.share.message");
  const copiedMessage = t("breakout.share.copied");

  const overlay =
    screen === "paused"
      ? { title: t("breakout.pause.title"), description: t("breakout.pause.description") }
      : screen === "level-clear"
        ? { title: t("breakout.levelClear.title"), description: fill("breakout.levelClear.description", { level: hud.level + 1, score: hud.score }) }
        : screen === "victory"
          ? { title: t("breakout.victory.title"), description: fill("breakout.victory.description", { score: hud.score }) }
          : screen === "game-over"
            ? { title: t("breakout.gameOver.title"), description: fill("breakout.gameOver.description", { score: hud.score, level: hud.level + 1 }) }
            : null;

  return (
    <GamePage>
      <GameHeader ns="breakout" title={t("breakout.title")}>
        {inGame ? (
          <GameTag ns="breakout">
            {fill("breakout.hud.levelTag", { level: hud.level + 1, name: levelName })}
          </GameTag>
        ) : null}
        <GameTag ns="breakout" muted>
          {t(`breakout.settings.speed.${settings.ballSpeed}`)}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <BreakoutMenu
              subtitle={t("breakout.menu.subtitle")}
              tagline={t("breakout.menu.tagline")}
              playLabel={t("breakout.menu.play")}
              settingsLabel={t("breakout.menu.settings")}
              shareLabel={t("breakout.menu.share")}
              bestScoreLabel={fill("breakout.hud.bestScore", { score: bestScore })}
              bestLevelLabel={bestLevel > 0 ? fill("breakout.hud.bestLevel", { level: bestLevel, total: LEVEL_COUNT }) : null}
              onPlay={() => void startGame()}
              onSettings={openSettings}
              onShare={() => void shareScore(shareMessage, copiedMessage)}
            />
          ) : screen === "settings" ? (
            <BreakoutSettingsPanel
              title={t("breakout.settings.title")}
              backLabel={t("breakout.settings.back")}
              speedLabel={t("breakout.settings.ballSpeed")}
              speedOptions={{
                slow: t("breakout.settings.speed.slow"),
                normal: t("breakout.settings.speed.normal"),
                fast: t("breakout.settings.speed.fast"),
              }}
              volumeLabel={t("breakout.settings.volume")}
              muteLabel={t("breakout.settings.mute")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <BreakoutCanvas
              sessionRef={sessionRef}
              active={screen === "playing"}
              labels={{
                level: fill("breakout.hud.levelTag", { level: hud.level + 1, name: levelName }),
                launchHint: t("breakout.hud.launchHint"),
              }}
              onMove={movePaddleTo}
              onLaunch={launch}
            >
              {overlay ? (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-ink/50 p-4">
                  <div className="w-full max-w-sm rounded-[20px] bg-surface p-6 text-center shadow-card">
                    <h2 className="font-display text-2xl font-extrabold text-ink">{overlay.title}</h2>
                    <p className="mt-3 text-sm leading-6 text-muted">{overlay.description}</p>
                    <div className="mt-6 grid gap-2">
                      {screen === "paused" ? (
                        <button type="button" onClick={resumeGame} className="min-h-12 rounded-xl bg-breakout px-4 py-3 font-semibold text-ink">
                          {t("breakout.pause.resume")}
                        </button>
                      ) : null}
                      {screen === "level-clear" ? (
                        <button type="button" onClick={nextLevel} className="min-h-12 rounded-xl bg-breakout px-4 py-3 font-semibold text-ink">
                          {t("breakout.levelClear.next")}
                        </button>
                      ) : null}
                      {screen === "game-over" || screen === "victory" ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void shareScore(shareMessage, copiedMessage, false)}
                            className="min-h-11 rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Share2 size={16} aria-hidden="true" />
                              {t("breakout.hud.share")}
                            </span>
                          </button>
                          <button type="button" onClick={() => void startGame()} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                            {t("breakout.gameOver.retry")}
                          </button>
                        </>
                      ) : null}
                      <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                        {t("breakout.gameOver.menu")}
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </BreakoutCanvas>
          )
        }
        panel={
          <>
            <PanelCard>
              <BreakoutHud
                scoreTitle={t("breakout.layout.score")}
                bestTitle={t("breakout.layout.best")}
                levelTitle={t("breakout.layout.level")}
                livesTitle={t("breakout.layout.lives")}
                score={hud.score}
                bestScore={Math.max(bestScore, hud.score)}
                level={levelNumber}
                lives={hud.lives}
              />

              <ActionGrid cols={2}>
                <ActionButton
                  icon={screen === "paused" ? <Play size={20} /> : <Pause size={20} />}
                  label={screen === "paused" ? t("breakout.hud.resume") : t("breakout.hud.pause")}
                  onClick={screen === "paused" ? resumeGame : pauseGame}
                  disabled={screen !== "playing" && screen !== "paused"}
                />
                <ActionButton
                  icon={<Settings size={20} />}
                  label={t("breakout.menu.settings")}
                  onClick={openSettings}
                  pressed={screen === "settings"}
                  disabled={screen === "playing"}
                />
                <ActionButton
                  icon={<Share2 size={20} />}
                  label={t("breakout.hud.share")}
                  onClick={() => void shareScore(shareMessage, copiedMessage)}
                />
                <ActionButton icon={<House size={20} />} label={t("breakout.layout.menu")} onClick={goToMenu} disabled={screen === "menu"} />
              </ActionGrid>

              <PrimaryButton onClick={() => void startGame()}>{t("breakout.layout.newGame")}</PrimaryButton>

              {statusMessage ? (
                <p className="text-sm font-semibold leading-6 text-breakout-ink" role="status">
                  {statusMessage}
                </p>
              ) : null}
            </PanelCard>

            <PanelCard className="!gap-3">
              <PanelTitle>{t("breakout.powerUps.title")}</PanelTitle>
              <div className="grid gap-2">
                {POWER_UPS.map((kind) => (
                  <div key={kind} className="flex items-center gap-3 rounded-xl bg-chip px-4 py-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-8 shrink-0 items-center justify-center rounded-md text-xs font-extrabold text-ink"
                      style={{ backgroundColor: POWER_UP_STYLE[kind].color }}
                    >
                      {POWER_UP_STYLE[kind].glyph}
                    </span>
                    <span className="text-sm leading-5 text-ink">
                      <strong className="font-semibold">{t(`breakout.powerUps.${kind}`)}</strong>
                      <span className="text-muted"> · {t(`breakout.powerUps.${kind}Detail`)}</span>
                    </span>
                  </div>
                ))}
              </div>
            </PanelCard>
          </>
        }
        below={
          <GameFooter ns="breakout" articleSlug="historia-do-quebra-blocos">
            <HowToRow text={t("breakout.help.goal")} />
            <HowToRow
              keys={
                <>
                  <KeyChip>← →</KeyChip>
                  <KeyChip>A D</KeyChip>
                  <KeyChip>{t("breakout.layout.keyMouse")}</KeyChip>
                  <KeyChip>{t("breakout.layout.keySpace")}</KeyChip>
                  <KeyChip>P</KeyChip>
                </>
              }
              text={t("breakout.help.desktop")}
              device="pointer"
            />
            <HowToRow
              keys={
                <>
                  <KeyChip>{t("breakout.layout.keyDrag")}</KeyChip>
                  <KeyChip>{t("breakout.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("breakout.help.mobile")}
              device="touch"
            />
            <HowToRow text={t("breakout.help.bricks")} />
          </GameFooter>
        }
      />
    </GamePage>
  );
}
