"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildCageMap,
  findBrokenCages,
  findConflicts,
  generatePuzzle,
  isSolved,
} from "@/components/calcudoku/game/engine";
import type {
  CalcudokuDifficulty,
  CalcudokuPuzzle,
  CalcudokuResult,
  CalcudokuScreen,
  CalcudokuSettings,
} from "@/components/calcudoku/game/types";
import { CalcudokuAudioController } from "@/components/calcudoku/services/audio";
import {
  defaultCalcudokuSettings,
  loadCalcudokuRecords,
  loadCalcudokuSettings,
  loadLastCalcudokuResult,
  saveCalcudokuRecords,
  saveCalcudokuSettings,
  saveLastCalcudokuResult,
  type CalcudokuRecords,
} from "@/components/calcudoku/services/storage";

type Snapshot = { values: number[]; notes: number[] };

const MAX_HISTORY = 200;

export function useCalcudokuGame() {
  const [settings, setSettings] = useState<CalcudokuSettings>(defaultCalcudokuSettings);
  const [screen, setScreen] = useState<CalcudokuScreen>("menu");
  const [puzzle, setPuzzle] = useState<CalcudokuPuzzle | null>(null);
  const [values, setValues] = useState<number[]>([]);
  /** Anotações por casa, como máscara de bits (bit n = número n). */
  const [notes, setNotes] = useState<number[]>([]);
  const [given, setGiven] = useState<boolean[]>([]);
  const [selected, setSelected] = useState(0);
  const [notesMode, setNotesMode] = useState(false);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hints, setHints] = useState(0);
  const [records, setRecords] = useState<CalcudokuRecords>({});
  const [lastResult, setLastResult] = useState<CalcudokuResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [loaded, setLoaded] = useState(false);
  const audioRef = useRef<CalcudokuAudioController | null>(null);

  useEffect(() => {
    audioRef.current = new CalcudokuAudioController();
    setSettings(loadCalcudokuSettings());
    setRecords(loadCalcudokuRecords());
    setLastResult(loadLastCalcudokuResult());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      saveCalcudokuSettings(settings);
    }
  }, [loaded, settings]);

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

  const cageMap = useMemo(() => (puzzle ? buildCageMap(puzzle) : []), [puzzle]);
  const conflicts = useMemo(
    () => (puzzle && settings.showConflicts ? findConflicts(values, puzzle.size) : new Set<number>()),
    [puzzle, settings.showConflicts, values],
  );
  const brokenCages = useMemo(
    () => (puzzle && settings.showConflicts ? findBrokenCages(values, puzzle) : new Set<number>()),
    [puzzle, settings.showConflicts, values],
  );

  const startGame = useCallback(async (difficulty: CalcudokuDifficulty = settings.difficulty) => {
    await audioRef.current?.unlock();
    const next = generatePuzzle(difficulty);
    const cells = next.size * next.size;
    const startValues = new Array<number>(cells).fill(0);
    const startGiven = new Array<boolean>(cells).fill(false);
    // Gaiolas de uma casa já vêm preenchidas: o número é a própria pista.
    for (const cage of next.cages) {
      if (cage.operation === "=") {
        startValues[cage.cells[0]] = cage.target;
        startGiven[cage.cells[0]] = true;
      }
    }
    setSettings((current) => (current.difficulty === difficulty ? current : { ...current, difficulty }));
    setPuzzle(next);
    setValues(startValues);
    setGiven(startGiven);
    setNotes(new Array<number>(cells).fill(0));
    setSelected(startGiven.findIndex((isGiven) => !isGiven));
    setHistory([]);
    setHints(0);
    setNotesMode(false);
    setElapsedSeconds(0);
    setStatusMessage("");
    setScreen("playing");
  }, [settings.difficulty]);

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  /** Há uma partida começada e ainda não resolvida para onde voltar. */
  const inProgress = puzzle !== null && !isSolved(values, puzzle);
  const resumeGame = useCallback(() => {
    if (inProgress) {
      setScreen("playing");
    }
  }, [inProgress]);
  const closeSettings = useCallback(() => setScreen(inProgress ? "playing" : "menu"), [inProgress]);

  const updateSettingsField = useCallback(<K extends keyof CalcudokuSettings>(field: K, value: CalcudokuSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const finish = useCallback((finalHints: number) => {
    if (!puzzle) {
      return;
    }
    const difficulty = settings.difficulty;
    const result: CalcudokuResult = { difficulty, size: puzzle.size, elapsedSeconds, hints: finalHints };
    setLastResult(result);
    saveLastCalcudokuResult(result);
    setRecords((current) => {
      const previous = current[difficulty] ?? { bestTimeSeconds: null, solved: 0 };
      // Partidas com dica contam como resolvidas, mas não valem recorde de tempo.
      const bestTimeSeconds =
        finalHints > 0
          ? previous.bestTimeSeconds
          : previous.bestTimeSeconds === null
            ? elapsedSeconds
            : Math.min(previous.bestTimeSeconds, elapsedSeconds);
      const next = { ...current, [difficulty]: { bestTimeSeconds, solved: previous.solved + 1 } };
      saveCalcudokuRecords(next);
      return next;
    });
    if (settings.soundEnabled) {
      audioRef.current?.playVictory();
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(100);
    }
    setScreen("victory");
  }, [elapsedSeconds, puzzle, settings.difficulty, settings.soundEnabled]);

  const pushHistory = useCallback(() => {
    setHistory((current) => [...current.slice(-MAX_HISTORY + 1), { values, notes }]);
  }, [notes, values]);

  /** Coloca um número (ou 0 para apagar) na casa selecionada. */
  const applyValue = useCallback((cell: number, value: number, countHint = false) => {
    if (!puzzle || screen !== "playing" || cell < 0 || given[cell]) {
      return;
    }
    const size = puzzle.size;
    const nextValues = [...values];
    nextValues[cell] = value;
    const nextNotes = [...notes];
    nextNotes[cell] = 0;
    if (value) {
      // Tira o número das anotações da mesma linha e coluna.
      const row = Math.floor(cell / size);
      const col = cell % size;
      for (let step = 0; step < size; step += 1) {
        nextNotes[row * size + step] &= ~(1 << value);
        nextNotes[step * size + col] &= ~(1 << value);
      }
    }
    pushHistory();
    setValues(nextValues);
    setNotes(nextNotes);
    if (value && settings.soundEnabled) {
      audioRef.current?.playPlace();
    }
    const nextHints = countHint ? hints + 1 : hints;
    if (countHint) {
      setHints(nextHints);
    }
    if (isSolved(nextValues, puzzle)) {
      window.setTimeout(() => finish(nextHints), 0);
    }
  }, [finish, given, hints, notes, puzzle, pushHistory, screen, settings.soundEnabled, values]);

  const inputNumber = useCallback((value: number) => {
    if (!puzzle || screen !== "playing" || selected < 0 || given[selected] || value < 1 || value > puzzle.size) {
      return;
    }
    if (notesMode) {
      if (values[selected]) {
        return;
      }
      pushHistory();
      setNotes((current) => current.map((mask, index) => (index === selected ? mask ^ (1 << value) : mask)));
      return;
    }
    applyValue(selected, values[selected] === value ? 0 : value);
  }, [applyValue, given, notesMode, puzzle, pushHistory, screen, selected, values]);

  const erase = useCallback(() => {
    if (selected < 0 || given[selected] || (!values[selected] && !notes[selected])) {
      return;
    }
    applyValue(selected, 0);
  }, [applyValue, given, notes, selected, values]);

  const undo = useCallback(() => {
    const previous = history[history.length - 1];
    if (!previous || screen !== "playing") {
      return;
    }
    setValues(previous.values);
    setNotes(previous.notes);
    setHistory((current) => current.slice(0, -1));
  }, [history, screen]);

  /** Revela a casa selecionada; se ela já estiver certa, a primeira casa vazia ou errada. */
  const hint = useCallback(() => {
    if (!puzzle || screen !== "playing") {
      return;
    }
    const isWrong = (cell: number) => !given[cell] && values[cell] !== puzzle.solution[cell];
    const target = selected >= 0 && isWrong(selected) ? selected : values.findIndex((_, cell) => isWrong(cell));
    if (target < 0) {
      return;
    }
    setSelected(target);
    applyValue(target, puzzle.solution[target], true);
  }, [applyValue, given, puzzle, screen, selected, values]);

  const moveSelection = useCallback((rowDelta: number, colDelta: number) => {
    if (!puzzle) {
      return;
    }
    const size = puzzle.size;
    setSelected((current) => {
      const base = current < 0 ? 0 : current;
      const row = (Math.floor(base / size) + rowDelta + size) % size;
      const col = ((base % size) + colDelta + size) % size;
      return row * size + col;
    });
  }, [puzzle]);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.ctrlKey || event.metaKey || event.altKey || target?.closest("input, select, textarea")) {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
          event.preventDefault();
          undo();
        }
        return;
      }
      const arrows: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      if (arrows[event.key]) {
        event.preventDefault();
        moveSelection(...arrows[event.key]);
      } else if (/^[1-9]$/.test(event.key)) {
        event.preventDefault();
        inputNumber(Number(event.key));
      } else if (event.key === "Backspace" || event.key === "Delete" || event.key === "0") {
        event.preventDefault();
        erase();
      } else if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        setNotesMode((current) => !current);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [erase, inputNumber, moveSelection, screen, undo]);

  const shareResult = useCallback(async (template: string, copiedMessage: string, difficultyLabel: string) => {
    const base = lastResult ?? (puzzle ? { size: puzzle.size, elapsedSeconds } : null);
    const minutes = Math.floor((base?.elapsedSeconds ?? 0) / 60);
    const seconds = (base?.elapsedSeconds ?? 0) % 60;
    const text = template
      .replace("{size}", base ? `${base.size}x${base.size}` : "")
      .replace("{difficulty}", difficultyLabel)
      .replace("{time}", `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`);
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
  }, [elapsedSeconds, lastResult, puzzle]);

  return {
    settings,
    screen,
    puzzle,
    values,
    notes,
    given,
    selected,
    notesMode,
    elapsedSeconds,
    hints,
    records,
    lastResult,
    statusMessage,
    cageMap,
    conflicts,
    brokenCages,
    canUndo: history.length > 0,
    inProgress,
    startGame,
    resumeGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    setSelected,
    setNotesMode,
    inputNumber,
    erase,
    undo,
    hint,
    shareResult,
  };
}
