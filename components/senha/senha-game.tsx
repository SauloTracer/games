"use client";

import { useEffect, useState } from "react";
import { House, Keyboard, Mouse, Settings, Share2 } from "lucide-react";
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
import { SenhaBoard } from "@/components/senha/components/senha-board";
import { SenhaFeedback } from "@/components/senha/components/senha-feedback";
import { SenhaHud } from "@/components/senha/components/senha-hud";
import { SenhaMenu } from "@/components/senha/components/senha-menu";
import { SenhaPalette } from "@/components/senha/components/senha-palette";
import { SenhaPeg } from "@/components/senha/components/senha-peg";
import { SenhaSettingsPanel } from "@/components/senha/components/senha-settings-panel";
import { SENHA_DIFFICULTIES, SENHA_LEVELS, isCompleteGuess } from "@/components/senha/game/engine";
import type { SenhaDifficulty, SenhaPeg as PegValue } from "@/components/senha/game/types";
import { useSenhaGame } from "@/components/senha/hooks/use-senha-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function SenhaGame() {
  const { t, language } = useLanguage();
  const game = useSenhaGame();
  const {
    settings,
    screen,
    difficulty,
    level,
    secret,
    attempts,
    current,
    cursor,
    elapsedSeconds,
    currentRecord,
    menuRecord,
    remainingCodes,
    lastResult,
    hasSave,
    statusMessage,
  } = game;

  const fill = (key: string, values: Record<string, string | number>) =>
    Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, String(value)), t(key));
  const number = (value: number) => value.toLocaleString(language === "en" ? "en-US" : language === "es" ? "es-ES" : "pt-BR");
  const none = t("senha.records.none");
  const colorName = (color: number) => t(`senha.colors.${color}`);
  const difficultyName = (key: SenhaDifficulty) => t(`senha.difficulty.${key}`);
  const levelHint = (key: SenhaDifficulty) => {
    const target = SENHA_LEVELS[key];
    return fill(target.allowRepeats ? "senha.difficulty.hintRepeats" : "senha.difficulty.hintUnique", {
      length: target.length,
      colors: target.colors,
      attempts: target.maxAttempts,
    });
  };

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "won" || screen === "lost";
  const shownDifficulty = inGame ? difficulty : settings.difficulty;
  const bestAttemptsLabel = (record: typeof currentRecord) =>
    fill("senha.records.bestAttempts", { value: record.bestAttempts === null ? none : record.bestAttempts });
  const winsLabel = (record: typeof currentRecord) =>
    fill("senha.records.wins", { wins: number(record.wins), played: number(record.played) });

  const share = () =>
    void game.shareResult({
      won: t("senha.share.won"),
      lost: t("senha.share.lost"),
      invite: t("senha.share.invite"),
      copied: t("senha.share.copied"),
      difficultyName: difficultyName(lastResult?.difficulty ?? settings.difficulty),
    });

  const startOrRestart = () => void game.startGame();

  const slotLabel = (index: number, value: PegValue) =>
    fill("senha.board.slot", { index, color: value === null ? t("senha.board.empty") : colorName(value) });

  return (
    <GamePage>
      <GameHeader ns="senha" title={t("senha.title")}>
        <GameTag ns="senha">{difficultyName(shownDifficulty)}</GameTag>
        <GameTag ns="senha" muted>
          {settings.soundEnabled ? t("senha.settings.soundOn") : t("senha.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <SenhaMenu
              subtitle={t("senha.menu.subtitle")}
              tagline={t("senha.menu.tagline")}
              playLabel={hasSave ? t("senha.menu.newGame") : t("senha.menu.play")}
              resumeLabel={fill("senha.menu.resume", { difficulty: difficultyName(difficulty) })}
              settingsLabel={t("senha.menu.settings")}
              shareLabel={t("senha.menu.share")}
              difficultyLabel={t("senha.difficulty.label")}
              difficultyOptions={SENHA_DIFFICULTIES.map((key) => ({ key, label: difficultyName(key) }))}
              difficulty={settings.difficulty}
              difficultyHint={levelHint(settings.difficulty)}
              bestAttemptsLabel={bestAttemptsLabel(menuRecord)}
              winsLabel={winsLabel(menuRecord)}
              canResume={hasSave}
              onDifficulty={(key) => game.updateSettingsField("difficulty", key)}
              onPlay={() => void game.startGame()}
              onResume={() => void game.resumeGame()}
              onSettings={game.openSettings}
              onShare={share}
            />
          ) : screen === "settings" ? (
            <SenhaSettingsPanel
              title={t("senha.settings.title")}
              backLabel={t("senha.settings.back")}
              soundLabel={t("senha.settings.sound")}
              numbersLabel={t("senha.settings.numbers")}
              numbersHint={t("senha.settings.numbersHint")}
              settings={settings}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : (
            <div className="flex w-full max-w-[520px] flex-col gap-3" style={{ touchAction: "manipulation" }}>
              <SenhaBoard
                level={level}
                attempts={attempts}
                current={current}
                cursor={cursor}
                secret={secret}
                revealed={screen !== "playing"}
                showNumbers={settings.showNumbers}
                active={screen === "playing"}
                onSelectSlot={game.selectSlot}
                secretLabel={t("senha.board.secret")}
                attemptLabel={(row) => fill("senha.board.attempt", { row })}
                slotLabel={slotLabel}
                feedbackLabel={(exact, partial) => fill("senha.board.feedback", { exact, partial })}
                colorName={colorName}
              />
              {screen === "playing" ? (
                <SenhaPalette
                  colors={level.colors}
                  showNumbers={settings.showNumbers}
                  canSubmit={isCompleteGuess(current)}
                  canErase={current.some((peg) => peg !== null)}
                  paletteLabel={t("senha.board.palette")}
                  eraseLabel={t("senha.board.erase")}
                  submitLabel={t("senha.board.submit")}
                  colorName={colorName}
                  onColor={game.placeColor}
                  onErase={game.erase}
                  onSubmit={game.submitGuess}
                />
              ) : null}
            </div>
          )
        }
        panel={
          <PanelCard>
            <SenhaHud
              timeTitle={t("senha.layout.time")}
              attemptsTitle={t("senha.layout.attempts")}
              time={formatTime(elapsedSeconds)}
              attempts={`${attempts.length}/${level.maxAttempts}`}
            />

            {screen === "playing" && remainingCodes !== null ? (
              <p className="rounded-xl bg-senha-soft px-3 py-2.5 text-sm font-semibold leading-6 text-senha-ink" role="status">
                {fill(remainingCodes === 1 ? "senha.layout.remainingOne" : "senha.layout.remaining", { count: number(remainingCodes) })}
              </p>
            ) : null}

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{fill("senha.records.title", { difficulty: difficultyName(shownDifficulty) })}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestAttemptsLabel(inGame ? currentRecord : menuRecord)}</p>
              <p className="text-sm font-semibold text-ink">
                {fill("senha.records.bestTime", {
                  value:
                    (inGame ? currentRecord : menuRecord).bestTimeSeconds === null
                      ? none
                      : formatTime((inGame ? currentRecord : menuRecord).bestTimeSeconds ?? 0),
                })}
              </p>
              <p className="text-sm font-semibold text-ink">{winsLabel(inGame ? currentRecord : menuRecord)}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("senha.layout.settings")}
                title={t("senha.menu.settings")}
                onClick={game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("senha.layout.share")} title={t("senha.menu.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("senha.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            <PrimaryButton onClick={startOrRestart}>{t("senha.layout.newGame")}</PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-senha-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="senha" articleSlug="historia-do-jogo-da-senha">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("senha.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("senha.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("senha.help.line1")}
            />
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-muted">
                <span className="inline-flex items-center gap-2">
                  <SenhaFeedback feedback={{ exact: 1, partial: 0 }} length={1} label={t("senha.help.exact")} />
                  {t("senha.help.exact")}
                </span>
                <span className="inline-flex items-center gap-2">
                  <SenhaFeedback feedback={{ exact: 0, partial: 1 }} length={1} label={t("senha.help.partial")} />
                  {t("senha.help.partial")}
                </span>
                <span className="inline-flex items-center gap-2">
                  <SenhaFeedback feedback={{ exact: 0, partial: 0 }} length={1} label={t("senha.help.miss")} />
                  {t("senha.help.miss")}
                </span>
              </div>
              <p className="text-[15px] leading-relaxed text-muted">{t("senha.help.line2")}</p>
            </div>
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />
                    1–8
                  </KeyChip>
                  <KeyChip>← →</KeyChip>
                  <KeyChip>Backspace</KeyChip>
                  <KeyChip>Enter</KeyChip>
                </>
              }
              text={t("senha.help.keyboard")}
            />
          </GameFooter>
        }
      />

      {!reviewing && (screen === "won" || screen === "lost") ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="senha-result-title"
              className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card"
            >
              <h2 id="senha-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {screen === "won" ? t("senha.victory.title") : t("senha.defeat.title")}
              </h2>
              <p className="mt-3 text-center text-sm leading-6 text-muted">
                {screen === "won"
                  ? fill(attempts.length === 1 ? "senha.victory.descriptionOne" : "senha.victory.description", {
                      attempts: attempts.length,
                    })
                  : t("senha.defeat.description")}
              </p>
              <div className="mt-5 flex justify-center gap-2" role="img" aria-label={secret.map(colorName).join(", ")}>
                {secret.map((value, index) => (
                  <SenhaPeg key={index} value={value} showNumber={settings.showNumbers} />
                ))}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {fill("senha.hud.time", { value: formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds) })}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {fill("senha.hud.attempts", { value: `${attempts.length}/${level.maxAttempts}` })}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void game.startGame(settings.difficulty)}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("senha.victory.retry")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl border border-line-strong px-4 py-3 font-semibold text-ink">
                  {t("senha.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("senha.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
