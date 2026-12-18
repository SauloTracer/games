"use client";

import { useEffect, useState } from "react";
import { Delete, House, Keyboard, PencilLine, Settings, Share2, Undo2 } from "lucide-react";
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
import { KakuroBoard } from "@/components/kakuro/components/kakuro-board";
import { KakuroCombos } from "@/components/kakuro/components/kakuro-combos";
import { KakuroMenu } from "@/components/kakuro/components/kakuro-menu";
import { KakuroSettingsPanel } from "@/components/kakuro/components/kakuro-settings-panel";
import { difficultySpecs } from "@/components/kakuro/game/generator";
import type { KakuroDifficulty } from "@/components/kakuro/game/types";
import { useKakuroGame } from "@/components/kakuro/hooks/use-kakuro-game";

const DIFFICULTIES: KakuroDifficulty[] = ["easy", "medium", "hard"];
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function KakuroGame() {
  const { t } = useLanguage();
  const game = useKakuroGame();
  const {
    settings,
    screen,
    puzzle,
    values,
    notes,
    selected,
    noteMode,
    elapsedSeconds,
    conflicts,
    canUndo,
    currentRecord,
    lastResult,
    statusMessage,
    generating,
    gameDifficulty,
    hasSave,
  } = game;

  const difficultyLabel = (difficulty: KakuroDifficulty) => t(`kakuro.difficulty.${difficulty}`);
  const sizeLabel = (difficulty: KakuroDifficulty) => {
    const size = difficultySpecs[difficulty].size;
    return `${size}x${size}`;
  };
  const bestTimeLabel = t("kakuro.menu.bestTime").replace(
    "{value}",
    currentRecord.bestTimeSeconds === null ? t("kakuro.records.none") : formatTime(currentRecord.bestTimeSeconds),
  );
  const solvedLabel = t("kakuro.menu.solved").replace("{count}", String(currentRecord.solved));
  const share = () => void game.shareResult(t("kakuro.share.message"), t("kakuro.share.copied"), difficultyLabel);
  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = (screen === "playing" || screen === "victory") && puzzle !== null;

  const keypadButton = (digit: number, mobile: boolean) => (
    <button
      key={digit}
      type="button"
      onClick={() => game.inputDigit(digit)}
      disabled={screen !== "playing" || selected === null}
      className={`flex items-center justify-center rounded-xl bg-chip font-display font-extrabold text-ink transition hover:bg-kakuro-soft active:bg-kakuro-soft disabled:cursor-not-allowed disabled:opacity-40 ${
        mobile ? "h-12 text-xl" : "h-14 text-2xl"
      } ${noteMode ? "text-kakuro-ink" : ""}`}
    >
      {digit}
    </button>
  );

  return (
    <GamePage>
      <GameHeader ns="kakuro" title={t("kakuro.title")}>
        <GameTag ns="kakuro">
          {difficultyLabel(inGame ? gameDifficulty : settings.difficulty)} ·{" "}
          {sizeLabel(inGame ? gameDifficulty : settings.difficulty)}
        </GameTag>
        <GameTag ns="kakuro" muted>
          {settings.soundEnabled ? t("kakuro.settings.soundOn") : t("kakuro.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <KakuroSettingsPanel
              title={t("kakuro.settings.title")}
              backLabel={t("kakuro.settings.back")}
              showErrorsLabel={t("kakuro.settings.showErrors")}
              showErrorsHint={t("kakuro.settings.showErrorsHint")}
              soundLabel={t("kakuro.settings.sound")}
              settings={settings}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : inGame && puzzle ? (
            <div className="w-full max-w-[600px]">
              <KakuroBoard
                puzzle={puzzle}
                values={values}
                notes={notes}
                selected={selected}
                conflicts={conflicts}
                showErrors={settings.showErrors}
                cellLabel={t("kakuro.board.cell")}
                emptyLabel={t("kakuro.board.empty")}
                clueLabel={t("kakuro.board.clue")}
                onSelect={game.selectCell}
              />
            </div>
          ) : (
            <KakuroMenu
              subtitle={t("kakuro.menu.subtitle")}
              tagline={t("kakuro.menu.tagline")}
              playLabel={t("kakuro.menu.play")}
              continueLabel={t("kakuro.menu.continue")}
              settingsLabel={t("kakuro.menu.settings")}
              difficultyTitle={t("kakuro.menu.difficulty")}
              difficulty={settings.difficulty}
              difficultyOptions={DIFFICULTIES.map((value) => ({
                value,
                label: difficultyLabel(value),
                detail: sizeLabel(value),
              }))}
              bestTimeLabel={bestTimeLabel}
              solvedLabel={solvedLabel}
              hasSave={hasSave}
              generating={generating}
              generatingLabel={t("kakuro.menu.generating")}
              onDifficulty={(value) => game.updateSettingsField("difficulty", value)}
              onPlay={() => void game.startGame()}
              onContinue={() => void game.continueGame()}
              onSettings={game.openSettings}
            />
          )
        }
        panel={
          <PanelCard className="max-[899px]:gap-3 max-[899px]:p-4">
            <StatRow>
              <Stat label={t("kakuro.layout.time")} value={formatTime(elapsedSeconds)} />
              <Stat label={t("kakuro.layout.difficulty")} value={difficultyLabel(inGame ? gameDifficulty : settings.difficulty)} align="end" />
            </StatRow>

            {inGame ? (
              <>
                {/* Celular: teclado 5×2 (1–9 + Apagar). */}
                <div className="grid grid-cols-5 gap-2 min-[900px]:hidden">
                  {DIGITS.map((digit) => keypadButton(digit, true))}
                  <button
                    type="button"
                    onClick={game.eraseCell}
                    aria-label={t("kakuro.layout.erase")}
                    disabled={screen !== "playing"}
                    className="flex h-12 items-center justify-center rounded-xl border border-line-strong bg-surface text-ink transition active:bg-chip disabled:opacity-40"
                  >
                    <Delete size={20} aria-hidden="true" />
                  </button>
                </div>

                <ActionGrid cols={3}>
                  <ActionButton
                    icon={<Undo2 size={20} />}
                    label={t("kakuro.layout.undo")}
                    onClick={game.undo}
                    disabled={!canUndo || screen !== "playing"}
                  />
                  <ActionButton
                    icon={<Delete size={20} />}
                    label={t("kakuro.layout.erase")}
                    onClick={game.eraseCell}
                    disabled={screen !== "playing"}
                  />
                  <ActionButton
                    icon={<PencilLine size={20} />}
                    label={t("kakuro.layout.notes")}
                    onClick={game.toggleNoteMode}
                    pressed={noteMode}
                    title={t("kakuro.layout.notesTitle")}
                  />
                </ActionGrid>

                <div className="hidden grid-cols-3 gap-2 min-[900px]:grid">{DIGITS.map((digit) => keypadButton(digit, false))}</div>

                <KakuroCombos
                  puzzle={puzzle!}
                  values={values}
                  selected={selected}
                  title={t("kakuro.combos.title")}
                  runLabel={t("kakuro.combos.run")}
                  hint={t("kakuro.combos.hint")}
                />
              </>
            ) : (
              <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
                <PanelTitle>{t("kakuro.records.title")}</PanelTitle>
                {DIFFICULTIES.map((difficulty) => {
                  const record = game.records[difficulty];
                  return (
                    <p key={difficulty} className="flex justify-between gap-2 text-sm font-semibold text-ink">
                      <span>{difficultyLabel(difficulty)}</span>
                      <span className="tabular-nums text-muted">
                        {record?.bestTimeSeconds != null ? formatTime(record.bestTimeSeconds) : t("kakuro.records.none")}
                        {" · "}
                        {t("kakuro.records.solvedShort").replace("{count}", String(record?.solved ?? 0))}
                      </span>
                    </p>
                  );
                })}
              </div>
            )}

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("kakuro.layout.settings")}
                title={t("kakuro.menu.settings")}
                onClick={game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("kakuro.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("kakuro.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={() => void game.startGame(inGame ? gameDifficulty : settings.difficulty)} disabled={generating}>
              {generating ? t("kakuro.menu.generating") : t("kakuro.layout.newGame")}
            </PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-kakuro-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="kakuro" articleSlug="historia-do-kakuro">
            <HowToRow text={t("kakuro.help.line1")} />
            <HowToRow text={t("kakuro.help.line2")} />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />
                    1–9
                  </KeyChip>
                  <KeyChip>←↑→↓</KeyChip>
                  <KeyChip>N</KeyChip>
                  <KeyChip>Ctrl+Z</KeyChip>
                </>
              }
              text={t("kakuro.help.keys")}
            />
            <HowToRow text={t("kakuro.help.line3")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="kakuro-victory-title" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="kakuro-victory-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("kakuro.victory.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">{t("kakuro.victory.description")}</p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {difficultyLabel(lastResult?.difficulty ?? gameDifficulty)} ·{" "}
                  {t("kakuro.hud.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                </div>
                <div className="rounded-xl bg-kakuro-soft px-4 py-3 font-semibold text-kakuro-ink">
                  {t("kakuro.menu.bestTime").replace(
                    "{value}",
                    formatTime(game.records[gameDifficulty]?.bestTimeSeconds ?? lastResult?.elapsedSeconds ?? elapsedSeconds),
                  )}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void game.startGame(gameDifficulty)}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("kakuro.victory.retry")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-3 font-semibold text-ink">
                  {t("kakuro.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("kakuro.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
