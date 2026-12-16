"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { findConflicts, isSolved, runStatus } from "@/components/kakuro/game/engine";
import { generatePuzzle } from "@/components/kakuro/game/generator";
import type {
  KakuroDifficulty,
  KakuroPuzzle,
  KakuroRecord,
  KakuroResult,
  KakuroScreen,
  KakuroSettings,
} from "@/components/kakuro/game/types";
import { KakuroAudioController } from "@/components/kakuro/services/audio";
import {
  defaultKakuroSettings,
  emptyKakuroRecord,
  loadKakuroRecords,
  loadKakuroSave,
  loadKakuroSettings,
  loadLastKakuroResult,
  saveKakuroRecords,
  saveKakuroSave,
  saveKakuroSettings,
  saveLastKakuroResult,
} from "@/components/kakuro/services/storage";

/** Uma jogada, para o desfazer: a casa e como ela estava antes. */
type HistoryEntry = { index: number; value: number; notes: number };

const MAX_HISTORY = 200;

function firstEntry(puzzle: KakuroPuzzle) {
  return puzzle.cells.findIndex((cell) => cell.kind === "entry");
}

export function useKakuroGame() {
  const [settings, setSettings] = useState<KakuroSettings>(defaultKakuroSettings);
  const [screen, setScreen] = useState<KakuroScreen>("menu");
  const [puzzle, setPuzzle] = useState<KakuroPuzzle | null>(null);
  const [values, setValues] = useState<number[]>([]);
  const [notes, setNotes] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [noteMode, setNoteMode] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [records, setRecords] = useState<Partial<Record<KakuroDifficulty, KakuroRecord>>>({});
  const [lastResult, setLastResult] = useState<KakuroResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  /** Dificuldade da partida atual (pode diferir da configurada até começar outra). */
  const [gameDifficulty, setGameDifficulty] = useState<KakuroDifficulty>(defaultKakuroSettings.difficulty);
  const [hasSave, setHasSave] = useState(false);
  const audioRef = useRef<KakuroAudioController | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    audioRef.current = new KakuroAudioController();
    const loadedSettings = loadKakuroSettings();
    setSettings(loadedSettings);
    setGameDifficulty(loadedSettings.difficulty);
    setRecords(loadKakuroRecords());
    setLastResult(loadLastKakuroResult());
    setHasSave(loadKakuroSave() !== null);
    loadedRef.current = true;
  }, []);

  useEffect(() => {
    if (loadedRef.current) {
      saveKakuroSettings(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const interval = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  // Guarda a partida em andamento para poder continuar depois.
  useEffect(() => {
    if (screen !== "playing" || !puzzle) {
      return;
    }
    saveKakuroSave({ difficulty: gameDifficulty, puzzle, values, notes, elapsedSeconds });
  }, [elapsedSeconds, gameDifficulty, notes, puzzle, screen, values]);

  const beginPuzzle = useCallback((next: KakuroPuzzle, difficulty: KakuroDifficulty) => {
    setPuzzle(next);
    setValues(new Array<number>(next.cells.length).fill(0));
    setNotes(new Array<number>(next.cells.length).fill(0));
    setSelected(firstEntry(next));
    setHistory([]);
    setElapsedSeconds(0);
    setGameDifficulty(difficulty);
    setStatusMessage("");
    setNoteMode(false);
    setScreen("playing");
  }, []);

  const startGame = useCallback(
    async (difficulty: KakuroDifficulty = settings.difficulty) => {
      await audioRef.current?.unlock();
      setGenerating(true);
      // Deixa o navegador pintar o aviso de "gerando" antes do cálculo (o difícil leva um instante).
      window.setTimeout(() => {
        const next = generatePuzzle(difficulty);
        setGenerating(false);
        beginPuzzle(next, difficulty);
      }, 30);
    },
    [beginPuzzle, settings.difficulty],
  );

  const continueGame = useCallback(async () => {
    const save = loadKakuroSave();
    if (!save) {
      setHasSave(false);
      await startGame();
      return;
    }
    await audioRef.current?.unlock();
    setPuzzle(save.puzzle);
    setValues(save.values);
    setNotes(Array.isArray(save.notes) && save.notes.length === save.values.length ? save.notes : save.values.map(() => 0));
    setSelected(firstEntry(save.puzzle));
    setHistory([]);
    setElapsedSeconds(save.elapsedSeconds ?? 0);
    setGameDifficulty(save.difficulty);
    setStatusMessage("");
    setScreen("playing");
  }, [startGame]);

  const goToMenu = useCallback(() => {
    setHasSave(loadKakuroSave() !== null);
    setScreen("menu");
  }, []);

  const openSettings = useCallback(() => {
    setScreen("settings");
  }, []);

  const closeSettings = useCallback(() => {
    setScreen("menu");
  }, []);

  const updateSettingsField = useCallback(<K extends keyof KakuroSettings>(field: K, value: KakuroSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const applyVictory = useCallback(
    (seconds: number) => {
      const result: KakuroResult = { difficulty: gameDifficulty, elapsedSeconds: seconds };
      setLastResult(result);
      saveLastKakuroResult(result);
      saveKakuroSave(null);
      setHasSave(false);
      setRecords((current) => {
        const previous = current[gameDifficulty] ?? emptyKakuroRecord;
        const nextRecord: KakuroRecord = {
          bestTimeSeconds: previous.bestTimeSeconds === null ? seconds : Math.min(previous.bestTimeSeconds, seconds),
          solved: previous.solved + 1,
        };
        const next = { ...current, [gameDifficulty]: nextRecord };
        saveKakuroRecords(next);
        return next;
      });
      if (settings.soundEnabled) {
        audioRef.current?.playVictory();
      }
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(100);
      }
      setSelected(null);
      setScreen("victory");
    },
    [gameDifficulty, settings.soundEnabled],
  );

  /** Troca o conteúdo de uma casa, registrando no histórico. */
  const writeCell = useCallback(
    (index: number, nextValue: number, nextNotes: number) => {
      if (!puzzle || screen !== "playing" || puzzle.cells[index]?.kind !== "entry") {
        return;
      }
      if (values[index] === nextValue && notes[index] === nextNotes) {
        return;
      }
      setHistory((current) => [...current.slice(-MAX_HISTORY + 1), { index, value: values[index], notes: notes[index] }]);
      const nextValues = [...values];
      nextValues[index] = nextValue;
      const nextNotesArray = [...notes];
      nextNotesArray[index] = nextNotes;
      setValues(nextValues);
      setNotes(nextNotesArray);

      if (nextValue && nextValue !== values[index]) {
        if (isSolved(puzzle, nextValues)) {
          applyVictory(elapsedSeconds);
          return;
        }
        if (settings.soundEnabled) {
          const runs = [puzzle.acrossRunOf[index], puzzle.downRunOf[index]];
          const closedRun = runs.some((run) => runStatus(puzzle.runs[run], nextValues) === "correct");
          if (closedRun) {
            audioRef.current?.playRun();
          } else {
            audioRef.current?.playPlace();
          }
        }
      }
    },
    [applyVictory, elapsedSeconds, notes, puzzle, screen, settings.soundEnabled, values],
  );

  const inputDigit = useCallback(
    (digit: number) => {
      if (selected === null) {
        return;
      }
      if (noteMode) {
        if (values[selected]) {
          return;
        }
        writeCell(selected, 0, notes[selected] ^ (1 << digit));
        return;
      }
      // Tocar de novo no mesmo número apaga a casa.
      writeCell(selected, values[selected] === digit ? 0 : digit, notes[selected]);
    },
    [noteMode, notes, selected, values, writeCell],
  );

  const eraseCell = useCallback(() => {
    if (selected === null) {
      return;
    }
    writeCell(selected, 0, values[selected] ? notes[selected] : 0);
  }, [notes, selected, values, writeCell]);

  const undo = useCallback(() => {
    const last = history[history.length - 1];
    if (screen !== "playing" || !last) {
      return;
    }
    const nextValues = [...values];
    nextValues[last.index] = last.value;
    const nextNotes = [...notes];
    nextNotes[last.index] = last.notes;
    setValues(nextValues);
    setNotes(nextNotes);
    setSelected(last.index);
    setHistory(history.slice(0, -1));
  }, [history, notes, screen, values]);

  const selectCell = useCallback(
    (index: number) => {
      if (puzzle?.cells[index]?.kind === "entry" && screen === "playing") {
        setSelected(index);
      }
    },
    [puzzle, screen],
  );

  /** Anda até a próxima casa branca na direção, pulando as pretas (e dando a volta na borda). */
  const moveSelection = useCallback(
    (dRow: number, dCol: number) => {
      if (!puzzle || selected === null) {
        return;
      }
      const { rows, cols } = puzzle;
      let row = Math.floor(selected / cols);
      let col = selected % cols;
      for (let step = 0; step < rows * cols; step += 1) {
        row = (row + dRow + rows) % rows;
        col = (col + dCol + cols) % cols;
        const index = row * cols + col;
        if (puzzle.cells[index].kind === "entry") {
          setSelected(index);
          return;
        }
      }
    },
    [puzzle, selected],
  );

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      if (/^[1-9]$/.test(event.key)) {
        event.preventDefault();
        inputDigit(Number(event.key));
        return;
      }
      const moves: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      if (moves[event.key]) {
        event.preventDefault();
        moveSelection(...moves[event.key]);
        return;
      }
      if (event.key === "Backspace" || event.key === "Delete" || event.key === "0") {
        event.preventDefault();
        eraseCell();
        return;
      }
      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        setNoteMode((value) => !value);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [eraseCell, inputDigit, moveSelection, screen, undo]);

  const shareResult = useCallback(
    async (template: string, copiedMessage: string, difficultyLabel: (difficulty: KakuroDifficulty) => string) => {
      const base = lastResult ?? { difficulty: gameDifficulty, elapsedSeconds };
      const minutes = Math.floor(base.elapsedSeconds / 60);
      const seconds = base.elapsedSeconds % 60;
      const text = template
        .replace("{difficulty}", difficultyLabel(base.difficulty))
        .replace("{time}", `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`);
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
    [elapsedSeconds, gameDifficulty, lastResult],
  );

  const conflicts = useMemo(
    () => (puzzle && settings.showErrors ? findConflicts(puzzle, values) : new Set<number>()),
    [puzzle, settings.showErrors, values],
  );

  const currentRecord = records[settings.difficulty] ?? emptyKakuroRecord;

  return {
    settings,
    screen,
    puzzle,
    values,
    notes,
    selected,
    noteMode,
    elapsedSeconds,
    conflicts,
    canUndo: history.length > 0,
    currentRecord,
    records,
    lastResult,
    statusMessage,
    generating,
    gameDifficulty,
    hasSave,
    startGame,
    continueGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    selectCell,
    inputDigit,
    eraseCell,
    undo,
    toggleNoteMode: () => setNoteMode((value) => !value),
    shareResult,
  };
}
