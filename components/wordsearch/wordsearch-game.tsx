"use client";

import { useEffect, useState } from "react";
import { House, Lightbulb, Mouse, Settings, Share2 } from "lucide-react";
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
import { FOUND_COLORS, WordsearchBoard } from "@/components/wordsearch/components/wordsearch-board";
import { WordsearchMenu } from "@/components/wordsearch/components/wordsearch-menu";
import { WordsearchSettingsPanel } from "@/components/wordsearch/components/wordsearch-settings-panel";
import { HINT_PENALTY_SECONDS, useWordsearchGame } from "@/components/wordsearch/hooks/use-wordsearch-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function WordsearchGame() {
  const { t } = useLanguage();
  const {
    settings,
    screen,
    puzzle,
    found,
    foundCells,
    elapsedSeconds,
    hints,
    hintCell,
    currentRecord,
    lastResult,
    statusMessage,
    startGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    submitSelection,
    requestHint,
    shareResult,
  } = useWordsearchGame();

  const difficultyLabel = t(`wordsearch.difficulty.${settings.difficulty}`);
  const bestTimeLabel = t("wordsearch.menu.bestTime").replace(
    "{value}",
    currentRecord.bestTimeSeconds === null ? t("wordsearch.records.none") : formatTime(currentRecord.bestTimeSeconds),
  );
  const completedLabel = t("wordsearch.menu.completed").replace("{value}", String(currentRecord.completed));
  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = (screen === "playing" || screen === "victory") && puzzle !== null;

  const share = () => {
    const result = lastResult;
    const text = result
      ? t("wordsearch.share.message")
          .replace("{difficulty}", t(`wordsearch.difficulty.${result.difficulty}`))
          .replace("{theme}", t(`wordsearch.themes.${result.theme}`))
          .replace("{time}", formatTime(result.elapsedSeconds))
      : t("wordsearch.share.invite");
    void shareResult(text, t("wordsearch.share.copied"));
  };

  return (
    <GamePage>
      <GameHeader ns="wordsearch" title={t("wordsearch.title")}>
        <GameTag ns="wordsearch">{difficultyLabel}</GameTag>
        <GameTag ns="wordsearch" muted>
          {inGame && puzzle ? t(`wordsearch.themes.${puzzle.theme}`) : t(`wordsearch.themes.${settings.theme}`)}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <WordsearchMenu
              subtitle={t("wordsearch.menu.subtitle")}
              tagline={t("wordsearch.menu.tagline")}
              playLabel={t("wordsearch.menu.play")}
              settingsLabel={t("wordsearch.menu.settings")}
              shareLabel={t("wordsearch.menu.share")}
              bestTimeLabel={`${difficultyLabel} · ${bestTimeLabel}`}
              completedLabel={completedLabel}
              onPlay={() => void startGame()}
              onSettings={openSettings}
              onShare={share}
            />
          ) : screen === "settings" || !puzzle ? (
            <WordsearchSettingsPanel settings={settings} onBack={closeSettings} onFieldChange={updateSettingsField} />
          ) : (
            <div className="flex w-full max-w-[640px] flex-col gap-4">
              <div className="rounded-2xl bg-chip p-1.5 sm:p-3">
                <WordsearchBoard
                  puzzle={puzzle}
                  foundCells={foundCells}
                  hintCell={hintCell}
                  disabled={screen !== "playing"}
                  label={t("wordsearch.layout.boardLabel")}
                  onSubmit={submitSelection}
                />
              </div>
              <div className="flex flex-col gap-2">
                <PanelTitle>
                  {t("wordsearch.layout.wordsTitle")
                    .replace("{found}", String(found.length))
                    .replace("{total}", String(puzzle.words.length))}
                </PanelTitle>
                <ul className="flex flex-wrap gap-1.5 sm:gap-2" aria-live="polite">
                  {puzzle.words.map((word) => {
                    const order = found.indexOf(word.letters);
                    const isFound = order !== -1;
                    return (
                      <li
                        key={word.letters}
                        className={`rounded-lg px-2.5 py-1 text-[14px] font-semibold sm:text-[15px] ${
                          isFound ? `${FOUND_COLORS[order % FOUND_COLORS.length]} line-through decoration-2` : "bg-chip text-ink"
                        }`}
                      >
                        {word.label}
                        {isFound ? <span className="sr-only"> ({t("wordsearch.layout.foundWord")})</span> : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )
        }
        panel={
          <PanelCard>
            <StatRow>
              <Stat label={t("wordsearch.layout.time")} value={formatTime(elapsedSeconds)} />
              <Stat
                label={t("wordsearch.layout.found")}
                value={puzzle && inGame ? `${found.length}/${puzzle.words.length}` : "--"}
                align="end"
              />
            </StatRow>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{`${t("wordsearch.records.title")} · ${difficultyLabel}`}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
              <p className="text-sm font-semibold text-ink">{completedLabel}</p>
            </div>

            <ActionGrid cols={4}>
              <ActionButton
                icon={<Lightbulb size={20} />}
                label={t("wordsearch.layout.hint")}
                title={t("wordsearch.layout.hintTitle").replace("{seconds}", String(HINT_PENALTY_SECONDS))}
                onClick={requestHint}
                disabled={screen !== "playing"}
              />
              <ActionButton
                icon={<Settings size={20} />}
                label={t("wordsearch.layout.settings")}
                title={t("wordsearch.menu.settings")}
                onClick={openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton
                icon={<Share2 size={20} />}
                label={t("wordsearch.layout.share")}
                title={t("wordsearch.menu.share")}
                onClick={share}
              />
              <ActionButton
                icon={<House size={20} />}
                label={t("wordsearch.layout.menu")}
                onClick={goToMenu}
                disabled={screen === "menu"}
              />
            </ActionGrid>

            <PrimaryButton onClick={() => void startGame()}>{t("wordsearch.layout.newGame")}</PrimaryButton>

            {hints > 0 && screen === "playing" ? (
              <p className="text-sm text-muted">{t("wordsearch.layout.hintsUsed").replace("{count}", String(hints))}</p>
            ) : null}

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-wordsearch-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="wordsearch" articleSlug="historia-do-caca-palavras">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("wordsearch.layout.keyDrag")}
                  </KeyChip>
                  <KeyChip>{t("wordsearch.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("wordsearch.help.line1")}
            />
            <HowToRow text={t("wordsearch.help.line2")} />
            <HowToRow
              keys={
                <>
                  <KeyChip>← ↑ → ↓</KeyChip>
                  <KeyChip>Enter</KeyChip>
                </>
              }
              text={t("wordsearch.help.line3")}
              device="pointer"
            />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 className="text-center font-display text-2xl font-extrabold text-ink">{t("wordsearch.victory.title")}</h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">{t("wordsearch.victory.description")}</p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("wordsearch.victory.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("wordsearch.victory.hints").replace("{value}", String(lastResult?.hints ?? hints))}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void startGame()}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("wordsearch.victory.retry")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("wordsearch.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("wordsearch.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
