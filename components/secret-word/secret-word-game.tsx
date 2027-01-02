"use client";

import { useEffect, useRef, useState } from "react";
import { House, Keyboard, Settings, Share2 } from "lucide-react";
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
import { LetterTile } from "@/components/secret-word/components/letter-tile";
import { SecretWordMenu } from "@/components/secret-word/components/secret-word-menu";
import { SecretWordSettingsPanel } from "@/components/secret-word/components/secret-word-settings-panel";
import { WordBoard } from "@/components/secret-word/components/word-board";
import { WordKeyboard } from "@/components/secret-word/components/word-keyboard";
import { MAX_ATTEMPTS, emojiRows, letterMarks, plainWord, roundStatus } from "@/components/secret-word/game/engine";
import type { LetterMark } from "@/components/secret-word/game/types";
import { useSecretWord } from "@/components/secret-word/hooks/use-secret-word";

/** Tempo para ver a última linha antes de o resultado cobrir o tabuleiro. */
const RESULT_DELAY_MS = 1100;

export function SecretWordGame() {
  const { t, language } = useLanguage();
  const game = useSecretWord(language);
  const { screen, round, status, settings } = game;
  const text = (key: string, values: Record<string, string | number> = {}) =>
    Object.entries(values).reduce((result, [name, value]) => result.replace(`{${name}}`, String(value)), t(`secretWord.${key}`));

  const finished = screen === "game" && round !== null && status !== "playing";
  const [resultOpen, setResultOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setCopied(false);
    if (!finished) {
      setResultOpen(false);
      return;
    }
    const timer = window.setTimeout(() => setResultOpen(true), RESULT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [finished]);

  // No celular, a partida começa com o tabuleiro e o teclado inteiros na tela.
  const boardRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (screen === "game" && window.matchMedia("(max-width: 899px)").matches) {
      boardRef.current?.scrollIntoView({ block: "start" });
    }
  }, [screen]);

  const length = screen === "game" && round ? round.length : settings.length;
  const record = game.recordFor(length);
  const markName = (mark: LetterMark) => text(`marks.${mark}`);
  const dailyDone = game.daily !== null && roundStatus(game.daily) !== "playing";

  const share = async () => {
    if (!round) return;
    const score = `${status === "won" ? round.guesses.length : "X"}/${MAX_ATTEMPTS}`;
    const date = round.date?.split("-");
    const shownDate = date ? (language === "en" ? `${date[1]}/${date[2]}` : `${date[2]}/${date[1]}`) : "";
    const headline = round.mode === "daily" ? text("share.daily", { date: shownDate, score }) : text("share.free", { length: round.length, score });
    const body = `${headline}${round.hintIndex === null ? "" : ` ${text("share.hint")}`}\n${emojiRows(round.answer, round.guesses)}`;
    const url = `${window.location.origin}${window.location.pathname}${round.mode === "daily" ? "?desafio=1" : ""}`;
    try {
      if (navigator.share) await navigator.share({ text: body, url });
      else {
        await navigator.clipboard.writeText(`${body}\n${url}`);
        setCopied(true);
      }
    } catch {
      // A pessoa fechou o compartilhamento ou o navegador não deixou copiar.
    }
  };

  const noticeText = game.notice
    ? text(`notice.${game.notice.kind}`)
    : round && round.hintIndex !== null && status === "playing"
      ? text("notice.hint", { position: round.hintIndex + 1, letter: plainWord(round.answer)[round.hintIndex].toUpperCase() })
      : "";

  return (
    <GamePage>
      <GameHeader ns="secretWord" title={text("title")}>
        <GameTag ns="secretWord">{screen === "game" && round?.mode === "daily" ? text("dailyTag") : text("letters", { length })}</GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <SecretWordSettingsPanel
              title={text("settings.title")}
              backLabel={text("settings.back")}
              options={[
                { field: "soundEnabled", label: text("settings.sound") },
                { field: "alphabetical", label: text("settings.alphabetical") },
                { field: "anyLetters", label: text("settings.anyLetters"), hint: text("settings.anyLettersHint") },
              ]}
              settings={settings}
              onBack={() => game.setScreen("menu")}
              onChange={game.updateSetting}
            />
          ) : screen === "game" && round ? (
            <div
              ref={boardRef}
              className="flex w-full scroll-mt-[74px] flex-col items-center gap-2 [--tile:clamp(30px,min(calc((100dvh-434px)/7),calc((100vw-92px)/6)),54px)]"
              style={{ touchAction: "manipulation" }}
            >
              <WordBoard
                round={round}
                typed={game.typed}
                playing={status === "playing"}
                shakeId={game.notice?.id ?? 0}
                label={text("board")}
                tileLabel={(letter, mark) => `${letter.toUpperCase()}: ${markName(mark)}`}
              />
              <p role="status" className="flex min-h-6 items-center text-center text-sm font-semibold leading-5 text-secretWord-ink">
                {noticeText}
              </p>
              {status === "playing" ? (
                <WordKeyboard
                  language={language}
                  alphabetical={settings.alphabetical}
                  marks={letterMarks(round.answer, round.guesses)}
                  hintUsed={round.hintIndex !== null}
                  labels={{ keyboard: text("keyboard"), erase: text("erase"), submit: text("submit"), hint: text("hint") }}
                  letterLabel={(letter, mark) => (mark ? `${letter.toUpperCase()}: ${markName(mark)}` : letter.toUpperCase())}
                  onLetter={game.typeLetter}
                  onErase={game.erase}
                  onSubmit={() => void game.submit()}
                  onHint={game.hint}
                />
              ) : (
                <p className="text-center text-lg text-muted">
                  {text("answerWas")} <strong className="font-display uppercase text-ink">{round.answer}</strong>
                </p>
              )}
            </div>
          ) : (
            <SecretWordMenu
              labels={{
                subtitle: text("menu.subtitle"),
                length: text("menu.length"),
                play: text(game.savedFree ? "newGame" : "menu.play"),
                resume: text("menu.resume", { length: game.savedFree?.length ?? "" }),
                daily: text(dailyDone ? "menu.dailyDone" : game.daily ? "menu.dailyResume" : "menu.daily"),
                settings: text("settings.title"),
              }}
              length={settings.length}
              stats={[text("records.wins", { wins: record.wins, played: record.played }), text("records.streak", { value: record.streak })]}
              canResume={game.savedFree !== null}
              onLength={(value) => game.updateSetting("length", value)}
              onPlay={game.startFree}
              onResume={game.resumeFree}
              onDaily={game.startDaily}
              onSettings={() => game.setScreen("settings")}
            />
          )
        }
        panel={
          <PanelCard>
            {screen === "game" && round ? (
              <StatRow>
                <Stat label={text("attempts")} value={`${round.guesses.length}/${MAX_ATTEMPTS}`} />
                <Stat label={text("streak")} value={record.streak} align="end" />
              </StatRow>
            ) : null}
            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3 text-sm font-semibold text-ink">
              <PanelTitle>{text("records.title", { length })}</PanelTitle>
              <p>{text("records.wins", { wins: record.wins, played: record.played })}</p>
              <p>{text("records.bestStreak", { value: record.bestStreak })}</p>
              <p>{text("records.bestAttempts", { value: record.bestAttempts ?? "--" })}</p>
            </div>
            <ActionGrid cols={3}>
              <ActionButton icon={<Settings size={20} />} label={text("settings.title")} onClick={() => game.setScreen("settings")} pressed={screen === "settings"} />
              <ActionButton icon={<Share2 size={20} />} label={text("layout.share")} onClick={() => void share()} disabled={!finished} />
              <ActionButton icon={<House size={20} />} label={text("layout.menu")} onClick={() => game.setScreen("menu")} disabled={screen === "menu"} />
            </ActionGrid>
            <PrimaryButton onClick={game.startFree}>{text("newGame")}</PrimaryButton>
          </PanelCard>
        }
        below={
          <GameFooter ns="secretWord" articleSlug="historia-dos-jogos-de-adivinhar-palavras">
            <HowToRow text={text("help.goal", { attempts: MAX_ATTEMPTS })} />
            <ul className="flex flex-col gap-2 text-[15px] text-muted">
              {(["right", "moved", "absent"] as const).map((mark, index) => (
                <li key={mark} className="flex items-center gap-3">
                  <LetterTile letter={"ABC"[index]} mark={mark} className="h-9 w-9 shrink-0 text-lg" />
                  {text(`help.${mark}`)}
                </li>
              ))}
            </ul>
            <HowToRow text={text("help.accents")} />
            <HowToRow text={text("help.hint")} />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />
                    A–Z
                  </KeyChip>
                  <KeyChip>Backspace</KeyChip>
                  <KeyChip>Enter</KeyChip>
                </>
              }
              text={text("help.keyboard")}
            />
          </GameFooter>
        }
      />

      {resultOpen && finished ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="secret-word-result" className="w-full max-w-md rounded-[20px] bg-surface p-6 text-center shadow-card">
              <h2 id="secret-word-result" className="font-display text-2xl font-extrabold text-ink">
                {text(status === "won" ? "result.won" : "result.lost")}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                {status === "won"
                  ? text(round.guesses.length === 1 ? "result.wonFirst" : "result.wonText", { attempts: round.guesses.length })
                  : text("answerWas")}
              </p>
              <p className="mt-3 font-display text-4xl font-extrabold uppercase tracking-[0.08em] text-secretWord">{round.answer}</p>
              {round.mode === "daily" ? <p className="mt-2 text-sm font-semibold text-muted">{text("result.daily")}</p> : null}
              <div className="mt-5 grid grid-cols-2 gap-2 text-sm font-semibold text-ink">
                <div className="rounded-xl bg-chip px-3 py-3">{text("records.streak", { value: record.streak })}</div>
                <div className="rounded-xl bg-chip px-3 py-3">{text("records.wins", { wins: record.wins, played: record.played })}</div>
              </div>
              <div className="mt-5 grid gap-2">
                <button type="button" onClick={game.startFree} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {text("result.again")}
                </button>
                <button type="button" onClick={() => void share()} className="min-h-12 rounded-xl border border-line-strong px-4 py-3 font-semibold text-ink">
                  {text(copied ? "share.copied" : "share.action")}
                </button>
                <button type="button" onClick={() => setResultOpen(false)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <EndGameLinks menuLabel={text("result.menu")} onMenu={() => game.setScreen("menu")} onSettings={() => game.setScreen("settings")} />
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
