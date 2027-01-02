"use client";

import { useEffect, useState } from "react";
import { FlaskConical, House, Lightbulb, RotateCcw, Settings, Share2, Undo2 } from "lucide-react";
import {
  ActionButton,
  ActionGrid,
  BodyPortal,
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
import { useLanguage } from "@/components/language-provider";
import { BottlesBoard } from "@/components/bottles/components/bottles-board";
import { BottlesMenu } from "@/components/bottles/components/bottles-menu";
import { BottlesSettingsPanel } from "@/components/bottles/components/bottles-settings-panel";
import { CAPACITY, DIFFICULTIES, colorCount, isComplete, maxColors } from "@/components/bottles/game/engine";
import type { Bottle } from "@/components/bottles/game/types";
import { useBottlesGame } from "@/components/bottles/hooks/use-bottles-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, String(value)), template);
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function BottlesGame() {
  const { t, messages } = useLanguage();
  const game = useBottlesGame();
  const reducedMotion = useReducedMotion();
  const { settings, screen, bottles, hint, lastResult } = game;

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);

  const inGame = screen === "playing" || screen === "victory";
  const difficulty = inGame && game.game ? game.game.difficulty : settings.difficulty;
  const level = inGame && game.game ? game.game.level : game.menuLevel;
  const difficultyName = t(`bottles.difficulty.${difficulty}`);
  const levelLabel = fill(t("bottles.hud.level"), { level });
  const best = game.progress[difficulty][String(level)];
  const bestLabel = typeof best === "number" ? fill(t("bottles.records.best"), { count: best }) : t("bottles.records.none");
  const solvedCount = Object.keys(game.progress[difficulty]).length;

  const options = DIFFICULTIES.map((id) => ({
    id,
    label: t(`bottles.difficulty.${id}`),
    detail: fill(t("bottles.difficulty.detail"), { count: maxColors(id) }),
    active: id === settings.difficulty,
    onSelect: () => game.updateSettingsField("difficulty", id),
  }));

  const colorNames = messages.bottles.colors;
  const bottleLabel = (index: number, bottle: Bottle) => {
    const name = fill(t("bottles.board.bottle"), { number: index + 1 });
    if (!bottle.length) return `${name}: ${t("bottles.board.empty")}`;
    if (isComplete(bottle)) return `${name}: ${fill(t("bottles.board.complete"), { color: colorNames[bottle[0]] })}`;
    return `${name}: ${[...bottle].reverse().map((color) => colorNames[color]).join(", ")}`;
  };

  const notice =
    hint?.type === "undo"
      ? t(hint.count === 1 ? "bottles.hint.undoOne" : "bottles.hint.undoMany").replace("{count}", String(hint.count))
      : hint?.type === "move"
        ? fill(t("bottles.hint.move"), { from: hint.move.from + 1, to: hint.move.to + 1 })
        : game.stuck
          ? t(game.canAddBottle ? "bottles.hint.stuck" : "bottles.hint.stuckNoExtra")
          : game.statusMessage;

  const resultTotal = lastResult?.moves ?? game.moves;
  const share = () =>
    void game.shareResult(
      fill(t("bottles.share.message"), { level, difficulty: difficultyName, count: resultTotal }),
      t("bottles.share.copied"),
    );

  return (
    <GamePage>
      <GameHeader ns="bottles" title={t("bottles.title")}>
        <GameTag ns="bottles">{`${difficultyName} · ${levelLabel}`}</GameTag>
        <GameTag ns="bottles" muted>
          {fill(t("bottles.hud.colors"), { count: colorCount(difficulty, level) })}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" || (inGame && !bottles) ? (
            <BottlesMenu
              options={options}
              level={game.menuLevel}
              unlocked={game.unlocked}
              levelLabel={levelLabel}
              levelNote={String(level) in game.progress[difficulty] ? bestLabel : t("bottles.menu.unsolved")}
              resumeLabel={
                game.inProgress && game.game
                  ? fill(t("bottles.menu.resume"), {
                      difficulty: t(`bottles.difficulty.${game.game.difficulty}`),
                      level: game.game.level,
                    })
                  : null
              }
              onLevelChange={game.setMenuLevel}
              onPlay={() => game.startLevel(settings.difficulty, game.menuLevel)}
              onResume={game.resume}
              onSettings={game.openSettings}
            />
          ) : screen === "settings" ? (
            <BottlesSettingsPanel
              settings={settings}
              options={options}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : bottles ? (
            <div className="flex w-full max-w-[640px] flex-col gap-4">
              <BottlesBoard
                key={`${difficulty}-${level}`}
                bottles={bottles}
                selected={game.selected}
                hint={hint}
                pourEvent={game.pourEvent}
                refused={game.refused}
                symbols={settings.symbolsEnabled}
                animated={settings.animationsEnabled && !reducedMotion}
                label={t("bottles.board.label")}
                bottleLabel={bottleLabel}
                onTap={game.tapBottle}
              />
              {/* Altura reservada, para o aviso não empurrar as garrafas. */}
              <p className="flex min-h-10 items-center justify-center text-center text-sm font-semibold leading-5 text-bottles-ink" role="status">
                {notice}
              </p>
              <ActionGrid cols={4}>
                <ActionButton icon={<Undo2 size={20} />} label={t("bottles.actions.undo")} onClick={game.undo} disabled={!game.canUndo} />
                <ActionButton
                  icon={<Lightbulb size={20} />}
                  label={t("bottles.actions.hint")}
                  onClick={game.showHint}
                  disabled={screen !== "playing" || game.won}
                />
                <ActionButton
                  icon={<FlaskConical size={20} />}
                  label={t("bottles.actions.extra")}
                  title={t("bottles.actions.extraTitle")}
                  onClick={game.addBottle}
                  disabled={!game.canAddBottle}
                />
                <ActionButton icon={<RotateCcw size={20} />} label={t("bottles.actions.restart")} onClick={game.restart} />
              </ActionGrid>
            </div>
          ) : null
        }
        panel={
          <PanelCard>
            {inGame ? (
              <StatRow>
                <Stat label={t("bottles.hud.moves")} value={game.moves} />
                <Stat label={t("bottles.hud.time")} value={formatTime(game.elapsedSeconds)} align="end" />
              </StatRow>
            ) : null}

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{`${difficultyName} · ${levelLabel}`}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestLabel}</p>
              <p className="text-sm font-semibold text-ink">{fill(t("bottles.records.solved"), { count: solvedCount })}</p>
            </div>

            <ActionGrid cols={2}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("chrome.settings")}
                onClick={game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<House size={20} />} label={t("bottles.actions.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            {inGame ? null : (
              <PrimaryButton onClick={() => game.startLevel(settings.difficulty, game.menuLevel)}>
                {fill(t("bottles.menu.play"), { level: levelLabel })}
              </PrimaryButton>
            )}
          </PanelCard>
        }
        below={
          <GameFooter ns="bottles" articleSlug="historia-dos-jogos-de-separar-cores">
            <HowToRow text={t("bottles.help.line1")} />
            <HowToRow text={t("bottles.help.line2")} />
            <HowToRow text={t("bottles.help.line3")} />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>Tab</KeyChip>
                  <KeyChip>Enter</KeyChip>
                  <KeyChip>U</KeyChip>
                  <KeyChip>H</KeyChip>
                </>
              }
              text={t("bottles.help.keys")}
            />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" && lastResult ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="bottles-result-title"
              className="max-h-full w-full max-w-md overflow-y-auto rounded-[20px] bg-surface p-6 shadow-card"
            >
              <h2 id="bottles-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("bottles.victory.title")}
              </h2>
              <p className="mt-1 text-center text-sm font-semibold text-bottles-ink">{`${difficultyName} · ${levelLabel}`}</p>
              {lastResult.extra || lastResult.newRecord ? (
                <p className="mt-3 text-center text-sm leading-6 text-muted">
                  {t(lastResult.extra ? "bottles.victory.extra" : "bottles.victory.newRecord")}
                </p>
              ) : null}
              <div className="mt-5 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-chip px-3 py-3 font-semibold text-ink">
                  {fill(t("bottles.victory.moves"), { count: lastResult.moves })}
                </div>
                <div className="rounded-xl bg-chip px-3 py-3 font-semibold text-ink">{formatTime(lastResult.elapsedSeconds)}</div>
              </div>
              <div className="mt-6 grid gap-2">
                <button type="button" autoFocus onClick={game.playNext} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("bottles.victory.next")}
                </button>
                <button
                  type="button"
                  onClick={game.restart}
                  className="min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-3 font-semibold text-ink"
                >
                  {t("bottles.victory.retry")}
                </button>
                <button
                  type="button"
                  onClick={share}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-bottles px-4 py-3 font-semibold text-white"
                >
                  <Share2 size={18} aria-hidden="true" />
                  {t("bottles.victory.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <EndGameLinks menuLabel={t("bottles.actions.menu")} onMenu={game.goToMenu} onSettings={game.openSettings} />
              </div>
              {game.statusMessage ? (
                <p className="mt-3 text-center text-sm font-semibold text-bottles-ink" role="status">
                  {game.statusMessage}
                </p>
              ) : null}
            </div>
          </div>
        </BodyPortal>
      ) : null}
      {reviewing && screen === "victory" ? (
        <div className="fixed inset-x-0 bottom-24 z-30 flex justify-center px-4 md:bottom-8">
          <button type="button" onClick={game.playNext} className="min-h-12 rounded-xl bg-ink px-6 font-semibold text-white shadow-card">
            {t("bottles.victory.next")}
          </button>
        </div>
      ) : null}
    </GamePage>
  );
}
