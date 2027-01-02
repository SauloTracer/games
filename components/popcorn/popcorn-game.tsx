"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Heart, House, Pause, Play, Settings, Share2 } from "lucide-react";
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
  Stat,
  StatRow,
} from "@/components/game-layout";
import { PopcornItemIcon } from "@/components/popcorn/components/popcorn-item-icon";
import { PopcornMenu } from "@/components/popcorn/components/popcorn-menu";
import { PopcornSettingsPanel } from "@/components/popcorn/components/popcorn-settings-panel";
import { PopcornTouchControls, RollIcon } from "@/components/popcorn/components/popcorn-touch-controls";
import { drawWorld } from "@/components/popcorn/game/render";
import type { ItemKind, PopcornWorld } from "@/components/popcorn/game/types";
import { usePopcornGame } from "@/components/popcorn/hooks/use-popcorn-game";

const ITEMS: ItemKind[] = ["gold", "butter", "cob", "pepper", "heart"];

export function PopcornGame() {
  const { t } = useLanguage();
  const {
    settings, screen, hud, bestScore, unlocked, newRecord, statusMessage, worldRef, renderRef,
    startGame, nextStage, goTo, updateSettingsField, act, setTouchDirection, shareScore,
  } = usePopcornGame();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [boardSize, setBoardSize] = useState(320);
  const boardVisible = screen !== "menu" && screen !== "settings" && hud !== null;
  const stage = hud?.stage ?? unlocked;

  const share = () =>
    void shareScore(t("popcorn.share.message").replace("{score}", String(Math.max(hud?.score ?? 0, bestScore))), t("popcorn.share.copied"));

  useEffect(() => {
    const element = boardRef.current;
    if (!element) return;
    const measure = () => {
      // No toque, o direcional precisa caber na tela junto com o campo.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const maxHeight = touch ? window.innerHeight - 350 : window.innerHeight * 0.72;
      setBoardSize(Math.floor(Math.max(260, Math.min(element.clientWidth, maxHeight, 620))));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [boardVisible]);

  // No celular, começa a partida com o campo e os controles inteiros na tela.
  useEffect(() => {
    if (boardVisible && window.matchMedia("(pointer: coarse)").matches) {
      boardRef.current?.scrollIntoView({ block: "start" });
    }
  }, [boardVisible]);

  // Prepara o canvas no tamanho do tabuleiro e registra a função de desenho do laço do jogo.
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = canvas.height = Math.round(boardSize * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const render = (world: PopcornWorld, time: number) => drawWorld(context, world, boardSize, time);
    renderRef.current = render;
    // Desenha o quadro atual (pausado ou logo depois de redimensionar).
    if (worldRef.current) render(worldRef.current, performance.now());
    return () => {
      renderRef.current = null;
    };
  }, [boardSize, boardVisible, renderRef, worldRef]);

  const main = "min-h-12 rounded-xl bg-popcorn px-4 py-3 font-semibold text-white";
  const endLinks = <EndGameLinks menuLabel={t("popcorn.end.menu")} onMenu={() => goTo("menu")} onSettings={() => goTo("settings")} />;
  const shareButton = (
    <button type="button" onClick={share} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink">
      <Share2 size={16} aria-hidden="true" />
      {t("popcorn.layout.share")}
    </button>
  );
  const fill = (key: string) =>
    t(key)
      .replace("{score}", String(hud?.score ?? 0))
      .replace("{bonus}", String(hud?.timeBonus ?? 0))
      .replace("{stage}", String(stage + 1));

  let overlay: ReactNode = null;
  if (screen === "paused") {
    overlay = (
      <Overlay title={t("popcorn.pause.title")} description={t("popcorn.pause.description")}>
        <button type="button" onClick={() => goTo("playing")} className={main}>{t("popcorn.pause.resume")}</button>
        <EndGameLinks menuLabel={t("popcorn.end.menu")} onMenu={() => goTo("menu")} />
      </Overlay>
    );
  } else if (screen === "stage-clear") {
    overlay = (
      <Overlay title={fill("popcorn.end.clearTitle")} description={fill("popcorn.end.clearText")}>
        <button type="button" onClick={nextStage} className={main}>{t("popcorn.end.next")}</button>
        {endLinks}
      </Overlay>
    );
  } else if (screen === "finished" || screen === "game-over") {
    const finished = screen === "finished";
    overlay = (
      <Overlay
        title={finished ? t("popcorn.end.finishedTitle") : newRecord ? t("popcorn.end.newRecord") : t("popcorn.end.overTitle")}
        description={fill(finished ? "popcorn.end.finishedText" : "popcorn.end.overText")}
      >
        <button type="button" onClick={() => startGame(finished ? 0 : stage)} className={main}>
          {t(finished ? "popcorn.end.again" : "popcorn.end.retry")}
        </button>
        {shareButton}
        {endLinks}
      </Overlay>
    );
  }

  return (
    <GamePage>
      <GameHeader ns="popcorn" title={t("popcorn.title")}>
        {boardVisible ? <GameTag ns="popcorn">{fill("popcorn.layout.stageTag")}</GameTag> : null}
        <GameTag ns="popcorn" muted>{t(`popcorn.settings.${settings.difficulty}`)}</GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <PopcornMenu unlocked={unlocked} bestScore={bestScore} onPlay={startGame} onSettings={() => goTo("settings")} />
          ) : screen === "settings" ? (
            <PopcornSettingsPanel settings={settings} onBack={() => goTo("menu")} onFieldChange={updateSettingsField} />
          ) : (
            <div ref={boardRef} className="flex w-full min-w-0 scroll-mt-[72px] flex-col items-center">
              <div className="mb-2 flex items-center justify-between gap-3 text-sm font-bold tabular-nums text-ink" style={{ width: boardSize }}>
                <span className="flex items-center gap-1" role="img" aria-label={`${t("popcorn.layout.lives")}: ${hud?.lives ?? 0}`}>
                  {Array.from({ length: hud?.lives ?? 0 }, (_, index) => (
                    <Heart key={index} size={17} fill="#E4577A" stroke="#7A1F3C" aria-hidden="true" />
                  ))}
                </span>
                <span className={`flex items-center gap-1.5 ${hud?.rollReady ? "" : "opacity-35"}`} title={t("popcorn.controls.roll")}>
                  <RollIcon size={20} />
                </span>
                <span className="flex items-center" role="img" aria-label={`${t("popcorn.items.gold")}: ${hud?.gold ?? 0}/${hud?.goldTotal ?? 0}`}>
                  <PopcornItemIcon kind="gold" size={26} />
                  {hud?.gold ?? 0}/{hud?.goldTotal ?? 0}
                </span>
                <span>{hud?.score ?? 0}</span>
              </div>
              <div className="relative" style={{ width: boardSize, minHeight: boardSize }}>
                <canvas
                  ref={canvasRef}
                  role="img"
                  aria-label={t("popcorn.layout.boardLabel")}
                  className="block rounded-xl"
                  style={{ width: boardSize, height: boardSize, touchAction: "none" }}
                  onContextMenu={(event) => event.preventDefault()}
                />
                {overlay}
              </div>
              <PopcornTouchControls rollReady={hud?.rollReady ?? false} onDirection={setTouchDirection} onAction={act} />
            </div>
          )
        }
        panel={
          <>
            <PanelCard>
              <StatRow>
                <Stat label={t("popcorn.layout.score")} value={hud?.score ?? 0} />
                <Stat label={t("popcorn.layout.best")} value={bestScore} align="end" />
              </StatRow>
              <StatRow>
                <Stat label={t("popcorn.layout.reach")} value={hud?.reach ?? 2} />
                <Stat label={t("popcorn.layout.cobs")} value={hud?.maxCobs ?? 1} align="end" />
              </StatRow>
              <ActionGrid cols={2}>
                <ActionButton
                  icon={screen === "paused" ? <Play size={20} /> : <Pause size={20} />}
                  label={t(screen === "paused" ? "popcorn.pause.resume" : "popcorn.layout.pause")}
                  onClick={() => goTo(screen === "paused" ? "playing" : "paused")}
                  disabled={screen !== "playing" && screen !== "paused"}
                />
                <ActionButton icon={<Settings size={20} />} label={t("popcorn.settings.title")} onClick={() => goTo("settings")} pressed={screen === "settings"} />
                <ActionButton icon={<Share2 size={20} />} label={t("popcorn.layout.share")} onClick={share} />
                <ActionButton icon={<House size={20} />} label={t("popcorn.layout.menu")} onClick={() => goTo("menu")} disabled={screen === "menu"} />
              </ActionGrid>
              <PrimaryButton onClick={() => startGame(stage)}>
                {t(boardVisible ? "popcorn.layout.restart" : "popcorn.menu.play")}
              </PrimaryButton>
              {statusMessage ? <p role="status" className="text-sm font-semibold leading-6 text-popcorn-ink">{statusMessage}</p> : null}
            </PanelCard>

            <PanelCard className="!gap-3">
              <PanelTitle>{t("popcorn.items.title")}</PanelTitle>
              {ITEMS.map((kind) => (
                <div key={kind} className="flex items-center gap-3">
                  <PopcornItemIcon kind={kind} />
                  <p className="text-sm leading-5 text-muted">
                    <strong className="text-ink">{t(`popcorn.items.${kind}`)}</strong>: {t(`popcorn.items.${kind}Text`)}
                  </p>
                </div>
              ))}
            </PanelCard>
          </>
        }
        below={
          <GameFooter ns="popcorn" articleSlug="tatu-pipoca-por-que-o-milho-estoura">
            <HowToRow text={t("popcorn.help.goal")} />
            <HowToRow
              keys={
                <>
                  <KeyChip>← ↑ ↓ →</KeyChip>
                  <KeyChip>{t("popcorn.help.space")}</KeyChip>
                  <KeyChip>Shift</KeyChip>
                  <KeyChip>P</KeyChip>
                </>
              }
              text={t("popcorn.help.desktop")}
              device="pointer"
            />
            <HowToRow text={t("popcorn.help.mobile")} device="touch" />
            <HowToRow text={t("popcorn.help.burst")} />
            <HowToRow text={t("popcorn.help.roll")} />
            <HowToRow text={t("popcorn.help.pests")} />
          </GameFooter>
        }
      />
    </GamePage>
  );
}

function Overlay({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-ink/50 p-3">
      <div className="w-full max-w-sm rounded-[20px] bg-surface p-5 text-center shadow-card">
        <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
        <div className="mt-4 grid gap-2">{children}</div>
      </div>
    </div>
  );
}
