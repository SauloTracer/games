"use client";

import { useEffect, useState } from "react";
import { House, Mouse, Settings, Share2, Undo2 } from "lucide-react";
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
import { ReversiBoard } from "@/components/reversi/components/reversi-board";
import { ReversiMenu } from "@/components/reversi/components/reversi-menu";
import { ReversiSettingsPanel } from "@/components/reversi/components/reversi-settings-panel";
import type { Player, ReversiDifficulty } from "@/components/reversi/game/types";
import { useReversiGame } from "@/components/reversi/hooks/use-reversi-game";

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
}

function Disc({ player }: { player: Player }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-4 w-4 shrink-0 rounded-full ${player === 1 ? "bg-ink" : "border border-line-strong bg-white"}`}
    />
  );
}

export function ReversiGame() {
  const { t } = useLanguage();
  const game = useReversiGame();
  const {
    settings,
    screen,
    board,
    turn,
    human,
    lastMove,
    flipped,
    passed,
    validMoves,
    score,
    isCpuTurn,
    canUndo,
    moveCount,
    currentRecord,
    lastResult,
    statusMessage,
  } = game;

  // O resultado aparece por cima do tabuleiro; "Ver tabuleiro" fecha o aviso para conferir a posição final.
  const [resultOpen, setResultOpen] = useState(false);
  useEffect(() => {
    setResultOpen(screen === "finished");
  }, [screen]);

  const difficultyName = (difficulty: ReversiDifficulty) => t(`reversi.settings.${difficulty}`);
  const vsCpu = settings.mode === "cpu";
  const inGame = screen === "playing" || screen === "finished";

  /** Nome de cada cor na partida: "Você"/"Computador" contra a máquina, "Pretas"/"Brancas" a dois. */
  const sideName = (player: Player) => {
    if (vsCpu && inGame) {
      return player === human ? t("reversi.hud.you") : t("reversi.hud.cpu");
    }
    return player === 1 ? t("reversi.hud.black") : t("reversi.hud.white");
  };

  const turnText =
    screen !== "playing" || turn === null
      ? ""
      : vsCpu
        ? isCpuTurn
          ? t("reversi.hud.turnCpu")
          : t("reversi.hud.turnYou")
        : turn === 1
          ? t("reversi.hud.turnBlack")
          : t("reversi.hud.turnWhite");

  const passText =
    screen === "playing" && passed !== null
      ? fill(t("reversi.hud.passed"), { player: sideName(passed) })
      : "";

  const modeLabel = vsCpu
    ? fill(t("reversi.menu.modeCpu"), { difficulty: difficultyName(settings.difficulty) })
    : t("reversi.menu.modeLocal");

  const recordLine = fill(t("reversi.menu.record"), {
    wins: currentRecord.wins,
    losses: currentRecord.losses,
    draws: currentRecord.draws,
  });

  const resultTitle = (() => {
    if (!lastResult) return "";
    if (lastResult.winner === 0) return t("reversi.result.draw");
    if (lastResult.human !== null) {
      return lastResult.winner === lastResult.human ? t("reversi.result.win") : t("reversi.result.lose");
    }
    return lastResult.winner === 1 ? t("reversi.result.blackWins") : t("reversi.result.whiteWins");
  })();

  const scoreLine = lastResult
    ? fill(t("reversi.result.score"), { black: lastResult.black, white: lastResult.white })
    : "";

  const share = () => {
    const base = lastResult ?? { black: score.black, white: score.white };
    void game.shareResult(fill(t("reversi.share.message"), { black: base.black, white: base.white }), t("reversi.share.copied"));
  };

  return (
    <GamePage>
      <GameHeader ns="reversi" title={t("reversi.title")}>
        <GameTag ns="reversi">{modeLabel}</GameTag>
        <GameTag ns="reversi" muted>
          {settings.soundEnabled ? t("reversi.settings.soundOn") : t("reversi.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <ReversiMenu
              subtitle={t("reversi.menu.subtitle")}
              tagline={t("reversi.menu.tagline")}
              modeLabel={modeLabel}
              recordLabel={vsCpu ? recordLine : null}
              playLabel={t("reversi.menu.play")}
              settingsLabel={t("reversi.menu.settings")}
              onPlay={() => void game.startGame()}
              onSettings={game.openSettings}
            />
          ) : screen === "settings" ? (
            <ReversiSettingsPanel
              settings={settings}
              labels={{
                title: t("reversi.settings.title"),
                back: t("reversi.settings.back"),
                mode: t("reversi.settings.mode"),
                difficulty: t("reversi.settings.difficulty"),
                color: t("reversi.settings.color"),
                hints: t("reversi.settings.hints"),
                sound: t("reversi.settings.sound"),
              }}
              modeOptions={[
                { value: "cpu", label: t("reversi.settings.modeCpu") },
                { value: "local", label: t("reversi.settings.modeLocal") },
              ]}
              difficultyOptions={(["easy", "medium", "hard"] as const).map((value) => ({ value, label: difficultyName(value) }))}
              colorOptions={[
                { value: "black", label: t("reversi.settings.colorBlack") },
                { value: "white", label: t("reversi.settings.colorWhite") },
                { value: "random", label: t("reversi.settings.colorRandom") },
              ]}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : (
            <ReversiBoard
              board={board}
              validMoves={validMoves}
              showHints={settings.showHints}
              lastMove={lastMove}
              flipped={flipped}
              activePlayer={screen === "playing" && !isCpuTurn ? turn : null}
              onPlay={game.playHuman}
              labels={{
                board: t("reversi.board.label"),
                black: t("reversi.board.black"),
                white: t("reversi.board.white"),
                empty: t("reversi.board.empty"),
                playHere: t("reversi.board.playHere"),
              }}
            />
          )
        }
        panel={
          <PanelCard>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map((player) => {
                const active = screen === "playing" && turn === player;
                return (
                  <div
                    key={player}
                    className={`flex flex-col gap-1 rounded-xl border-2 p-3 transition ${
                      active ? "border-reversi bg-reversi-soft" : "border-transparent bg-chip"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2 text-[13px] font-bold text-subtle">
                      <Disc player={player} />
                      <span className="truncate">{sideName(player)}</span>
                    </span>
                    <span className="font-display text-3xl font-extrabold text-ink">
                      {player === 1 ? score.black : score.white}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="min-h-6 text-sm font-semibold leading-6 text-reversi-ink" role="status" aria-live="polite">
              {screen === "finished" && lastResult ? <p>{resultTitle}</p> : null}
              {passText ? <p>{passText}</p> : null}
              {turnText ? <p>{turnText}</p> : null}
              {screen === "playing" ? (
                <p className="font-normal text-muted">{fill(t("reversi.hud.moves"), { value: moveCount })}</p>
              ) : null}
            </div>

            {vsCpu ? (
              <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
                <PanelTitle>{fill(t("reversi.records.title"), { difficulty: difficultyName(settings.difficulty) })}</PanelTitle>
                <p className="text-sm font-semibold text-ink">{recordLine}</p>
                <p className="text-sm font-semibold text-ink">
                  {fill(t("reversi.records.bestMargin"), {
                    value: currentRecord.bestMargin === null ? t("reversi.records.none") : `+${currentRecord.bestMargin}`,
                  })}
                </p>
              </div>
            ) : (
              <p className="rounded-xl bg-chip p-3 text-sm leading-6 text-muted">{t("reversi.records.localNote")}</p>
            )}

            <ActionGrid cols={4}>
              <ActionButton icon={<Undo2 size={20} />} label={t("reversi.layout.undo")} onClick={game.undo} disabled={!canUndo} />
              <ActionButton
                icon={<Settings size={20} />}
                label={t("reversi.layout.settings")}
                title={t("reversi.menu.settings")}
                onClick={game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("reversi.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("reversi.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={() => void game.startGame()}>
              {inGame ? t("reversi.layout.newGame") : t("reversi.menu.play")}
            </PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-reversi-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="reversi" articleSlug="historia-do-reversi">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("reversi.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("reversi.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("reversi.help.line1")}
            />
            <HowToRow text={t("reversi.help.line2")} />
            <HowToRow text={t("reversi.help.line3")} />
          </GameFooter>
        }
      />

      {screen === "finished" && resultOpen && lastResult ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="reversi-result-title" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="reversi-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {resultTitle}
              </h2>
              <p className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                <Disc player={1} />
                {scoreLine}
                <Disc player={2} />
              </p>
              {lastResult.human !== null ? (
                <p className="mt-3 text-center text-sm leading-6 text-muted">
                  {fill(t("reversi.result.level"), { difficulty: difficultyName(lastResult.difficulty) })}
                </p>
              ) : null}
              <div className="mt-6 grid gap-2">
                <button type="button" onClick={() => void game.startGame()} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("reversi.result.retry")}
                </button>
                <button type="button" onClick={() => setResultOpen(false)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("reversi.result.review")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("reversi.menu.share")}
                </button>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("reversi.result.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
