"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, House, Keyboard, Lightbulb, Settings, Share2, SpellCheck, WholeWord } from "lucide-react";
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
  PrimaryButton,
  Stat,
  StatRow,
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { CrosswordBoard } from "@/components/crossword/components/crossword-board";
import { CrosswordClues } from "@/components/crossword/components/crossword-clues";
import { CrosswordKeyboard } from "@/components/crossword/components/crossword-keyboard";
import { CrosswordMenu } from "@/components/crossword/components/crossword-menu";
import { CrosswordSettingsPanel } from "@/components/crossword/components/crossword-settings-panel";
import { difficultySpecs } from "@/components/crossword/game/generator";
import type { CrosswordDifficulty } from "@/components/crossword/game/types";
import { useCrosswordGame } from "@/components/crossword/hooks/use-crossword-game";

const DIFFICULTIES: CrosswordDifficulty[] = ["easy", "medium", "hard"];

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

export function CrosswordGame() {
  const { t, language } = useLanguage();
  const game = useCrosswordGame(language);
  const { settings, screen, puzzle, letters, activeEntry, lastResult, status, generating } = game;

  // Fecha o resultado para rever a grade pronta; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);

  // No celular, leva a grade para logo abaixo do cabeçalho, com a dica e o teclado à vista.
  const playAreaRef = useRef<HTMLDivElement | null>(null);
  const showPlayArea = useCallback(() => {
    if (window.matchMedia("(max-width: 899px)").matches) {
      playAreaRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, []);
  useEffect(() => {
    if (screen === "playing") {
      showPlayArea();
    }
  }, [puzzle, screen, showPlayArea]);

  const inGame = (screen === "playing" || screen === "victory") && puzzle !== null;
  const playing = screen === "playing" && puzzle !== null;
  const difficulty = puzzle && screen !== "menu" ? puzzle.difficulty : settings.difficulty;
  const difficultyLabel = (value: CrosswordDifficulty) => t(`crossword.difficulty.${value}`);
  const bestTime = (value: CrosswordDifficulty) => {
    const best = game.records[value]?.bestTimeSeconds ?? null;
    return t("crossword.menu.bestTime").replace("{value}", best === null ? "--" : formatTime(best));
  };
  const statusText = status
    ? t(`crossword.status.${status.kind}${"count" in status && status.count === 1 ? "One" : ""}`).replace(
        "{count}",
        "count" in status ? String(status.count) : "",
      )
    : "";

  const filledWords = puzzle?.entries.filter((entry) => entry.cells.every((cell) => letters[cell])).length ?? 0;

  const share = () =>
    void game.shareText(
      screen === "victory" && lastResult
        ? t(lastResult.daily ? "crossword.share.daily" : "crossword.share.message")
            .replace("{difficulty}", difficultyLabel(lastResult.difficulty).toLowerCase())
            .replace("{time}", formatTime(lastResult.elapsedSeconds))
        : t("crossword.share.invite"),
    );
  const again = () => game.startGame(puzzle && !puzzle.daily ? puzzle.difficulty : settings.difficulty);

  return (
    <GamePage>
      <GameHeader ns="crossword" title={t("crossword.title")}>
        <GameTag ns="crossword">
          {inGame && puzzle.daily ? `${t("crossword.menu.daily")} · ` : ""}
          {difficultyLabel(difficulty)}
        </GameTag>
        <span className="max-[899px]:hidden">
          <GameTag ns="crossword" muted>
            {settings.soundEnabled ? t("crossword.settings.soundOn") : t("crossword.settings.soundOff")}
          </GameTag>
        </span>
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <CrosswordSettingsPanel
              title={t("crossword.layout.settings")}
              backLabel={t("crossword.settings.back")}
              showErrorsLabel={t("crossword.settings.showErrors")}
              showErrorsHint={t("crossword.settings.showErrorsHint")}
              soundLabel={t("crossword.settings.sound")}
              settings={settings}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : inGame ? (
            <div className="flex w-full flex-col gap-3 min-[1100px]:flex-row min-[1100px]:gap-6">
              <div ref={playAreaRef} className="flex min-w-0 scroll-mt-[68px] flex-col gap-2 min-[900px]:gap-3 min-[1100px]:w-[62%] min-[1100px]:shrink-0">
                <CrosswordBoard
                  puzzle={puzzle}
                  letters={letters}
                  revealed={game.revealed}
                  errors={game.errors}
                  selected={playing ? game.selected : null}
                  activeEntry={activeEntry}
                  gridLabel={t("crossword.board.grid")}
                  cellLabel={t("crossword.board.cell")}
                  emptyLabel={t("crossword.board.empty")}
                  onSelect={(cell) => (playing ? game.selectCell(cell) : undefined)}
                />
                {playing && activeEntry ? (
                  <>
                    <div className="flex items-stretch gap-1 rounded-xl bg-crossword-soft">
                      <button
                        type="button"
                        onClick={() => game.stepEntry(-1)}
                        aria-label={t("crossword.board.previous")}
                        className="flex w-11 shrink-0 items-center justify-center rounded-l-xl text-crossword-ink hover:bg-crossword"
                      >
                        <ChevronLeft size={22} aria-hidden="true" />
                      </button>
                      <p aria-live="polite" className="flex min-h-[72px] min-w-0 flex-1 flex-col justify-center py-1.5 text-center leading-5 min-[900px]:min-h-14">
                        <span className="text-xs font-bold text-crossword-ink">
                          {activeEntry.number} {t(`crossword.board.${activeEntry.direction}One`)} ·{" "}
                          {t("crossword.board.letters").replace("{count}", String(activeEntry.cells.length))}
                        </span>
                        <span className="text-sm font-semibold text-ink min-[900px]:text-[15px]">{activeEntry.clue}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => game.stepEntry(1)}
                        aria-label={t("crossword.board.next")}
                        className="flex w-11 shrink-0 items-center justify-center rounded-r-xl text-crossword-ink hover:bg-crossword"
                      >
                        <ChevronRight size={22} aria-hidden="true" />
                      </button>
                    </div>
                    <CrosswordKeyboard
                      language={language}
                      label={t("crossword.board.keyboard")}
                      eraseLabel={t("crossword.board.erase")}
                      onLetter={game.inputLetter}
                      onErase={game.erase}
                    />
                  </>
                ) : null}
                <p role="status" className={`text-center text-sm font-semibold leading-6 text-crossword-ink ${statusText ? "" : "sr-only"}`}>
                  {statusText}
                </p>
              </div>
              <div className="relative min-w-0 flex-1 min-[1100px]:min-h-[420px]">
                <CrosswordClues
                  entries={puzzle.entries}
                  letters={letters}
                  activeIndex={playing ? game.activeIndex : null}
                  acrossLabel={t("crossword.board.across")}
                  downLabel={t("crossword.board.down")}
                  onSelect={(index) => {
                    if (playing) {
                      game.selectEntry(index);
                      showPlayArea();
                    }
                  }}
                />
              </div>
            </div>
          ) : (
            <CrosswordMenu
              subtitle={t("crossword.menu.subtitle")}
              tagline={t("crossword.menu.tagline")}
              playLabel={generating ? t("crossword.menu.generating") : t("crossword.menu.play")}
              dailyLabel={game.dailySolved ? t("crossword.menu.dailyDone") : t("crossword.menu.daily")}
              continueLabel={t("crossword.menu.continue")}
              settingsLabel={t("crossword.layout.settings")}
              difficultyTitle={t("crossword.layout.difficulty")}
              difficulty={settings.difficulty}
              difficultyOptions={DIFFICULTIES.map((value) => ({
                value,
                label: difficultyLabel(value),
                detail: `${difficultySpecs[value].size}x${difficultySpecs[value].size}`,
              }))}
              stats={[
                bestTime(settings.difficulty),
                t("crossword.menu.solved").replace("{count}", String(game.records[settings.difficulty]?.solved ?? 0)),
              ]}
              hasSave={game.hasSave}
              generating={generating}
              onDifficulty={(value) => game.updateSettingsField("difficulty", value)}
              onPlay={() => game.startGame(settings.difficulty)}
              onDaily={game.startDaily}
              onContinue={game.continueGame}
              onSettings={game.openSettings}
            />
          )
        }
        panel={
          <PanelCard className="max-[899px]:gap-3 max-[899px]:p-4">
            <StatRow>
              <Stat label={t("crossword.layout.time")} value={formatTime(screen === "menu" ? 0 : game.elapsedSeconds)} />
              <Stat
                label={t("crossword.layout.words")}
                value={inGame ? `${filledWords}/${puzzle.entries.length}` : "--"}
                align="end"
              />
            </StatRow>

            {inGame ? (
              <ActionGrid cols={3}>
                <ActionButton
                  icon={<SpellCheck size={20} />}
                  label={t("crossword.layout.check")}
                  title={t("crossword.layout.checkTitle")}
                  onClick={game.check}
                  disabled={!playing}
                />
                <ActionButton
                  icon={<Lightbulb size={20} />}
                  label={t("crossword.layout.letter")}
                  title={t("crossword.layout.letterTitle")}
                  onClick={game.revealLetter}
                  disabled={!playing}
                />
                <ActionButton
                  icon={<WholeWord size={20} />}
                  label={t("crossword.layout.word")}
                  title={t("crossword.layout.wordTitle")}
                  onClick={game.revealWord}
                  disabled={!playing}
                />
              </ActionGrid>
            ) : null}

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("crossword.layout.settings")}
                onClick={game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("crossword.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("crossword.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={again} disabled={generating}>
              {generating ? t("crossword.menu.generating") : t("crossword.layout.newGame")}
            </PrimaryButton>

            {!inGame && statusText ? (
              <p className="text-sm font-semibold leading-6 text-crossword-ink" role="status">
                {statusText}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="crossword" articleSlug="historia-das-palavras-cruzadas">
            <HowToRow text={t("crossword.help.goal")} />
            <HowToRow text={t("crossword.help.accents")} />
            <HowToRow device="touch" text={t("crossword.help.touch")} />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />
                    A–Z
                  </KeyChip>
                  <KeyChip>←↑→↓</KeyChip>
                  <KeyChip>Enter</KeyChip>
                  <KeyChip>{t("crossword.help.space")}</KeyChip>
                </>
              }
              text={t("crossword.help.keys")}
            />
            <HowToRow text={t("crossword.help.aids")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" && lastResult ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="crossword-victory" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="crossword-victory" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("crossword.victory.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {lastResult.daily ? t("crossword.victory.daily") : t("crossword.victory.description")}
              </p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {difficultyLabel(lastResult.difficulty)} · {t("crossword.victory.time").replace("{value}", formatTime(lastResult.elapsedSeconds))}
                </div>
                <div className="rounded-xl bg-crossword-soft px-4 py-3 font-semibold text-crossword-ink">
                  {lastResult.revealed
                    ? t("crossword.victory.revealed").replace("{count}", String(lastResult.revealed))
                    : `${t("crossword.victory.noHelp")} ${bestTime(lastResult.difficulty)}`}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button type="button" onClick={again} disabled={generating} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {generating ? t("crossword.menu.generating") : t("crossword.layout.newGame")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-3 font-semibold text-ink">
                  {status?.kind === "copied" ? t("crossword.status.copied") : t("crossword.layout.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <EndGameLinks menuLabel={t("crossword.victory.menu")} onMenu={game.goToMenu} onSettings={game.openSettings} />
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
