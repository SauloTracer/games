"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LEVELS,
  countBoxesOnGoal,
  createInitialState,
  directionBetween,
  findWalkPath,
  isSolved,
  moveState,
  type MagnetFrame,
} from "@/components/boxes/game/engine";
import type {
  BoxesRecord,
  BoxesResult,
  BoxesScreen,
  BoxesSettings,
  BoxesState,
  Direction,
} from "@/components/boxes/game/types";
import { BoxesAudioController } from "@/components/boxes/services/audio";
import {
  defaultBoxesSettings,
  emptyBoxesRecord,
  loadBoxesCurrentLevel,
  loadBoxesRecords,
  loadBoxesSettings,
  saveBoxesCurrentLevel,
  saveBoxesRecords,
  saveBoxesSettings,
} from "@/components/boxes/services/storage";

/** Quantas fases à frente da última resolvida ficam abertas (para ninguém travar numa fase só). */
const UNLOCK_AHEAD = 3;
const VICTORY_DELAY_MS = 260;
/** Tempo de cada casa andada por efeito de ímã (mais lento que um empurrão). */
export const MAGNET_STEP_MS = 220;

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

function isSolvedRecord(record: BoxesRecord | undefined) {
  return typeof record?.bestMoves === "number";
}

export function useBoxesGame() {
  const [settings, setSettings] = useState<BoxesSettings>(defaultBoxesSettings);
  const [screen, setScreen] = useState<BoxesScreen>("menu");
  const [levelIndex, setLevelIndex] = useState(0);
  const [state, setState] = useState<BoxesState>(() => createInitialState(LEVELS[0]));
  const [history, setHistory] = useState<BoxesState[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [records, setRecords] = useState<Record<string, BoxesRecord>>({});
  const [lastResult, setLastResult] = useState<BoxesResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  /** Quadro da animação dos ímãs em exibição (null quando nada está se movendo sozinho). */
  const [magnetFrame, setMagnetFrame] = useState<MagnetFrame | null>(null);
  const audioRef = useRef<BoxesAudioController | null>(null);
  const animationTimers = useRef<number[]>([]);
  const animatingRef = useRef(false);

  // Espelhos em ref para o teclado e os toques sempre lerem o estado mais recente.
  const stateRef = useRef(state);
  const historyRef = useRef(history);
  const screenRef = useRef(screen);
  const elapsedRef = useRef(elapsedSeconds);
  stateRef.current = state;
  historyRef.current = history;
  screenRef.current = screen;
  elapsedRef.current = elapsedSeconds;

  const level = LEVELS[levelIndex];

  useEffect(() => {
    audioRef.current = new BoxesAudioController();
    setSettings(loadBoxesSettings());
    const loadedRecords = loadBoxesRecords();
    setRecords(loadedRecords);
    const savedId = loadBoxesCurrentLevel();
    const savedIndex = LEVELS.findIndex((item) => item.id === savedId);
    const firstUnsolved = LEVELS.findIndex((item) => !isSolvedRecord(loadedRecords[item.id]));
    const startIndex = savedIndex >= 0 ? savedIndex : Math.max(0, firstUnsolved);
    setLevelIndex(startIndex);
    setState(createInitialState(LEVELS[startIndex]));
  }, []);

  useEffect(() => {
    saveBoxesSettings(settings);
  }, [settings]);

  // O relógio só anda depois do primeiro movimento.
  useEffect(() => {
    if (screen !== "playing" || state.moves === 0) {
      return;
    }
    const interval = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [screen, state.moves === 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const maxSolvedIndex = useMemo(() => {
    let max = -1;
    LEVELS.forEach((item, index) => {
      if (isSolvedRecord(records[item.id])) {
        max = index;
      }
    });
    return max;
  }, [records]);

  const solvedCount = useMemo(() => LEVELS.filter((item) => isSolvedRecord(records[item.id])).length, [records]);

  const isUnlocked = useCallback((index: number) => index <= maxSolvedIndex + UNLOCK_AHEAD, [maxSolvedIndex]);
  const isLevelSolved = useCallback((index: number) => isSolvedRecord(records[LEVELS[index]?.id]), [records]);

  const currentRecord = records[level.id] ?? emptyBoxesRecord;

  const playSound = useCallback(
    (sound: "step" | "push" | "goal" | "undo" | "victory") => {
      if (!settings.soundEnabled) {
        return;
      }
      const audio = audioRef.current;
      if (!audio) {
        return;
      }
      if (sound === "step") audio.playStep();
      if (sound === "push") audio.playPush();
      if (sound === "goal") audio.playGoal();
      if (sound === "undo") audio.playUndo();
      if (sound === "victory") audio.playVictory();
    },
    [settings.soundEnabled],
  );

  const stopAnimation = useCallback(() => {
    animationTimers.current.forEach((timer) => window.clearTimeout(timer));
    animationTimers.current = [];
    animatingRef.current = false;
    setMagnetFrame(null);
  }, []);

  useEffect(() => stopAnimation, [stopAnimation]);

  const startLevel = useCallback(async (index: number) => {
    stopAnimation();
    const safeIndex = Math.min(Math.max(index, 0), LEVELS.length - 1);
    await audioRef.current?.unlock();
    setLevelIndex(safeIndex);
    setState(createInitialState(LEVELS[safeIndex]));
    setHistory([]);
    setElapsedSeconds(0);
    setStatusMessage("");
    setScreen("playing");
    saveBoxesCurrentLevel(LEVELS[safeIndex].id);
  }, [stopAnimation]);

  const restartLevel = useCallback(() => {
    void startLevel(levelIndex);
  }, [levelIndex, startLevel]);

  const goToMenu = useCallback(() => {
    setScreen("menu");
  }, []);

  const applyVictory = useCallback(
    (finalState: BoxesState) => {
      const result: BoxesResult = {
        levelIndex,
        moves: finalState.moves,
        pushes: finalState.pushes,
        elapsedSeconds: elapsedRef.current,
      };
      setLastResult(result);
      setRecords((current) => {
        const previous = current[level.id] ?? emptyBoxesRecord;
        const best = (old: number | null, value: number) => (old === null ? value : Math.min(old, value));
        const next = {
          ...current,
          [level.id]: {
            bestMoves: best(previous.bestMoves, result.moves),
            bestPushes: best(previous.bestPushes, result.pushes),
            bestTimeSeconds: best(previous.bestTimeSeconds, result.elapsedSeconds),
          },
        };
        saveBoxesRecords(next);
        return next;
      });
      // Na próxima visita, o jogo já abre na fase seguinte.
      saveBoxesCurrentLevel(LEVELS[Math.min(levelIndex + 1, LEVELS.length - 1)].id);
      playSound("victory");
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(100);
      }
      window.setTimeout(() => setScreen("victory"), VICTORY_DELAY_MS);
    },
    [level.id, levelIndex, playSound],
  );

  /** Aplica um novo estado como uma jogada (uma entrada no histórico de desfazer). */
  const commit = useCallback(
    (previous: BoxesState, next: BoxesState, pushed: boolean, frames: MagnetFrame[] = []) => {
      const goalsBefore = countBoxesOnGoal(level, previous);
      const goalsAfter = countBoxesOnGoal(level, next);
      setHistory((current) => [...current, previous]);
      setState(next);
      stateRef.current = next;
      const solved = isSolved(level, next);
      if (solved) {
        screenRef.current = "victory";
      }
      const finish = () => {
        if (solved) {
          applyVictory(next);
        } else if (goalsAfter > goalsBefore) {
          playSound("goal");
        }
      };
      if (!solved && goalsAfter <= goalsBefore) {
        playSound(pushed ? "push" : "step");
      }
      if (!frames.length) {
        finish();
        return;
      }
      // Ímãs: mostra as caixas andando uma casa por vez; os comandos esperam o fim.
      animatingRef.current = true;
      setMagnetFrame(frames[0]);
      frames.slice(1).forEach((frame, index) => {
        animationTimers.current.push(window.setTimeout(() => setMagnetFrame(frame), (index + 1) * MAGNET_STEP_MS));
      });
      animationTimers.current.push(
        window.setTimeout(() => {
          animationTimers.current = [];
          animatingRef.current = false;
          setMagnetFrame(null);
          finish();
        }, frames.length * MAGNET_STEP_MS),
      );
    },
    [applyVictory, level, playSound],
  );

  const move = useCallback(
    (direction: Direction) => {
      if (screenRef.current !== "playing" || animatingRef.current) {
        return;
      }
      const current = stateRef.current;
      const result = moveState(level, current, direction);
      if (!result) {
        // Mesmo sem andar, o boneco vira para o lado pedido.
        if (current.facing !== direction) {
          const turned = { ...current, facing: direction };
          stateRef.current = turned;
          setState(turned);
        }
        return;
      }
      commit(current, result.state, result.pushed, result.frames);
    },
    [commit, level],
  );

  /** Toque/clique numa casa: anda até ela, ou empurra se for a caixa ao lado. */
  const tapCell = useCallback(
    (position: number) => {
      if (screenRef.current !== "playing" || animatingRef.current) {
        return;
      }
      const current = stateRef.current;
      const adjacent = directionBetween(level, current.player, position);
      if (adjacent) {
        move(adjacent);
        return;
      }
      const path = findWalkPath(level, current, position);
      if (!path || path.length === 0) {
        return;
      }
      let next = current;
      const frames: MagnetFrame[] = [];
      for (const direction of path) {
        const result = moveState(level, next, direction);
        if (result) {
          next = result.state;
          frames.push(...result.frames);
        }
      }
      commit(current, next, false, frames);
    },
    [commit, level, move],
  );

  const undo = useCallback(() => {
    if (screenRef.current !== "playing") {
      return;
    }
    const past = historyRef.current;
    if (!past.length) {
      return;
    }
    stopAnimation();
    const previous = past[past.length - 1];
    historyRef.current = past.slice(0, -1);
    stateRef.current = previous;
    setHistory(past.slice(0, -1));
    setState(previous);
    playSound("undo");
  }, [playSound, stopAnimation]);

  const nextLevel = useCallback(() => {
    void startLevel(Math.min(levelIndex + 1, LEVELS.length - 1));
  }, [levelIndex, startLevel]);

  const toggleSound = useCallback(() => {
    setSettings((current) => ({ ...current, soundEnabled: !current.soundEnabled }));
  }, []);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if ((event.ctrlKey || event.metaKey) && key === "z") {
        event.preventDefault();
        undo();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const direction = KEY_DIRECTIONS[key];
      if (direction) {
        event.preventDefault();
        move(direction);
      } else if (key === "z" || key === "u" || key === "Backspace") {
        event.preventDefault();
        undo();
      } else if (key === "r") {
        event.preventDefault();
        restartLevel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [move, restartLevel, screen, undo]);

  const shareResult = useCallback(
    async (template: string, copiedMessage: string) => {
      const base = lastResult ?? { levelIndex, moves: state.moves, pushes: state.pushes, elapsedSeconds };
      const text = template
        .replace("{level}", String(base.levelIndex + 1))
        .replace("{moves}", String(base.moves))
        .replace("{pushes}", String(base.pushes));
      const url = typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "";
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
    [elapsedSeconds, lastResult, levelIndex, state.moves, state.pushes],
  );

  return {
    levels: LEVELS,
    level,
    levelIndex,
    state,
    magnetFrame,
    screen,
    settings,
    elapsedSeconds,
    currentRecord,
    records,
    solvedCount,
    lastResult,
    statusMessage,
    canUndo: history.length > 0 && screen === "playing",
    isUnlocked,
    isLevelSolved,
    startLevel,
    restartLevel,
    nextLevel,
    goToMenu,
    move,
    tapCell,
    undo,
    toggleSound,
    shareResult,
  };
}
