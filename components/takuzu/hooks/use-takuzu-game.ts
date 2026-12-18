"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { findConflicts, findHintCell, generatePuzzle, isSolvedGrid } from "@/components/takuzu/game/engine";
import type {
  CellValue,
  TakuzuPuzzle,
  TakuzuRecord,
  TakuzuResult,
  TakuzuScreen,
  TakuzuSettings,
} from "@/components/takuzu/game/types";
import { TakuzuAudioController } from "@/components/takuzu/services/audio";
import {
  defaultTakuzuSettings,
  loadLastTakuzuResult,
  loadTakuzuRecords,
  loadTakuzuSave,
  loadTakuzuSettings,
  saveLastTakuzuResult,
  saveTakuzuRecords,
  saveTakuzuSave,
  saveTakuzuSettings,
  takuzuRecordKey,
} from "@/components/takuzu/services/storage";

type Move = { index: number; previous: CellValue };

/** Ciclo de uma casa: vazia → 0 → 1 → vazia (ou ao contrário, com o botão direito). */
function nextValue(value: CellValue, reverse: boolean): CellValue {
  if (reverse) {
    return value === -1 ? 1 : value === 1 ? 0 : -1;
  }
  return value === -1 ? 0 : value === 0 ? 1 : -1;
}

export function useTakuzuGame() {
  const [settings, setSettings] = useState<TakuzuSettings>(defaultTakuzuSettings);
  const [screen, setScreen] = useState<TakuzuScreen>("menu");
  const [puzzle, setPuzzle] = useState<TakuzuPuzzle | null>(null);
  const [cells, setCells] = useState<CellValue[]>([]);
  const [history, setHistory] = useState<Move[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintCell, setHintCell] = useState<number | null>(null);
  const [generating, setGenerating] = useState(false);
  const [hasSave, setHasSave] = useState(false);
  const [records, setRecords] = useState<Record<string, TakuzuRecord>>({});
  const [lastResult, setLastResult] = useState<TakuzuResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<TakuzuAudioController | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    audioRef.current = new TakuzuAudioController();
    setSettings(loadTakuzuSettings());
    setRecords(loadTakuzuRecords());
    setLastResult(loadLastTakuzuResult());
    setHasSave(loadTakuzuSave() !== null);
    loadedRef.current = true;
  }, []);

  useEffect(() => {
    if (loadedRef.current) {
      saveTakuzuSettings(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setElapsedSeconds((current) => current + 1);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  // Guarda a partida em andamento para continuar depois.
  useEffect(() => {
    if (screen === "playing" && puzzle) {
      saveTakuzuSave({ puzzle, cells, elapsedSeconds });
      setHasSave(true);
    }
  }, [cells, elapsedSeconds, puzzle, screen]);

  // Na partida vale o puzzle em jogo; no menu e nos ajustes, o que está configurado.
  const inGame = (screen === "playing" || screen === "victory") && puzzle !== null;
  const size = inGame ? puzzle.size : settings.boardSize;
  const difficulty = inGame ? puzzle.difficulty : settings.difficulty;
  const recordKey = takuzuRecordKey(size, difficulty);
  const currentRecord = records[recordKey] ?? { bestTimeSeconds: null, solved: 0 };

  const conflicts = useMemo(
    () => (puzzle && settings.showErrors ? findConflicts(cells, puzzle.size) : new Set<number>()),
    [cells, puzzle, settings.showErrors],
  );

  const filledCount = useMemo(() => cells.filter((value) => value !== -1).length, [cells]);

  const startGame = useCallback(async () => {
    await audioRef.current?.unlock();
    setGenerating(true);
    setStatusMessage("");
    // Deixa a tela mostrar "gerando" antes do cálculo (o 12x12 difícil leva alguns décimos de segundo).
    window.setTimeout(() => {
      const next = generatePuzzle(settings.boardSize, settings.difficulty);
      setPuzzle(next);
      setCells([...next.givens]);
      setHistory([]);
      setElapsedSeconds(0);
      setHintsUsed(0);
      setHintCell(null);
      setGenerating(false);
      setScreen("playing");
    }, 30);
  }, [settings.boardSize, settings.difficulty]);

  const continueGame = useCallback(async () => {
    const save = loadTakuzuSave();
    if (!save) {
      setHasSave(false);
      return;
    }
    await audioRef.current?.unlock();
    setPuzzle(save.puzzle);
    setCells(save.cells);
    setHistory([]);
    setElapsedSeconds(save.elapsedSeconds);
    setHintsUsed(0);
    setHintCell(null);
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof TakuzuSettings>(field: K, value: TakuzuSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const applyVictory = useCallback(
    (finalPuzzle: TakuzuPuzzle, seconds: number) => {
      const result: TakuzuResult = {
        boardSize: finalPuzzle.size,
        difficulty: finalPuzzle.difficulty,
        elapsedSeconds: seconds,
      };
      setLastResult(result);
      saveLastTakuzuResult(result);
      saveTakuzuSave(null);
      setHasSave(false);
      setRecords((current) => {
        const key = takuzuRecordKey(finalPuzzle.size, finalPuzzle.difficulty);
        const previous = current[key] ?? { bestTimeSeconds: null, solved: 0 };
        const nextRecords = {
          ...current,
          [key]: {
            bestTimeSeconds: previous.bestTimeSeconds === null ? seconds : Math.min(previous.bestTimeSeconds, seconds),
            solved: previous.solved + 1,
          },
        };
        saveTakuzuRecords(nextRecords);
        return nextRecords;
      });
      if (settings.soundEnabled) {
        audioRef.current?.playVictory();
      }
      navigator.vibrate?.(100);
      setScreen("victory");
    },
    [settings.soundEnabled],
  );

  const setCell = useCallback(
    (index: number, value: CellValue, record = true) => {
      if (screen !== "playing" || !puzzle || puzzle.givens[index] !== -1 || cells[index] === value) {
        return;
      }
      const next = [...cells];
      next[index] = value;
      setCells(next);
      if (record) {
        setHistory((current) => [...current, { index, previous: cells[index] }]);
      }
      setHintCell(null);
      if (settings.soundEnabled) {
        audioRef.current?.playMark(value);
      }
      if (isSolvedGrid(next, puzzle.size)) {
        applyVictory(puzzle, elapsedSeconds);
      }
    },
    [applyVictory, cells, elapsedSeconds, puzzle, screen, settings.soundEnabled],
  );

  const cycleCell = useCallback(
    (index: number, reverse = false) => {
      if (cells[index] === undefined) return;
      setCell(index, nextValue(cells[index], reverse));
    },
    [cells, setCell],
  );

  const undo = useCallback(() => {
    if (screen !== "playing" || !history.length) {
      return;
    }
    const last = history[history.length - 1];
    setHistory((current) => current.slice(0, -1));
    setCells((current) => {
      const next = [...current];
      next[last.index] = last.previous;
      return next;
    });
    setHintCell(null);
  }, [history, screen]);

  const clearBoard = useCallback(() => {
    if (screen !== "playing" || !puzzle) {
      return;
    }
    setCells([...puzzle.givens]);
    setHistory([]);
    setHintCell(null);
  }, [puzzle, screen]);

  /**
   * Dica: se houver uma casa errada, ela é apagada e destacada; senão, uma casa que dá para
   * deduzir agora é preenchida e destacada.
   */
  const hint = useCallback(
    (wrongMessage: string, hintMessage: string) => {
      if (screen !== "playing" || !puzzle) {
        return;
      }
      const wrong = cells.findIndex((value, index) => value !== -1 && value !== puzzle.solution[index]);
      setHintsUsed((count) => count + 1);
      if (settings.soundEnabled) {
        audioRef.current?.playHint();
      }
      if (wrong !== -1) {
        setCell(wrong, -1);
        setHintCell(wrong);
        setStatusMessage(wrongMessage);
        return;
      }
      const index = findHintCell(cells, puzzle.solution, puzzle.size);
      if (index === null) {
        return;
      }
      setCell(index, puzzle.solution[index]);
      setHintCell(index);
      setStatusMessage(hintMessage);
    },
    [cells, puzzle, screen, setCell, settings.soundEnabled],
  );

  const shareResult = useCallback(
    async (template: string, copiedMessage: string, difficultyLabel: (difficulty: string) => string) => {
      const base = lastResult ?? { boardSize: size, difficulty, elapsedSeconds };
      const text = template
        .replace("{size}", `${base.boardSize}x${base.boardSize}`)
        .replace("{difficulty}", difficultyLabel(base.difficulty))
        .replace("{time}", `${base.elapsedSeconds}s`);
      const url = typeof window !== "undefined" ? window.location.href.split("?")[0] : "";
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
    [difficulty, elapsedSeconds, lastResult, size],
  );

  return {
    settings,
    screen,
    puzzle,
    cells,
    size,
    difficulty,
    conflicts,
    filledCount,
    elapsedSeconds,
    hintsUsed,
    hintCell,
    generating,
    hasSave,
    canUndo: history.length > 0,
    currentRecord,
    lastResult,
    statusMessage,
    startGame,
    continueGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    setCell,
    cycleCell,
    undo,
    clearBoard,
    hint,
    shareResult,
  };
}
