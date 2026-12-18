"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { canMove, createBoard, hasWon, maxTile, slide, spawnTile } from "@/components/2048/game/engine";
import type {
  BoardState,
  Direction,
  Game2048Record,
  Game2048Result,
  Game2048Screen,
  Game2048Settings,
} from "@/components/2048/game/types";
import { Game2048AudioController } from "@/components/2048/services/audio";
import {
  defaultGame2048Settings,
  loadGame2048Records,
  loadGame2048Save,
  loadGame2048Settings,
  loadLastGame2048Result,
  saveGame2048Records,
  saveGame2048Save,
  saveGame2048Settings,
  saveLastGame2048Result,
} from "@/components/2048/services/storage";

/** Duração do deslize (ms); precisa bater com a transição das peças no componente. */
export const SLIDE_MS = 110;

const EMPTY_RECORD: Game2048Record = { bestScore: 0, bestTile: 0 };

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  W: "up",
  s: "down",
  S: "down",
  a: "left",
  A: "left",
  d: "right",
  D: "right",
};

function sizeKey(size: number) {
  return `${size}x${size}`;
}

function formatShareText(template: string, result: Game2048Result) {
  return template
    .replace("{score}", String(result.score))
    .replace("{tile}", String(result.bestTile))
    .replace("{size}", sizeKey(result.boardSize));
}

export function use2048Game() {
  const [settings, setSettings] = useState<Game2048Settings>(defaultGame2048Settings);
  const [screen, setScreen] = useState<Game2048Screen>("menu");
  const [board, setBoard] = useState<BoardState | null>(null);
  const [hasSave, setHasSave] = useState(false);
  const [records, setRecords] = useState<Record<string, Game2048Record>>({});
  const [lastResult, setLastResult] = useState<Game2048Result | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [lastGain, setLastGain] = useState<{ value: number; key: number } | null>(null);

  const boardRef = useRef<BoardState | null>(null);
  const screenRef = useRef<Game2048Screen>("menu");
  const settingsRef = useRef(settings);
  const audioRef = useRef<Game2048AudioController | null>(null);
  const ghostTimerRef = useRef<number | undefined>(undefined);

  screenRef.current = screen;
  settingsRef.current = settings;

  useEffect(() => {
    audioRef.current = new Game2048AudioController();
    setSettings(loadGame2048Settings());
    setRecords(loadGame2048Records());
    setLastResult(loadLastGame2048Result());
    const saved = loadGame2048Save();
    if (saved) {
      boardRef.current = saved;
      setBoard(saved);
      setHasSave(true);
    }
    return () => window.clearTimeout(ghostTimerRef.current);
  }, []);

  useEffect(() => {
    saveGame2048Settings(settings);
  }, [settings]);

  const commitBoard = useCallback((next: BoardState | null) => {
    boardRef.current = next;
    setBoard(next);
  }, []);

  const recordResult = useCallback((state: BoardState) => {
    const key = sizeKey(state.size);
    const tile = maxTile(state);
    setRecords((current) => {
      const previous = current[key] ?? EMPTY_RECORD;
      if (state.score <= previous.bestScore && tile <= previous.bestTile) {
        return current;
      }
      const next = {
        ...current,
        [key]: { bestScore: Math.max(previous.bestScore, state.score), bestTile: Math.max(previous.bestTile, tile) },
      };
      saveGame2048Records(next);
      return next;
    });
  }, []);

  const startGame = useCallback(async () => {
    await audioRef.current?.unlock();
    const next = createBoard(settingsRef.current.boardSize);
    commitBoard(next);
    saveGame2048Save(next);
    setHasSave(true);
    setLastGain(null);
    setStatusMessage("");
    setScreen("playing");
  }, [commitBoard]);

  const continueGame = useCallback(async () => {
    await audioRef.current?.unlock();
    if (!boardRef.current) {
      await startGame();
      return;
    }
    setStatusMessage("");
    setScreen(boardRef.current && !canMove(boardRef.current) ? "over" : "playing");
  }, [startGame]);

  const keepPlaying = useCallback(() => {
    const current = boardRef.current;
    if (!current) return;
    const next = { ...current, keepPlaying: true };
    commitBoard(next);
    saveGame2048Save(next);
    setScreen("playing");
  }, [commitBoard]);

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof Game2048Settings>(field: K, value: Game2048Settings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const finishGame = useCallback((state: BoardState) => {
    const result: Game2048Result = { boardSize: state.size, score: state.score, bestTile: maxTile(state), moves: state.moves };
    setLastResult(result);
    saveLastGame2048Result(result);
    saveGame2048Save(null);
    setHasSave(false);
  }, []);

  const move = useCallback(
    (direction: Direction) => {
      const current = boardRef.current;
      if (screenRef.current !== "playing" || !current) {
        return;
      }
      const result = slide(current, direction);
      if (!result.moved) {
        return;
      }

      const next = spawnTile(result.state);
      commitBoard(next);
      recordResult(next);

      const { soundEnabled, animationsEnabled } = settingsRef.current;
      if (soundEnabled) {
        if (result.mergedMax) {
          audioRef.current?.playMerge(result.mergedMax);
        } else {
          audioRef.current?.playMove();
        }
      }
      if (result.gained) {
        setLastGain({ value: result.gained, key: next.moves });
      }

      window.clearTimeout(ghostTimerRef.current);
      ghostTimerRef.current = window.setTimeout(
        () => {
          if (boardRef.current === next) {
            commitBoard({ ...next, ghosts: [] });
          }
        },
        animationsEnabled ? SLIDE_MS + 20 : 0,
      );

      if (!next.keepPlaying && hasWon(next)) {
        saveGame2048Save(next);
        if (soundEnabled) audioRef.current?.playVictory();
        navigator.vibrate?.(100);
        setLastResult({ boardSize: next.size, score: next.score, bestTile: maxTile(next), moves: next.moves });
        setScreen("won");
        return;
      }
      if (!canMove(next)) {
        finishGame(next);
        if (soundEnabled) audioRef.current?.playGameOver();
        navigator.vibrate?.([60, 40, 60]);
        setScreen("over");
        return;
      }
      saveGame2048Save(next);
    },
    [commitBoard, finishGame, recordResult],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && screenRef.current === "settings") {
        event.preventDefault();
        setScreen("menu");
        return;
      }
      if (screenRef.current !== "playing" || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA")) {
        return;
      }
      const direction = KEY_DIRECTIONS[event.key];
      if (direction) {
        event.preventDefault();
        move(direction);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [move]);

  const shareResult = useCallback(
    async (template: string, copiedMessage: string) => {
      const current = boardRef.current;
      const base: Game2048Result | null =
        lastResult ??
        (current ? { boardSize: current.size, score: current.score, bestTile: maxTile(current), moves: current.moves } : null);
      const text = base ? formatShareText(template, base) : "";
      const url = typeof window !== "undefined" ? window.location.href.split("?")[0].split("#")[0] : "";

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
    [lastResult],
  );

  const activeSize = screen === "playing" || screen === "won" || screen === "over" ? board?.size ?? settings.boardSize : settings.boardSize;
  const currentRecord = records[sizeKey(activeSize)] ?? EMPTY_RECORD;

  return {
    settings,
    screen,
    board,
    hasSave,
    activeSize,
    currentRecord,
    lastResult,
    lastGain,
    statusMessage,
    startGame,
    continueGame,
    keepPlaying,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    move,
    shareResult,
  };
}
