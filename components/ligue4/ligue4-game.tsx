"use client";

import { House, Keyboard, Mouse, Settings, Share2, Undo2 } from "lucide-react";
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
import { Ligue4Board } from "@/components/ligue4/components/ligue4-board";
import { Ligue4Menu } from "@/components/ligue4/components/ligue4-menu";
import { PieceDot } from "@/components/ligue4/components/ligue4-piece";
import { Ligue4SettingsPanel } from "@/components/ligue4/components/ligue4-settings-panel";
import type { Ligue4Result, Player } from "@/components/ligue4/game/types";
import { useLigue4Game } from "@/components/ligue4/hooks/use-ligue4-game";

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
}

export function Ligue4Game() {
  const { t } = useLanguage();
  const game = useLigue4Game();
  const {
    settings,
    screen,
    board,
    turn,
    humanPlayer,
    vsCpu,
    cpuThinking,
    winner,
    gameOver,
    winSet,
    lastMoveIndex,
    moves,
    currentRecord,
    localScore,
    lastResult,
    statusMessage,
    canUndo,
  } = game;

  const difficultyLabel = t(`ligue4.difficulty.${settings.difficulty}`);
  const modeTag = vsCpu ? fill(t("ligue4.hud.vsCpu"), { difficulty: difficultyLabel }) : t("ligue4.mode.local");

  const playerName = (player: Player) => {
    if (!vsCpu) return t(`ligue4.players.p${player}`);
    return player === humanPlayer ? t("ligue4.players.you") : t("ligue4.players.cpu");
  };

  const recordLabels = vsCpu
    ? [
        fill(t("ligue4.records.wins"), { value: currentRecord.wins }),
        fill(t("ligue4.records.bestStreak"), { value: currentRecord.bestStreak }),
      ]
    : [];

  const shareText = (result: Ligue4Result | null) => {
    if (!result) return t("ligue4.share.invite");
    const difficulty = t(`ligue4.difficulty.${result.difficulty}`);
    return fill(t(`ligue4.share.${result.outcome}`), { difficulty, moves: result.moves });
  };
  const share = () => void game.shareResult(shareText(lastResult), t("ligue4.share.copied"));

  const turnText = gameOver
    ? winner
      ? fill(t("ligue4.hud.wins"), { name: playerName(winner) })
      : t("ligue4.hud.draw")
    : cpuThinking
      ? t("ligue4.hud.thinking")
      : vsCpu
        ? t("ligue4.hud.yourTurn")
        : fill(t("ligue4.hud.turnOf"), { name: playerName(turn) });

  const inGame = screen === "playing" || screen === "over";

  const resultTitle = lastResult ? t(`ligue4.result.${lastResult.outcome}.title`) : "";
  const resultText = lastResult ? t(`ligue4.result.${lastResult.outcome}.description`) : "";

  return (
    <GamePage>
      <GameHeader ns="ligue4" title={t("ligue4.title")}>
        <GameTag ns="ligue4">{modeTag}</GameTag>
        <GameTag ns="ligue4" muted>
          {settings.soundEnabled ? t("ligue4.settings.soundOn") : t("ligue4.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <Ligue4Menu
              mode={settings.mode}
              difficulty={settings.difficulty}
              recordLabels={recordLabels}
              onModeChange={(value) => game.updateSettingsField("mode", value)}
              onDifficultyChange={(value) => game.updateSettingsField("difficulty", value)}
              onPlay={() => void game.startGame()}
              onSettings={game.openSettings}
              onShare={share}
            />
          ) : screen === "settings" ? (
            <Ligue4SettingsPanel settings={settings} onBack={game.closeSettings} onFieldChange={game.updateSettingsField} />
          ) : (
            <Ligue4Board
              board={board}
              turn={turn}
              interactive={screen === "playing" && !gameOver && !cpuThinking}
              winSet={winSet}
              lastMoveIndex={lastMoveIndex}
              animations={settings.animationsEnabled}
              onPlay={game.play}
            />
          )
        }
        panel={
          <PanelCard>
            <div className="flex items-center gap-3 rounded-xl bg-ligue4-soft p-3" role="status" aria-live="polite">
              <PieceDot player={gameOver && winner ? winner : turn} className="h-7 w-7" />
              <p className="font-display text-lg font-extrabold leading-tight text-ligue4-ink">
                {inGame ? turnText : t("ligue4.hud.ready")}
              </p>
            </div>

            <StatRow>
              <Stat label={t("ligue4.layout.moves")} value={moves} />
              <Stat
                label={vsCpu ? t("ligue4.layout.streak") : t("ligue4.layout.score")}
                value={vsCpu ? currentRecord.streak : `${localScore.p1} × ${localScore.p2}`}
                align="end"
              />
            </StatRow>

            {vsCpu ? (
              <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
                <PanelTitle>{fill(t("ligue4.records.title"), { difficulty: difficultyLabel })}</PanelTitle>
                <p className="text-sm font-semibold text-ink">
                  {fill(t("ligue4.records.summary"), {
                    wins: currentRecord.wins,
                    losses: currentRecord.losses,
                    draws: currentRecord.draws,
                  })}
                </p>
                <p className="text-sm font-semibold text-ink">
                  {fill(t("ligue4.records.bestStreak"), { value: currentRecord.bestStreak })}
                </p>
                <p className="text-sm font-semibold text-ink">
                  {fill(t("ligue4.records.fastestWin"), {
                    value:
                      currentRecord.fastestWin === null
                        ? t("ligue4.records.none")
                        : fill(t("ligue4.records.pieces"), { count: currentRecord.fastestWin }),
                  })}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
                <PanelTitle>{t("ligue4.records.session")}</PanelTitle>
                {([1, 2] as Player[]).map((player) => (
                  <p key={player} className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <PieceDot player={player} />
                    {fill(t("ligue4.records.playerWins"), {
                      name: playerName(player),
                      value: player === 1 ? localScore.p1 : localScore.p2,
                    })}
                  </p>
                ))}
                <p className="text-sm font-semibold text-ink">{fill(t("ligue4.records.draws"), { value: localScore.draws })}</p>
              </div>
            )}

            <ActionGrid cols={4}>
              <ActionButton
                icon={<Undo2 size={20} />}
                label={t("ligue4.layout.undo")}
                onClick={game.undo}
                disabled={!canUndo}
              />
              <ActionButton
                icon={<Settings size={20} />}
                label={t("ligue4.layout.settings")}
                title={t("ligue4.menu.settings")}
                onClick={game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("ligue4.layout.share")} onClick={share} title={t("ligue4.menu.share")} />
              <ActionButton icon={<House size={20} />} label={t("ligue4.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={() => void game.startGame()}>{t("ligue4.layout.newGame")}</PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-ligue4-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="ligue4" articleSlug="historia-do-quatro-em-linha">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("ligue4.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("ligue4.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("ligue4.help.line1")}
            />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />← →
                  </KeyChip>
                  <KeyChip>↓ / Enter</KeyChip>
                  <KeyChip>1–7</KeyChip>
                </>
              }
              text={t("ligue4.help.keyboard")}
            />
            <HowToRow text={t("ligue4.help.line2")} />
            <HowToRow text={t("ligue4.help.line3")} />
          </GameFooter>
        }
      />

      {screen === "over" && lastResult ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ligue4-result-title"
              className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card"
            >
              <div className="flex justify-center">
                {winner ? <PieceDot player={winner} className="h-10 w-10" /> : null}
              </div>
              <h2 id="ligue4-result-title" className="mt-3 text-center font-display text-2xl font-extrabold text-ink">
                {lastResult.outcome === "p1" || lastResult.outcome === "p2"
                  ? fill(t("ligue4.hud.wins"), { name: playerName(lastResult.outcome === "p1" ? 1 : 2) })
                  : resultTitle}
              </h2>
              <p className="mt-3 text-center text-sm leading-6 text-muted">{resultText}</p>
              <div className="mt-5 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {fill(t("ligue4.hud.moves"), { value: lastResult.moves })}
                </div>
                {vsCpu ? (
                  <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                    {fill(t("ligue4.records.summaryWithLevel"), {
                      difficulty: difficultyLabel,
                      wins: currentRecord.wins,
                      losses: currentRecord.losses,
                      draws: currentRecord.draws,
                    })}
                  </div>
                ) : null}
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void game.startGame()}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("ligue4.result.retry")}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={game.closeResult} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                    {t("ligue4.result.viewBoard")}
                  </button>
                  <button type="button" onClick={share} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                    {t("ligue4.layout.share")}
                  </button>
                </div>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
                  {t("ligue4.result.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
