"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { House, Pause, Play, Settings, Share2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import {
  ActionButton,
  ActionGrid,
  EndGameLinks,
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
import { FIELD_HEIGHT, FIELD_WIDTH } from "@/components/paddle/game/engine";
import { drawPaddleField } from "@/components/paddle/game/render";
import type { PaddleDifficulty } from "@/components/paddle/game/types";
import { PaddleHud } from "@/components/paddle/components/paddle-hud";
import { PaddleMenu } from "@/components/paddle/components/paddle-menu";
import { PaddleSettingsPanel } from "@/components/paddle/components/paddle-settings-panel";
import { usePaddleGame } from "@/components/paddle/hooks/use-paddle-game";

const fill = (text: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce((result, [key, value]) => result.replaceAll(`{${key}}`, String(value)), text);

export function PaddleGame() {
  const { t } = useLanguage();
  const {
    settings,
    records,
    screen,
    mode,
    scoreboard,
    winner,
    statusMessage,
    sessionRef,
    renderRef,
    startGame,
    pauseGame,
    resumeGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    pointerMove,
    pointerEnd,
    shareResult,
  } = usePaddleGame();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [fieldWidth, setFieldWidth] = useState(320);
  const boardVisible = screen !== "menu" && screen !== "settings";

  const difficultyNames: Record<PaddleDifficulty, string> = {
    easy: t("paddle.settings.easy"),
    normal: t("paddle.settings.normal"),
    hard: t("paddle.settings.hard"),
  };
  const leftName = mode === "cpu" ? t("paddle.players.you") : t("paddle.players.p1");
  const rightName = mode === "cpu" ? t("paddle.players.cpu") : t("paddle.players.p2");
  const totalWins = records.wins.easy + records.wins.normal + records.wins.hard;

  // O campo ocupa a largura disponível sem passar de ~62% da altura da janela.
  useEffect(() => {
    const element = boardRef.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      const maxByHeight = (window.innerHeight * 0.62 * FIELD_WIDTH) / FIELD_HEIGHT;
      setFieldWidth(Math.max(260, Math.min(entry.contentRect.width, maxByHeight)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [boardVisible]);

  // Prepara o canvas no tamanho certo e registra o desenho que o loop chama a cada quadro.
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      renderRef.current = null;
      return;
    }
    const ratio = window.devicePixelRatio || 1;
    const height = (fieldWidth * FIELD_HEIGHT) / FIELD_WIDTH;
    canvas.width = Math.round(fieldWidth * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${fieldWidth}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const render = () => drawPaddleField(context, sessionRef.current, fieldWidth, performance.now());
    renderRef.current = render;
    render();
  }, [boardVisible, fieldWidth, renderRef, sessionRef]);

  // Redesenha ao pausar/terminar (o loop parado não desenha).
  useEffect(() => {
    renderRef.current?.();
  }, [screen, renderRef]);

  const toField = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * FIELD_HEIGHT,
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.pointerType !== "mouse") {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const { x, y } = toField(event);
    pointerMove(event.pointerId, x, y);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    // Toque só conta enquanto o dedo está na tela; o mouse controla só de passar por cima.
    if (event.pointerType !== "mouse" && event.buttons === 0) {
      return;
    }
    const { x, y } = toField(event);
    pointerMove(event.pointerId, x, y);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.type === "pointerup" && event.pointerType === "mouse") {
      return;
    }
    pointerEnd(event.pointerId);
  };

  const resultTitle = useMemo(() => {
    if (!winner) {
      return "";
    }
    if (mode === "cpu") {
      return winner === "left" ? t("paddle.gameOver.won") : t("paddle.gameOver.lost");
    }
    return fill(t("paddle.gameOver.playerWins"), { player: winner === "left" ? t("paddle.players.p1") : t("paddle.players.p2") });
  }, [mode, t, winner]);

  const shareText = () => {
    if (screen === "game-over" && winner) {
      const values = {
        left: scoreboard.left,
        right: scoreboard.right,
        difficulty: difficultyNames[settings.difficulty].toLowerCase(),
        rally: scoreboard.longestRally,
      };
      if (mode === "versus") {
        return fill(t("paddle.share.versus"), values);
      }
      return fill(winner === "left" ? t("paddle.share.won") : t("paddle.share.lost"), values);
    }
    return fill(t("paddle.share.record"), { wins: totalWins, streak: records.bestStreak, rally: records.longestRally });
  };
  const share = () => void shareResult(shareText(), t("paddle.share.copied"));

  return (
    <GamePage>
      <GameHeader ns="paddle" title={t("paddle.title")}>
        <GameTag ns="paddle">{mode === "cpu" ? difficultyNames[settings.difficulty] : t("paddle.mode.versus")}</GameTag>
        <GameTag ns="paddle" muted>
          {fill(t("paddle.settings.targetValue"), { count: settings.targetScore })}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <PaddleMenu
              subtitle={t("paddle.menu.subtitle")}
              tagline={t("paddle.menu.tagline")}
              recordLabel={fill(t("paddle.menu.record"), { wins: totalWins, streak: records.bestStreak })}
              cpuLabel={t("paddle.menu.cpu")}
              versusLabel={t("paddle.menu.versus")}
              settingsLabel={t("paddle.menu.settings")}
              onPlayCpu={() => void startGame("cpu")}
              onPlayVersus={() => void startGame("versus")}
              onSettings={openSettings}
            />
          ) : screen === "settings" ? (
            <PaddleSettingsPanel
              title={t("paddle.settings.title")}
              backLabel={t("paddle.settings.back")}
              difficultyLabel={t("paddle.settings.difficulty")}
              difficultyNames={difficultyNames}
              targetLabel={t("paddle.settings.target")}
              targetName={(count) => fill(t("paddle.settings.targetValue"), { count })}
              volumeLabel={t("paddle.settings.volume")}
              muteLabel={t("paddle.settings.mute")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <div ref={boardRef} className="relative grid w-full grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-2xl">
              <canvas
                ref={canvasRef}
                role="img"
                aria-label={`${leftName} ${scoreboard.left} × ${scoreboard.right} ${rightName}`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                onPointerLeave={handlePointerEnd}
                className="col-start-1 row-start-1 max-w-full cursor-none rounded-xl"
                style={{ touchAction: "none" }}
              />

              {/* Na mesma célula do quadro: em tela pequena, o quadro cresce para o menu caber inteiro. */}
              {screen === "paused" || screen === "game-over" ? (
                <div className="relative col-start-1 row-start-1 flex h-full w-full items-center justify-center rounded-2xl bg-ink/50 p-3">
                  <div className="w-full max-w-sm rounded-[20px] bg-surface p-5 text-center shadow-card sm:p-6">
                    <h2 className="font-display text-2xl font-extrabold text-ink">
                      {screen === "paused" ? t("paddle.pause.title") : resultTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      {screen === "paused"
                        ? t("paddle.pause.description")
                        : fill(t("paddle.gameOver.description"), {
                            left: scoreboard.left,
                            right: scoreboard.right,
                            rally: scoreboard.longestRally,
                          })}
                    </p>
                    <div className="mt-4 grid gap-2">
                      {screen === "paused" ? (
                        <button type="button" onClick={resumeGame} className="min-h-12 rounded-xl bg-paddle px-4 py-3 font-semibold text-ink">
                          {t("paddle.pause.resume")}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => void startGame(mode)}
                            className="min-h-12 rounded-xl bg-paddle px-4 py-3 font-semibold text-ink"
                          >
                            {t("paddle.gameOver.retry")}
                          </button>
                          <button
                            type="button"
                            onClick={share}
                            className="min-h-11 rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Share2 size={16} aria-hidden="true" />
                              {t("paddle.hud.share")}
                            </span>
                          </button>
                        </>
                      )}
                      <EndGameLinks menuLabel={t("paddle.gameOver.menu")} onMenu={goToMenu} onSettings={screen === "game-over" ? openSettings : undefined} />
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )
        }
        panel={
          <>
            <PanelCard>
              <PaddleHud leftName={leftName} rightName={rightName} left={scoreboard.left} right={scoreboard.right} />

              <ActionGrid cols={2}>
                <ActionButton
                  icon={screen === "paused" ? <Play size={20} /> : <Pause size={20} />}
                  label={screen === "paused" ? t("paddle.hud.resume") : t("paddle.hud.pause")}
                  onClick={screen === "paused" ? resumeGame : pauseGame}
                  disabled={screen !== "playing" && screen !== "paused"}
                />
                <ActionButton
                  icon={<Settings size={20} />}
                  label={t("paddle.menu.settings")}
                  onClick={openSettings}
                  pressed={screen === "settings"}
                />
                <ActionButton icon={<Share2 size={20} />} label={t("paddle.hud.share")} onClick={share} />
                <ActionButton icon={<House size={20} />} label={t("paddle.layout.menu")} onClick={goToMenu} disabled={screen === "menu"} />
              </ActionGrid>

              <PrimaryButton onClick={() => void startGame(mode)}>{t("paddle.layout.newGame")}</PrimaryButton>

              {statusMessage ? (
                <p className="text-sm font-semibold leading-6 text-paddle-ink" role="status">
                  {statusMessage}
                </p>
              ) : null}
            </PanelCard>

            <PanelCard className="!gap-3">
              <PanelTitle>{t("paddle.records.title")}</PanelTitle>
              <div className="grid gap-2">
                {(["easy", "normal", "hard"] as const).map((difficulty) => (
                  <div key={difficulty} className="flex items-center justify-between rounded-xl bg-chip px-4 py-2.5">
                    <span className="text-sm font-semibold text-ink">{fill(t("paddle.records.wins"), { difficulty: difficultyNames[difficulty] })}</span>
                    <span className="text-sm font-semibold tabular-nums text-muted">{records.wins[difficulty]}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between rounded-xl bg-chip px-4 py-2.5">
                  <span className="text-sm font-semibold text-ink">{t("paddle.records.streak")}</span>
                  <span className="text-sm font-semibold tabular-nums text-muted">{records.bestStreak}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-chip px-4 py-2.5">
                  <span className="text-sm font-semibold text-ink">{t("paddle.records.rally")}</span>
                  <span className="text-sm font-semibold tabular-nums text-muted">{records.longestRally}</span>
                </div>
              </div>
            </PanelCard>
          </>
        }
        below={
          <GameFooter ns="paddle" articleSlug="historia-dos-jogos-de-raquete">
            <HowToRow text={t("paddle.help.goal")} />
            <HowToRow
              keys={
                <>
                  <KeyChip>W S</KeyChip>
                  <KeyChip>↑ ↓</KeyChip>
                  <KeyChip>P</KeyChip>
                  <KeyChip>{t("paddle.layout.keySpace")}</KeyChip>
                </>
              }
              text={t("paddle.help.desktop")}
              device="pointer"
            />
            <HowToRow keys={<KeyChip>{t("paddle.layout.keyDrag")}</KeyChip>} text={t("paddle.help.mobile")} device="touch" />
          </GameFooter>
        }
      />
    </GamePage>
  );
}
