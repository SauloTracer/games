"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { cellKey, createPuzzle, matchSelection, wordCells } from "@/components/wordsearch/game/engine";
import type {
  CellPosition,
  WordsearchDifficulty,
  WordsearchPuzzle,
  WordsearchRecord,
  WordsearchResult,
  WordsearchScreen,
  WordsearchSettings,
} from "@/components/wordsearch/game/types";
import { WORD_LISTS, WORDSEARCH_THEMES } from "@/components/wordsearch/game/words";
import { WordsearchAudioController } from "@/components/wordsearch/services/audio";
import {
  defaultWordsearchSettings,
  emptyWordsearchRecord,
  loadLastWordsearchResult,
  loadWordsearchRecords,
  loadWordsearchSettings,
  saveLastWordsearchResult,
  saveWordsearchRecords,
  saveWordsearchSettings,
} from "@/components/wordsearch/services/storage";

/** Segundos somados ao tempo a cada dica, para o recorde continuar justo. */
export const HINT_PENALTY_SECONDS = 10;
const HINT_VISIBLE_MS = 2500;

export function useWordsearchGame() {
  const { language } = useLanguage();
  const [settings, setSettings] = useState<WordsearchSettings>(defaultWordsearchSettings);
  const [screen, setScreen] = useState<WordsearchScreen>("menu");
  const [puzzle, setPuzzle] = useState<WordsearchPuzzle | null>(null);
  /** Palavras achadas, na ordem em que foram encontradas (a ordem define a cor). */
  const [found, setFound] = useState<string[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintCell, setHintCell] = useState<CellPosition | null>(null);
  const [records, setRecords] = useState<Partial<Record<WordsearchDifficulty, WordsearchRecord>>>({});
  const [lastResult, setLastResult] = useState<WordsearchResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<WordsearchAudioController | null>(null);
  const hintTimerRef = useRef<number | undefined>(undefined);
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsedSeconds;

  useEffect(() => {
    audioRef.current = new WordsearchAudioController();
    setSettings(loadWordsearchSettings());
    setRecords(loadWordsearchRecords());
    setLastResult(loadLastWordsearchResult());
    return () => window.clearTimeout(hintTimerRef.current);
  }, []);

  useEffect(() => {
    saveWordsearchSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const interval = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  const currentRecord = records[settings.difficulty] ?? emptyWordsearchRecord;

  const startGame = useCallback(async () => {
    await audioRef.current?.unlock();
    const theme =
      settings.theme === "random"
        ? WORDSEARCH_THEMES[Math.floor(Math.random() * WORDSEARCH_THEMES.length)]
        : settings.theme;
    setPuzzle(createPuzzle(WORD_LISTS[theme][language], settings.difficulty, theme));
    setFound([]);
    setElapsedSeconds(0);
    setHints(0);
    setHintCell(null);
    setStatusMessage("");
    setScreen("playing");
  }, [language, settings.difficulty, settings.theme]);

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(
    <K extends keyof WordsearchSettings>(field: K, value: WordsearchSettings[K]) => {
      setSettings((current) => ({ ...current, [field]: value }));
    },
    [],
  );

  const applyVictory = useCallback(
    (finishedPuzzle: WordsearchPuzzle, usedHints: number) => {
      const elapsed = elapsedRef.current;
      const result: WordsearchResult = {
        difficulty: settings.difficulty,
        theme: finishedPuzzle.theme,
        elapsedSeconds: elapsed,
        hints: usedHints,
      };
      setLastResult(result);
      saveLastWordsearchResult(result);
      setRecords((current) => {
        const previous = current[settings.difficulty] ?? emptyWordsearchRecord;
        const next = {
          ...current,
          [settings.difficulty]: {
            bestTimeSeconds:
              previous.bestTimeSeconds === null ? elapsed : Math.min(previous.bestTimeSeconds, elapsed),
            completed: previous.completed + 1,
          },
        };
        saveWordsearchRecords(next);
        return next;
      });
      if (settings.soundEnabled) {
        audioRef.current?.playVictory();
      }
      navigator.vibrate?.(100);
      setScreen("victory");
    },
    [settings.difficulty, settings.soundEnabled],
  );

  /** Confere a seleção; devolve true se ela formou uma palavra nova. */
  const submitSelection = useCallback(
    (cells: CellPosition[]) => {
      if (screen !== "playing" || !puzzle) {
        return false;
      }
      const match = matchSelection(puzzle, cells, new Set(found));
      if (!match) {
        if (cells.length >= 3 && settings.soundEnabled) {
          audioRef.current?.playMiss();
        }
        return false;
      }
      const nextFound = [...found, match.letters];
      setFound(nextFound);
      setHintCell((current) =>
        current && wordCells(match).some((cell) => cellKey(cell) === cellKey(current)) ? null : current,
      );
      if (nextFound.length === puzzle.words.length) {
        window.setTimeout(() => applyVictory(puzzle, hints), 350);
      } else if (settings.soundEnabled) {
        audioRef.current?.playFound();
      }
      return true;
    },
    [applyVictory, found, hints, puzzle, screen, settings.soundEnabled],
  );

  /** Mostra por alguns segundos a primeira letra de uma palavra que falta. */
  const requestHint = useCallback(() => {
    if (screen !== "playing" || !puzzle) {
      return;
    }
    const missing = puzzle.words.filter((word) => !found.includes(word.letters));
    if (!missing.length) {
      return;
    }
    const word = missing[Math.floor(Math.random() * missing.length)];
    setHints((current) => current + 1);
    setElapsedSeconds((current) => current + HINT_PENALTY_SECONDS);
    setHintCell(word.start);
    window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setHintCell(null), HINT_VISIBLE_MS);
  }, [found, puzzle, screen]);

  /** Cor (índice) de cada casa que faz parte de uma palavra achada. */
  const foundCells = useMemo(() => {
    const map = new Map<string, number>();
    if (!puzzle) {
      return map;
    }
    found.forEach((letters, order) => {
      const word = puzzle.words.find((item) => item.letters === letters);
      if (word) {
        for (const cell of wordCells(word)) {
          map.set(cellKey(cell), order);
        }
      }
    });
    return map;
  }, [found, puzzle]);

  const shareResult = useCallback(
    async (text: string, copiedMessage: string) => {
      const url = typeof window !== "undefined" ? window.location.href.split(/[?#]/)[0] : "";
      try {
        if (navigator.share) {
          await navigator.share({ text, url });
          setStatusMessage(text);
        } else {
          await navigator.clipboard.writeText(`${text} ${url}`.trim());
          setStatusMessage(copiedMessage);
        }
      } catch {
        setStatusMessage(copiedMessage);
      }
    },
    [],
  );

  return {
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
  };
}
