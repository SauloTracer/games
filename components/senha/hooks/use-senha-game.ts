"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  SENHA_LEVELS,
  countRemainingCodes,
  createSecret,
  emptyGuess,
  feedbackEmoji,
  isCompleteGuess,
  isSolved,
  scoreGuess,
} from "@/components/senha/game/engine";
import type {
  SenhaAttempt,
  SenhaDifficulty,
  SenhaPeg,
  SenhaRecord,
  SenhaResult,
  SenhaScreen,
  SenhaSettings,
} from "@/components/senha/game/types";
import { SenhaAudioController } from "@/components/senha/services/audio";
import {
  defaultSenhaSettings,
  emptySenhaRecord,
  loadLastSenhaResult,
  loadSenhaRecords,
  loadSenhaSave,
  loadSenhaSettings,
  saveLastSenhaResult,
  saveSenhaRecords,
  saveSenhaSave,
  saveSenhaSettings,
} from "@/components/senha/services/storage";

/** Próxima casa vazia a partir de `from` (dando a volta); se não houver, fica onde está. */
function nextEmpty(current: SenhaPeg[], from: number) {
  for (let step = 0; step < current.length; step += 1) {
    const index = (from + step) % current.length;
    if (current[index] === null) {
      return index;
    }
  }
  return Math.min(from, current.length - 1);
}

export type SenhaShareTexts = {
  won: string;
  lost: string;
  /** Convite usado quando ainda não há partida terminada. */
  invite: string;
  copied: string;
  difficultyName: string;
};

export function useSenhaGame() {
  const [settings, setSettings] = useState<SenhaSettings>(defaultSenhaSettings);
  const [screen, setScreen] = useState<SenhaScreen>("menu");
  const [difficulty, setDifficulty] = useState<SenhaDifficulty>(defaultSenhaSettings.difficulty);
  const [secret, setSecret] = useState<number[]>([]);
  const [attempts, setAttempts] = useState<SenhaAttempt[]>([]);
  const [current, setCurrent] = useState<SenhaPeg[]>(() => emptyGuess(SENHA_LEVELS[defaultSenhaSettings.difficulty]));
  const [cursor, setCursor] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [records, setRecords] = useState<Partial<Record<SenhaDifficulty, SenhaRecord>>>({});
  const [lastResult, setLastResult] = useState<SenhaResult | null>(null);
  const [hasSave, setHasSave] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [loaded, setLoaded] = useState(false);
  const audioRef = useRef<SenhaAudioController | null>(null);

  const level = SENHA_LEVELS[difficulty];

  useEffect(() => {
    audioRef.current = new SenhaAudioController();
    const loadedSettings = loadSenhaSettings();
    setSettings(loadedSettings);
    setRecords(loadSenhaRecords());
    setLastResult(loadLastSenhaResult());
    const save = loadSenhaSave();
    if (save) {
      setDifficulty(save.difficulty);
      setSecret(save.secret);
      setAttempts(save.attempts);
      setCurrent(save.current);
      setCursor(nextEmpty(save.current, 0));
      setElapsedSeconds(save.elapsedSeconds);
      setHasSave(true);
    } else {
      setDifficulty(loadedSettings.difficulty);
      setCurrent(emptyGuess(SENHA_LEVELS[loadedSettings.difficulty]));
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      saveSenhaSettings(settings);
    }
  }, [loaded, settings]);

  // Guarda a partida em andamento a cada mudança (e a cada segundo do relógio).
  useEffect(() => {
    if (screen === "playing") {
      saveSenhaSave({ difficulty, secret, attempts, current, elapsedSeconds });
    }
  }, [attempts, current, difficulty, elapsedSeconds, screen, secret]);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const interval = window.setInterval(() => setElapsedSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  const currentRecord = records[difficulty] ?? emptySenhaRecord;
  const menuRecord = records[settings.difficulty] ?? emptySenhaRecord;

  const remainingCodes = useMemo(() => {
    if (!secret.length || !attempts.length) {
      return null;
    }
    return countRemainingCodes(level, attempts);
  }, [attempts, level, secret.length]);

  const startGame = useCallback(async (nextDifficulty: SenhaDifficulty = settings.difficulty) => {
    await audioRef.current?.unlock();
    const nextLevel = SENHA_LEVELS[nextDifficulty];
    setDifficulty(nextDifficulty);
    setSecret(createSecret(nextLevel));
    setAttempts([]);
    setCurrent(emptyGuess(nextLevel));
    setCursor(0);
    setElapsedSeconds(0);
    setStatusMessage("");
    setHasSave(true);
    setScreen("playing");
  }, [settings.difficulty]);

  const resumeGame = useCallback(async () => {
    await audioRef.current?.unlock();
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof SenhaSettings>(field: K, value: SenhaSettings[K]) => {
    setSettings((previous) => ({ ...previous, [field]: value }));
  }, []);

  const placeColor = useCallback((color: number) => {
    if (screen !== "playing" || color < 0 || color >= level.colors) {
      return;
    }
    const next = [...current];
    next[cursor] = color;
    setCurrent(next);
    setCursor(nextEmpty(next, cursor + 1));
    if (settings.soundEnabled) {
      audioRef.current?.playPeg(color);
    }
  }, [current, cursor, level.colors, screen, settings.soundEnabled]);

  /** Tocar numa casa a seleciona; tocar de novo numa casa já selecionada e preenchida a esvazia. */
  const selectSlot = useCallback((index: number) => {
    if (screen !== "playing") {
      return;
    }
    if (index === cursor && current[index] !== null) {
      const next = [...current];
      next[index] = null;
      setCurrent(next);
      return;
    }
    setCursor(index);
  }, [current, cursor, screen]);

  const moveCursor = useCallback((delta: number) => {
    setCursor((value) => (value + delta + level.length) % level.length);
  }, [level.length]);

  const erase = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    const next = [...current];
    if (next[cursor] !== null) {
      next[cursor] = null;
      setCurrent(next);
      return;
    }
    // Casa já vazia: apaga a última preenchida antes dela, como um backspace.
    for (let index = cursor - 1; index >= 0; index -= 1) {
      if (next[index] !== null) {
        next[index] = null;
        setCurrent(next);
        setCursor(index);
        return;
      }
    }
  }, [current, cursor, screen]);

  const clearGuess = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    setCurrent(emptyGuess(level));
    setCursor(0);
  }, [level, screen]);

  const finishGame = useCallback((won: boolean, nextAttempts: SenhaAttempt[]) => {
    const result: SenhaResult = {
      difficulty,
      won,
      attempts: nextAttempts.length,
      elapsedSeconds,
      feedbacks: nextAttempts.map((attempt) => attempt.feedback),
    };
    setLastResult(result);
    saveLastSenhaResult(result);
    setRecords((previous) => {
      const before = previous[difficulty] ?? emptySenhaRecord;
      const record: SenhaRecord = {
        played: before.played + 1,
        wins: before.wins + (won ? 1 : 0),
        bestAttempts: won
          ? before.bestAttempts === null
            ? result.attempts
            : Math.min(before.bestAttempts, result.attempts)
          : before.bestAttempts,
        bestTimeSeconds: won
          ? before.bestTimeSeconds === null
            ? elapsedSeconds
            : Math.min(before.bestTimeSeconds, elapsedSeconds)
          : before.bestTimeSeconds,
      };
      const next = { ...previous, [difficulty]: record };
      saveSenhaRecords(next);
      return next;
    });
    saveSenhaSave(null);
    setHasSave(false);
    if (settings.soundEnabled) {
      if (won) {
        audioRef.current?.playVictory();
      } else {
        audioRef.current?.playDefeat();
      }
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(won ? 100 : [60, 60, 60]);
    }
    setScreen(won ? "won" : "lost");
  }, [difficulty, elapsedSeconds, settings.soundEnabled]);

  const submitGuess = useCallback(() => {
    if (screen !== "playing" || !isCompleteGuess(current)) {
      return false;
    }
    const guess = [...current];
    const feedback = scoreGuess(secret, guess);
    const nextAttempts = [...attempts, { guess, feedback }];
    setAttempts(nextAttempts);
    setCurrent(emptyGuess(level));
    setCursor(0);

    if (isSolved(feedback, level)) {
      finishGame(true, nextAttempts);
    } else if (nextAttempts.length >= level.maxAttempts) {
      finishGame(false, nextAttempts);
    } else if (settings.soundEnabled) {
      audioRef.current?.playFeedback(feedback.exact, feedback.partial);
    }
    return true;
  }, [attempts, current, finishGame, level, screen, secret, settings.soundEnabled]);

  // Teclado: 1..N coloca a cor, setas mudam a casa, Backspace apaga, Enter confere.
  const keyHandlerRef = useRef<(event: KeyboardEvent) => void>(() => {});
  keyHandlerRef.current = (event: KeyboardEvent) => {
    if (screen !== "playing" || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA")) {
      return;
    }
    if (/^[1-9]$/.test(event.key)) {
      placeColor(Number(event.key) - 1);
      event.preventDefault();
    } else if (event.key === "Backspace" || event.key === "Delete") {
      erase();
      event.preventDefault();
    } else if (event.key === "Enter") {
      // Deixa o Enter acionar botões focados normalmente; fora deles, confere a tentativa.
      if (target?.tagName !== "BUTTON") {
        submitGuess();
        event.preventDefault();
      }
    } else if (event.key === "ArrowLeft") {
      moveCursor(-1);
      event.preventDefault();
    } else if (event.key === "ArrowRight") {
      moveCursor(1);
      event.preventDefault();
    }
  };

  useEffect(() => {
    const handler = (event: KeyboardEvent) => keyHandlerRef.current(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const shareResult = useCallback(async (texts: SenhaShareTexts) => {
    const result = lastResult;
    let text: string;
    if (result) {
      const resultLevel = SENHA_LEVELS[result.difficulty];
      const template = result.won ? texts.won : texts.lost;
      const grid = result.feedbacks.map((feedback) => feedbackEmoji(feedback, resultLevel.length)).join("\n");
      text = `${template
        .replace("{difficulty}", texts.difficultyName)
        .replace("{attempts}", String(result.attempts))
        .replace("{max}", String(resultLevel.maxAttempts))}\n${grid}`;
    } else {
      text = texts.invite;
    }
    const url = typeof window !== "undefined" ? window.location.href.split(/[?#]/)[0] : "";

    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`.trim());
        setStatusMessage(texts.copied);
      }
    } catch {
      setStatusMessage(texts.copied);
    }
  }, [lastResult]);

  return {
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
    startGame,
    resumeGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    placeColor,
    selectSlot,
    erase,
    clearGuess,
    submitGuess,
    shareResult,
  };
}
