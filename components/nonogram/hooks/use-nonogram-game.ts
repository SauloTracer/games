"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  completedClueParts,
  createEmptyCells,
  generatePuzzle,
  getColumn,
  getRow,
  isSolved,
  lineMatchesClues,
  randomSeed,
  seedFromDate,
  todayKey,
} from "@/components/nonogram/game/engine";
import type {
  CellState,
  NonogramPuzzle,
  NonogramRecord,
  NonogramResult,
  NonogramScreen,
  NonogramSettings,
  NonogramSize,
  NonogramTool,
} from "@/components/nonogram/game/types";
import { NonogramAudioController } from "@/components/nonogram/services/audio";
import {
  defaultNonogramSettings,
  loadLastNonogramResult,
  loadNonogramRecords,
  loadNonogramSave,
  loadNonogramSettings,
  loadSolvedDailies,
  markDailySolved,
  saveLastNonogramResult,
  saveNonogramGame,
  saveNonogramRecords,
  saveNonogramSettings,
} from "@/components/nonogram/services/storage";

/** O desafio do dia é sempre 10x10: dá para resolver em poucos minutos, inclusive no celular. */
export const DAILY_SIZE: NonogramSize = 10;
const MAX_UNDO = 200;

type Stroke = {
  start: number;
  /** Estado da casa onde o traço começou: só casas iguais a ela são alteradas. */
  from: CellState;
  to: CellState;
  base: CellState[];
  axis: "row" | "col" | null;
};

function formatShareText(template: string, size: number, elapsedSeconds: number) {
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  return template
    .replace("{size}", `${size}x${size}`)
    .replace("{time}", `${minutes}:${String(seconds).padStart(2, "0")}`);
}

export function useNonogramGame() {
  const [settings, setSettings] = useState<NonogramSettings>(defaultNonogramSettings);
  const [screen, setScreen] = useState<NonogramScreen>("menu");
  const [puzzle, setPuzzle] = useState<NonogramPuzzle>(() => generatePuzzle(defaultNonogramSettings.size, 1));
  const [cells, setCells] = useState<CellState[]>(() => createEmptyCells(defaultNonogramSettings.size));
  const [tool, setTool] = useState<NonogramTool>("fill");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [records, setRecords] = useState<Record<string, NonogramRecord>>({});
  const [lastResult, setLastResult] = useState<NonogramResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [hasSave, setHasSave] = useState(false);
  const [dailySolved, setDailySolved] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [undoCount, setUndoCount] = useState(0);

  const audioRef = useRef<NonogramAudioController | null>(null);
  const strokeRef = useRef<Stroke | null>(null);
  const undoRef = useRef<CellState[][]>([]);
  const cellsRef = useRef(cells);
  cellsRef.current = cells;

  const resumeSave = useCallback((save: NonnullableSave) => {
    setPuzzle(generatePuzzle(save.size, save.seed, save.daily));
    setCells(save.cells);
    setElapsedSeconds(save.elapsedSeconds);
    setHintsUsed(save.hintsUsed ?? 0);
    undoRef.current = [];
    setUndoCount(0);
    setCursor(0);
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const beginPuzzle = useCallback((next: NonogramPuzzle) => {
    setPuzzle(next);
    setCells(createEmptyCells(next.size));
    setElapsedSeconds(0);
    setHintsUsed(0);
    undoRef.current = [];
    setUndoCount(0);
    setCursor(0);
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const startDaily = useCallback(async () => {
    void audioRef.current?.unlock();
    const date = todayKey();
    const save = loadNonogramSave();
    if (save && save.daily === date) {
      resumeSave(save);
      return;
    }
    beginPuzzle(generatePuzzle(DAILY_SIZE, seedFromDate(date), date));
  }, [beginPuzzle, resumeSave]);

  useEffect(() => {
    audioRef.current = new NonogramAudioController();
    const loadedSettings = loadNonogramSettings();
    setSettings(loadedSettings);
    setRecords(loadNonogramRecords());
    setLastResult(loadLastNonogramResult());
    setHasSave(loadNonogramSave() !== null);
    setDailySolved(loadSolvedDailies().includes(todayKey()));

    // Desafio do dia (/nonogram?desafio=1): entra direto na partida do dia.
    const params = new URLSearchParams(window.location.search);
    if (params.has("desafio")) {
      window.history.replaceState(null, "", window.location.pathname);
      void startDaily();
    }
    // Só no carregamento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveNonogramSettings(settings);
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
    if (screen !== "playing") {
      return;
    }
    saveNonogramGame({
      size: puzzle.size,
      seed: puzzle.seed,
      daily: puzzle.daily,
      cells,
      elapsedSeconds,
      hintsUsed,
    });
    setHasSave(true);
  }, [cells, elapsedSeconds, hintsUsed, puzzle, screen]);

  const sizeKey = `${settings.size}x${settings.size}`;
  const currentRecord = records[sizeKey] ?? { bestTimeSeconds: null, solved: 0 };

  const startGame = useCallback(
    async (size: NonogramSize = settings.size) => {
      void audioRef.current?.unlock();
      beginPuzzle(generatePuzzle(size, randomSeed()));
    },
    [beginPuzzle, settings.size],
  );

  const continueGame = useCallback(async () => {
    void audioRef.current?.unlock();
    const save = loadNonogramSave();
    if (save) {
      resumeSave(save);
    } else {
      await startGame();
    }
  }, [resumeSave, startGame]);

  const restartGame = useCallback(async () => {
    await startGame(settings.size);
  }, [settings.size, startGame]);

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof NonogramSettings>(field: K, value: NonogramSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const applyVictory = useCallback(
    (finalCells: CellState[]) => {
      const result: NonogramResult = { size: puzzle.size, elapsedSeconds, daily: puzzle.daily };
      setCells(finalCells.map((value) => (value === 1 ? 1 : 0)));
      setLastResult(result);
      saveLastNonogramResult(result);
      saveNonogramGame(null);
      setHasSave(false);
      if (puzzle.daily) {
        markDailySolved(puzzle.daily);
        setDailySolved(puzzle.daily === todayKey());
      }
      setRecords((current) => {
        const key = `${puzzle.size}x${puzzle.size}`;
        const previous = current[key] ?? { bestTimeSeconds: null, solved: 0 };
        // Partidas com dica contam como resolvidas, mas não valem recorde de tempo.
        const bestTimeSeconds =
          hintsUsed > 0
            ? previous.bestTimeSeconds
            : previous.bestTimeSeconds === null
              ? elapsedSeconds
              : Math.min(previous.bestTimeSeconds, elapsedSeconds);
        const next = { ...current, [key]: { bestTimeSeconds, solved: previous.solved + 1 } };
        saveNonogramRecords(next);
        return next;
      });
      if (settings.soundEnabled) {
        audioRef.current?.playVictory();
      }
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(100);
      }
      setScreen("victory");
    },
    [elapsedSeconds, hintsUsed, puzzle, settings.soundEnabled],
  );

  /** Linhas e colunas que acabaram de bater com a pista (para o som de "linha completa"). */
  const countMatchedLines = useCallback(
    (state: CellState[]) => {
      let count = 0;
      for (let index = 0; index < puzzle.size; index += 1) {
        if (lineMatchesClues(getRow(state, puzzle.size, index), puzzle.rowClues[index])) count += 1;
        if (lineMatchesClues(getColumn(state, puzzle.size, index), puzzle.colClues[index])) count += 1;
      }
      return count;
    },
    [puzzle],
  );

  const commit = useCallback(
    (before: CellState[], after: CellState[]) => {
      if (before.every((value, index) => value === after[index])) {
        return;
      }
      undoRef.current = [...undoRef.current.slice(-(MAX_UNDO - 1)), before];
      setUndoCount(undoRef.current.length);
      if (settings.soundEnabled && countMatchedLines(after) > countMatchedLines(before)) {
        audioRef.current?.playLine();
      }
      if (isSolved(puzzle, after)) {
        window.setTimeout(() => applyVictory(after), 0);
      }
    },
    [applyVictory, countMatchedLines, puzzle, settings.soundEnabled],
  );

  /** Começa um traço (clique/toque). `alternate` usa a outra ferramenta (botão direito). */
  const beginStroke = useCallback(
    (index: number, alternate = false) => {
      if (screen !== "playing") {
        return;
      }
      const base = cellsRef.current;
      const activeTool: NonogramTool = alternate ? (tool === "fill" ? "cross" : "fill") : tool;
      const from = base[index];
      const to: CellState = activeTool === "fill" ? (from === 1 ? 0 : 1) : from === 2 ? 0 : 2;
      strokeRef.current = { start: index, from, to, base, axis: null };
      setCursor(index);
      const next = [...base];
      next[index] = to;
      // Atualiza a ref na hora: no teclado o traço termina na mesma chamada.
      cellsRef.current = next;
      setCells(next);
      if (settings.soundEnabled) {
        if (to === 1) audioRef.current?.playFill();
        else audioRef.current?.playCross();
      }
    },
    [screen, settings.soundEnabled, tool],
  );

  /** Arrasta o traço: fica preso à linha ou coluna em que começou. */
  const extendStroke = useCallback(
    (index: number) => {
      const stroke = strokeRef.current;
      if (!stroke || screen !== "playing") {
        return;
      }
      const size = puzzle.size;
      const startRow = Math.floor(stroke.start / size);
      const startCol = stroke.start % size;
      const row = Math.floor(index / size);
      const col = index % size;
      if (!stroke.axis && index !== stroke.start) {
        stroke.axis = Math.abs(row - startRow) > Math.abs(col - startCol) ? "col" : "row";
      }
      const targets: number[] = [];
      if (stroke.axis === "row") {
        const [from, to] = [Math.min(startCol, col), Math.max(startCol, col)];
        for (let c = from; c <= to; c += 1) targets.push(startRow * size + c);
      } else if (stroke.axis === "col") {
        const [from, to] = [Math.min(startRow, row), Math.max(startRow, row)];
        for (let r = from; r <= to; r += 1) targets.push(r * size + startCol);
      } else {
        targets.push(stroke.start);
      }
      const next = [...stroke.base];
      for (const target of targets) {
        if (stroke.base[target] === stroke.from) {
          next[target] = stroke.to;
        }
      }
      const current = cellsRef.current;
      if (next.some((value, cellIndex) => value !== current[cellIndex])) {
        cellsRef.current = next;
        setCells(next);
        setCursor(index);
      }
    },
    [puzzle.size, screen],
  );

  const endStroke = useCallback(() => {
    const stroke = strokeRef.current;
    strokeRef.current = null;
    if (!stroke) {
      return;
    }
    commit(stroke.base, cellsRef.current);
  }, [commit]);

  /** Teclado: aplica a ferramenta (ou a outra) na casa do cursor. */
  const actAtCursor = useCallback(
    (alternate = false) => {
      beginStroke(cursor, alternate);
      endStroke();
    },
    [beginStroke, cursor, endStroke],
  );

  const moveCursor = useCallback(
    (dRow: number, dCol: number) => {
      const size = puzzle.size;
      setCursor((current) => {
        const row = Math.min(size - 1, Math.max(0, Math.floor(current / size) + dRow));
        const col = Math.min(size - 1, Math.max(0, (current % size) + dCol));
        return row * size + col;
      });
    },
    [puzzle.size],
  );

  const undo = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    const previous = undoRef.current.pop();
    setUndoCount(undoRef.current.length);
    if (previous) {
      setCells(previous);
    }
  }, [screen]);

  const clearBoard = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    const before = cellsRef.current;
    const after = createEmptyCells(puzzle.size);
    setCells(after);
    commit(before, after);
  }, [commit, puzzle.size, screen]);

  /** Dica: corrige a primeira casa errada ou, se não houver, revela uma casa pintada. */
  const giveHint = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    const before = cellsRef.current;
    const wrong = before.findIndex(
      (value, index) => (value === 1 && !puzzle.solution[index]) || (value === 2 && puzzle.solution[index]),
    );
    const missing = puzzle.solution.findIndex((filled, index) => filled && before[index] !== 1);
    const target = wrong !== -1 ? wrong : missing;
    if (target === -1) {
      return;
    }
    const after = [...before];
    after[target] = puzzle.solution[target] ? 1 : 2;
    setCells(after);
    setCursor(target);
    setHintsUsed((count) => count + 1);
    commit(before, after);
  }, [commit, puzzle.solution, screen]);

  const shareResult = useCallback(
    async (template: string, copiedMessage: string) => {
      const base = lastResult ?? { size: settings.size, elapsedSeconds, daily: null };
      const text = formatShareText(template, base.size, base.elapsedSeconds);
      const url = typeof window !== "undefined" ? `${window.location.origin}/nonogram` : "";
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
    [elapsedSeconds, lastResult, settings.size],
  );

  const rowDone = useMemo(
    () => puzzle.rowClues.map((clues, row) => completedClueParts(getRow(cells, puzzle.size, row), clues)),
    [cells, puzzle],
  );
  const colDone = useMemo(
    () => puzzle.colClues.map((clues, col) => completedClueParts(getColumn(cells, puzzle.size, col), clues)),
    [cells, puzzle],
  );

  return {
    settings,
    screen,
    puzzle,
    cells,
    tool,
    setTool,
    cursor,
    elapsedSeconds,
    hintsUsed,
    currentRecord,
    lastResult,
    statusMessage,
    hasSave,
    dailySolved,
    canUndo: undoCount > 0,
    rowDone,
    colDone,
    startGame,
    startDaily,
    continueGame,
    restartGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    beginStroke,
    extendStroke,
    endStroke,
    actAtCursor,
    moveCursor,
    undo,
    clearBoard,
    giveHint,
    shareResult,
  };
}

type NonnullableSave = NonNullable<ReturnType<typeof loadNonogramSave>>;
