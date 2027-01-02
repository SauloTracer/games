"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  cellIndex,
  emptyMarks,
  findHint,
  GENERATOR_VERSION,
  generatePuzzle,
  isSolved,
  randomSeed,
  seedFromDate,
  setMark,
  solvedMarks,
  todayKey,
  visibleMarks,
  wrongCells,
  type Hint,
} from "@/components/logic-grid/game/engine";
import type {
  LogicGridLevel,
  LogicGridPuzzle,
  LogicGridResult,
  LogicGridSave,
  LogicGridScreen,
  LogicGridSettings,
  Mark,
} from "@/components/logic-grid/game/types";
import { LogicGridAudioController } from "@/components/logic-grid/services/audio";
import {
  defaultLogicGridSettings,
  loadLastResult,
  loadRecords,
  loadSave,
  loadSettings,
  loadSolvedDailies,
  markDailySolved,
  saveGame,
  saveLastResult,
  saveRecords,
  saveSettings,
  type LogicGridRecords,
} from "@/components/logic-grid/services/storage";

/** O desafio do dia é sempre médio: pede raciocínio, mas cabe em poucos minutos. */
const DAILY_LEVEL: LogicGridLevel = "medium";
const MAX_UNDO = 300;

/** Aviso abaixo da tabela: resultado de "Dica" ou de "Conferir". */
export type Notice =
  | { type: "hint"; hint: Hint }
  | { type: "check"; wrong: number }
  | { type: "full" }
  | null;

export function useLogicGridGame() {
  const [settings, setSettings] = useState<LogicGridSettings>(defaultLogicGridSettings);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<LogicGridScreen>("menu");
  const [puzzle, setPuzzle] = useState<LogicGridPuzzle>(() => generatePuzzle(defaultLogicGridSettings.level, 1));
  const [marks, setMarks] = useState<Mark[]>(() => emptyMarks(puzzle));
  const [usedClues, setUsedClues] = useState<number[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [records, setRecords] = useState<LogicGridRecords>({});
  const [lastResult, setLastResult] = useState<LogicGridResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [hasSave, setHasSave] = useState(false);
  const [dailySolved, setDailySolved] = useState(false);
  const [history, setHistory] = useState<Mark[][]>([]);

  const audioRef = useRef<LogicGridAudioController | null>(null);

  const openPuzzle = useCallback((next: LogicGridPuzzle, save?: LogicGridSave) => {
    setPuzzle(next);
    setMarks(save?.marks ?? emptyMarks(next));
    setUsedClues(save?.usedClues ?? []);
    setElapsedSeconds(save?.elapsedSeconds ?? 0);
    setHintsUsed(save?.hintsUsed ?? 0);
    setHistory([]);
    setNotice(null);
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const resume = useCallback(
    (save: LogicGridSave) => openPuzzle(generatePuzzle(save.level, save.seed, save.daily), save),
    [openPuzzle],
  );

  const startGame = useCallback(() => {
    void audioRef.current?.unlock();
    openPuzzle(generatePuzzle(settings.level, randomSeed()));
  }, [openPuzzle, settings.level]);

  const startDaily = useCallback(() => {
    void audioRef.current?.unlock();
    const date = todayKey();
    const save = loadSave();
    if (save && save.daily === date) {
      resume(save);
    } else {
      openPuzzle(generatePuzzle(DAILY_LEVEL, seedFromDate(date), date));
    }
  }, [openPuzzle, resume]);

  const continueGame = useCallback(() => {
    void audioRef.current?.unlock();
    const save = loadSave();
    if (save) resume(save);
    else startGame();
  }, [resume, startGame]);

  useEffect(() => {
    audioRef.current = new LogicGridAudioController();
    setSettings(loadSettings());
    setRecords(loadRecords());
    setLastResult(loadLastResult());
    setHasSave(loadSave() !== null);
    setDailySolved(loadSolvedDailies().includes(todayKey()));
    setLoaded(true);

    // Desafio do dia (/logic-grid?desafio=1): entra direto na partida do dia.
    if (new URLSearchParams(window.location.search).has("desafio")) {
      window.history.replaceState(null, "", window.location.pathname);
      startDaily();
    }
    // Só no carregamento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (loaded) saveSettings(settings);
  }, [loaded, settings]);

  useEffect(() => {
    if (screen !== "playing") return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") setElapsedSeconds((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  // Guarda a partida em andamento para continuar depois.
  useEffect(() => {
    if (screen !== "playing") return;
    saveGame({
      version: GENERATOR_VERSION,
      level: puzzle.level,
      seed: puzzle.seed,
      daily: puzzle.daily,
      marks,
      usedClues,
      elapsedSeconds,
      hintsUsed,
    });
    setHasSave(true);
  }, [elapsedSeconds, hintsUsed, marks, puzzle, screen, usedClues]);

  const shown = useMemo(
    () => visibleMarks(puzzle.size, marks, settings.autoCross),
    [marks, puzzle.size, settings.autoCross],
  );
  const wrong = useMemo(
    () => (settings.showMistakes || notice?.type === "check" ? wrongCells(puzzle, marks) : []),
    [marks, notice, puzzle, settings.showMistakes],
  );

  const win = useCallback(
    (hints: number) => {
      const result: LogicGridResult = { level: puzzle.level, elapsedSeconds, daily: puzzle.daily };
      setMarks(solvedMarks(puzzle));
      setNotice(null);
      setLastResult(result);
      saveLastResult(result);
      saveGame(null);
      setHasSave(false);
      if (puzzle.daily) {
        markDailySolved(puzzle.daily);
        setDailySolved(puzzle.daily === todayKey());
      }
      const previous = records[puzzle.level] ?? { bestTimeSeconds: null, solved: 0 };
      // Partidas com dica contam como resolvidas, mas não valem recorde de tempo.
      const bestTimeSeconds =
        hints > 0 ? previous.bestTimeSeconds : Math.min(previous.bestTimeSeconds ?? elapsedSeconds, elapsedSeconds);
      const next = { ...records, [puzzle.level]: { bestTimeSeconds, solved: previous.solved + 1 } };
      setRecords(next);
      saveRecords(next);
      if (settings.soundEnabled) audioRef.current?.playVictory();
      navigator.vibrate?.(100);
      setScreen("victory");
    },
    [elapsedSeconds, puzzle, records, settings.soundEnabled],
  );

  const commit = useCallback(
    (next: Mark[], nextNotice: Notice, hints: number) => {
      setHistory((current) => [...current.slice(-(MAX_UNDO - 1)), marks]);
      setMarks(next);
      if (isSolved(puzzle, next)) {
        win(hints);
        return;
      }
      // Um ✓ em cada linha de cada bloco e ainda sem solução: há erro em algum lugar.
      const full = next.filter((mark) => mark === 1).length === next.length / puzzle.size;
      setNotice(nextNotice ?? (full ? { type: "full" } : null));
    },
    [marks, puzzle, win],
  );

  /** Põe um valor numa casa; sem valor, passa ao próximo: vazia → X → ✓ → vazia. */
  const tapCell = useCallback(
    (index: number, value?: Mark) => {
      if (screen !== "playing") return;
      const current = shown[index];
      const target: Mark = value === undefined ? (current === 0 ? 2 : current === 2 ? 1 : 0) : value === current ? 0 : value;
      if (settings.soundEnabled) {
        if (target === 1) audioRef.current?.playYes();
        else audioRef.current?.playNo();
      }
      commit(setMark(puzzle.size, marks, index, target), null, hintsUsed);
    },
    [commit, hintsUsed, marks, puzzle.size, screen, settings.soundEnabled, shown],
  );

  const giveHint = useCallback(() => {
    if (screen !== "playing") return null;
    const hint = findHint(puzzle, marks, shown);
    if (!hint) return null;
    const hints = hintsUsed + 1;
    setHintsUsed(hints);
    if (settings.soundEnabled) audioRef.current?.playHint();
    commit(setMark(puzzle.size, marks, cellIndex(puzzle, hint.x, hint.y), hint.value), { type: "hint", hint }, hints);
    return hint;
  }, [commit, hintsUsed, marks, puzzle, screen, settings.soundEnabled, shown]);

  const check = useCallback(() => {
    if (screen === "playing") setNotice({ type: "check", wrong: wrongCells(puzzle, marks).length });
  }, [marks, puzzle, screen]);

  const undo = useCallback(() => {
    const previous = history.at(-1);
    if (screen !== "playing" || !previous) return;
    setHistory(history.slice(0, -1));
    setMarks(previous);
    setNotice(null);
  }, [history, screen]);

  const clearBoard = useCallback(() => {
    if (screen !== "playing" || marks.every((mark) => mark === 0)) return;
    commit(emptyMarks(puzzle), null, hintsUsed);
  }, [commit, hintsUsed, marks, puzzle, screen]);

  const toggleClue = useCallback((clue: number) => {
    setUsedClues((current) => (current.includes(clue) ? current.filter((value) => value !== clue) : [...current, clue]));
  }, []);

  const updateSettingsField = useCallback(
    <K extends keyof LogicGridSettings>(field: K, value: LogicGridSettings[K]) =>
      setSettings((current) => ({ ...current, [field]: value })),
    [],
  );

  const share = useCallback(async (text: string, url: string, copiedMessage: string) => {
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setStatusMessage(copiedMessage);
      }
    } catch {
      // Compartilhamento cancelado ou área de transferência bloqueada.
    }
  }, []);

  /** Nível da partida aberta ou, fora dela, o dos ajustes. */
  const activeLevel = screen === "playing" || screen === "victory" ? puzzle.level : settings.level;

  return {
    settings,
    screen,
    puzzle,
    marks,
    shown,
    wrong,
    notice,
    usedClues,
    elapsedSeconds,
    hintsUsed,
    record: records[activeLevel] ?? { bestTimeSeconds: null, solved: 0 },
    activeLevel,
    lastResult,
    statusMessage,
    hasSave,
    dailySolved,
    canUndo: history.length > 0,
    startGame,
    startDaily,
    continueGame,
    goToMenu: useCallback(() => setScreen("menu"), []),
    openSettings: useCallback(() => setScreen("settings"), []),
    updateSettingsField,
    tapCell,
    giveHint,
    check,
    undo,
    clearBoard,
    toggleClue,
    share,
  };
}
