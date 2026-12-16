"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { House, Pause, Play, Settings, Share2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { numberLocale } from "@/lib/i18n";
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
import { EXTRA_LIFE_EVERY, ROCK_POINTS, ROCK_RADIUS, WORLD_HEIGHT, WORLD_WIDTH } from "@/components/meteoros/game/engine";
import { drawWorld } from "@/components/meteoros/game/render";
import type { RockSize } from "@/components/meteoros/game/types";
import { MeteorosHud } from "@/components/meteoros/components/meteoros-hud";
import { MeteorosMenu } from "@/components/meteoros/components/meteoros-menu";
import { MeteorosSettingsPanel } from "@/components/meteoros/components/meteoros-settings-panel";
import { MeteorosTouchControls } from "@/components/meteoros/components/meteoros-touch-controls";
import { useMeteorosGame } from "@/components/meteoros/hooks/use-meteoros-game";

const ROCK_SIZES: RockSize[] = ["large", "medium", "small"];
const ASPECT = WORLD_HEIGHT / WORLD_WIDTH;

export function MeteorosGame() {
  const { t, language } = useLanguage();
  const {
    settings,
    screen,
    hud,
    bestScore,
    newRecord,
    statusMessage,
    worldRef,
    renderRef,
    startGame,
    pauseGame,
    resumeGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    setTouchControl,
    shareScore,
  } = useMeteorosGame();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [boardWidth, setBoardWidth] = useState(320);
  // O tabuleiro só existe fora do menu/configurações; os efeitos abaixo rodam de novo quando ele aparece.
  const boardVisible = screen !== "menu" && screen !== "settings";
  const boardHeight = Math.round(boardWidth * ASPECT);

  const shareMessage = t("meteoros.share.message");
  const copiedMessage = t("meteoros.share.copied");
  const bestScoreLabel = t("meteoros.hud.bestScore").replace("{score}", String(bestScore));

  useEffect(() => {
    const element = boardRef.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      const maxHeight = window.innerHeight * 0.62;
      setBoardWidth(Math.floor(Math.max(260, Math.min(entry.contentRect.width, maxHeight / ASPECT))));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [boardVisible]);

  // Prepara o canvas no tamanho do tabuleiro e registra a função de desenho do laço do jogo.
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      renderRef.current = null;
      return;
    }
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(boardWidth * ratio);
    canvas.height = Math.round(boardHeight * ratio);
    canvas.style.width = `${boardWidth}px`;
    canvas.style.height = `${boardHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const render = (world: Parameters<typeof drawWorld>[1], time: number) =>
      drawWorld(context, world, boardWidth, boardHeight, time);
    renderRef.current = render;
    // Desenha o quadro atual (pausado, fim de jogo ou logo depois de redimensionar).
    render(worldRef.current, performance.now());
    return () => {
      renderRef.current = null;
    };
  }, [boardHeight, boardVisible, boardWidth, renderRef, worldRef]);

  const overlay =
    screen === "paused" ? (
      <Overlay
        title={t("meteoros.pause.title")}
        description={t("meteoros.pause.description")}
      >
        <button type="button" onClick={resumeGame} className="min-h-12 rounded-xl bg-meteoros px-4 py-3 font-semibold text-ink">
          {t("meteoros.pause.resume")}
        </button>
        <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
          {t("meteoros.gameOver.menu")}
        </button>
      </Overlay>
    ) : screen === "game-over" ? (
      <Overlay
        title={newRecord ? t("meteoros.gameOver.newRecord") : t("meteoros.gameOver.title")}
        description={t("meteoros.gameOver.description").replace("{score}", String(hud.score)).replace("{wave}", String(hud.wave))}
      >
        <button type="button" onClick={() => void startGame()} className="min-h-12 rounded-xl bg-meteoros px-4 py-3 font-semibold text-ink">
          {t("meteoros.gameOver.retry")}
        </button>
        <button
          type="button"
          onClick={() => void shareScore(shareMessage, copiedMessage, false)}
          className="min-h-11 rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink"
        >
          <span className="inline-flex items-center gap-2">
            <Share2 size={16} aria-hidden="true" />
            {t("meteoros.hud.share")}
          </span>
        </button>
        <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
          {t("meteoros.gameOver.menu")}
        </button>
      </Overlay>
    ) : null;

  return (
    <GamePage>
      <GameHeader ns="meteoros" title={t("meteoros.title")}>
        {boardVisible ? <GameTag ns="meteoros">{t("meteoros.layout.waveTag").replace("{wave}", String(hud.wave))}</GameTag> : null}
        <GameTag ns="meteoros" muted>
          {settings.autoFire ? t("meteoros.settings.autoFire") : t("meteoros.settings.singleFire")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <MeteorosMenu
              subtitle={t("meteoros.menu.subtitle")}
              tagline={t("meteoros.menu.tagline")}
              playLabel={t("meteoros.menu.play")}
              settingsLabel={t("meteoros.menu.settings")}
              shareLabel={t("meteoros.menu.share")}
              bestScoreLabel={bestScoreLabel}
              onPlay={() => void startGame()}
              onSettings={openSettings}
              onShare={() => void shareScore(shareMessage, copiedMessage)}
            />
          ) : screen === "settings" ? (
            <MeteorosSettingsPanel
              title={t("meteoros.settings.title")}
              backLabel={t("meteoros.settings.back")}
              volumeLabel={t("meteoros.settings.volume")}
              muteLabel={t("meteoros.settings.mute")}
              fireModeLabel={t("meteoros.settings.fireMode")}
              autoFireLabel={t("meteoros.settings.autoFire")}
              singleFireLabel={t("meteoros.settings.singleFire")}
              fireModeHint={t("meteoros.settings.fireModeHint")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <div ref={boardRef} className="flex w-full flex-col items-center">
              <div className="relative max-w-full" style={{ width: boardWidth }}>
                <div style={{ width: boardWidth, height: boardHeight, touchAction: "none" }}>
                  <canvas
                    ref={canvasRef}
                    role="img"
                    aria-label={t("meteoros.layout.boardLabel")}
                    className="block rounded-xl"
                    onContextMenu={(event) => event.preventDefault()}
                  />
                </div>
                <MeteorosTouchControls
                  labels={{
                    left: t("meteoros.controls.left"),
                    right: t("meteoros.controls.right"),
                    thrust: t("meteoros.controls.thrust"),
                    fire: t("meteoros.controls.fire"),
                  }}
                  onControl={setTouchControl}
                />
                {overlay}
              </div>
            </div>
          )
        }
        panel={
          <>
            <PanelCard>
              <MeteorosHud
                scoreTitle={t("meteoros.layout.score")}
                bestTitle={t("meteoros.layout.best")}
                livesTitle={t("meteoros.layout.lives")}
                waveTitle={t("meteoros.layout.wave")}
                score={hud.score}
                bestScore={bestScore}
                lives={hud.lives}
                wave={hud.wave}
              />

              <ActionGrid cols={2}>
                <ActionButton
                  icon={screen === "paused" ? <Play size={20} /> : <Pause size={20} />}
                  label={screen === "paused" ? t("meteoros.hud.resume") : t("meteoros.hud.pause")}
                  onClick={screen === "paused" ? resumeGame : pauseGame}
                  disabled={screen !== "playing" && screen !== "paused"}
                />
                <ActionButton
                  icon={<Settings size={20} />}
                  label={t("meteoros.menu.settings")}
                  onClick={openSettings}
                  pressed={screen === "settings"}
                />
                <ActionButton
                  icon={<Share2 size={20} />}
                  label={t("meteoros.hud.share")}
                  onClick={() => void shareScore(shareMessage, copiedMessage)}
                />
                <ActionButton
                  icon={<House size={20} />}
                  label={t("meteoros.layout.menu")}
                  onClick={goToMenu}
                  disabled={screen === "menu"}
                />
              </ActionGrid>

              <PrimaryButton onClick={() => void startGame()}>{t("meteoros.layout.newGame")}</PrimaryButton>

              {statusMessage ? (
                <p className="text-sm font-semibold leading-6 text-meteoros-ink" role="status">
                  {statusMessage}
                </p>
              ) : null}
            </PanelCard>

            <PanelCard className="!gap-3">
              <PanelTitle>{t("meteoros.rocks.title")}</PanelTitle>
              <div className="grid gap-2">
                {ROCK_SIZES.map((size) => (
                  <div key={size} className="flex items-center justify-between rounded-xl bg-chip px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="flex w-6 justify-center" aria-hidden="true">
                        <span
                          className="rounded-full border-2 border-ink bg-meteoros-soft"
                          style={{ width: ROCK_RADIUS[size] / 2.2, height: ROCK_RADIUS[size] / 2.2 }}
                        />
                      </span>
                      <span className="text-sm font-semibold text-ink">{t(`meteoros.rocks.${size}`)}</span>
                    </div>
                    <span className="text-sm font-semibold text-muted">+{ROCK_POINTS[size]}</span>
                  </div>
                ))}
              </div>
              <p className="text-[13px] leading-5 text-muted">
                {t("meteoros.rocks.extraLife").replace("{points}", EXTRA_LIFE_EVERY.toLocaleString(numberLocale[language]))}
              </p>
            </PanelCard>
          </>
        }
        below={
          <GameFooter ns="meteoros" articleSlug="historia-dos-jogos-de-meteoros">
            <HowToRow
              keys={
                <>
                  <KeyChip>← →</KeyChip>
                  <KeyChip>↑</KeyChip>
                  <KeyChip>{t("meteoros.layout.keySpace")}</KeyChip>
                  <KeyChip>P</KeyChip>
                </>
              }
              text={t("meteoros.help.desktop")}
              device="pointer"
            />
            <HowToRow text={t("meteoros.help.mobile")} device="touch" />
            <HowToRow text={t("meteoros.help.goal")} />
          </GameFooter>
        }
      />
    </GamePage>
  );
}

function Overlay({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-ink/50 p-3">
      <div className="w-full max-w-sm rounded-[20px] bg-surface p-5 text-center shadow-card sm:p-6">
        <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
        <div className="mt-5 grid gap-2">{children}</div>
      </div>
    </div>
  );
}
