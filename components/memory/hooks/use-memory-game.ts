"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createBoard, flipCard, hideMismatch, levelLabel } from "@/components/memory/game/engine";
import { MEMORY_SYMBOLS } from "@/components/memory/game/symbols";
import type {
  MemoryBoard,
  MemoryLevel,
  MemoryRecord,
  MemoryResult,
  MemoryScreen,
  MemorySettings,
} from "@/components/memory/game/types";
import { MemoryAudioController } from "@/components/memory/services/audio";
import {
  defaultMemorySettings,
  loadLastMemoryResult,
  loadMemoryRecords,
  loadMemorySettings,
  saveLastMemoryResult,
  saveMemoryRecords,
  saveMemorySettings,
} from "@/components/memory/services/storage";

/** Quanto tempo um par errado fica à mostra antes de virar de volta. */
const MISMATCH_DELAY_MS = 900;

const emptyBoard: MemoryBoard = { cards: [], open: [], moves: 0, matchedPairs: 0 };
const emptyRecord: MemoryRecord = { bestTimeSeconds: null, bestMoves: null };

function formatShareText(template: string, level: MemoryLevel, elapsedSeconds: number, moves: number) {
  return template
    .replace("{size}", levelLabel(level))
    .replace("{time}", `${elapsedSeconds}s`)
    .replace("{moves}", String(moves));
}

export function useMemoryGame() {
  const [settings, setSettings] = useState<MemorySettings>(defaultMemorySettings);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<MemoryScreen>("menu");
  const [board, setBoard] = useState<MemoryBoard>(emptyBoard);
  const [level, setLevel] = useState<MemoryLevel>(defaultMemorySettings.level);
  const [started, setStarted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [records, setRecords] = useState<Record<string, MemoryRecord>>({});
  const [lastResult, setLastResult] = useState<MemoryResult | null>(null);
  const [newRecord, setNewRecord] = useState({ time: false, moves: false });
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<MemoryAudioController | null>(null);
  const mismatchTimer = useRef<number | null>(null);

  useEffect(() => {
    audioRef.current = new MemoryAudioController();
    const loadedSettings = loadMemorySettings();
    setSettings(loadedSettings);
    setLevel(loadedSettings.level);
    setRecords(loadMemoryRecords());
    setLastResult(loadLastMemoryResult());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      saveMemorySettings(settings);
    }
  }, [loaded, settings]);

  // O relógio só anda depois da primeira carta virada.
  useEffect(() => {
    if (screen !== "playing" || !started) {
      return;
    }
    const interval = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [screen, started]);

  const clearMismatchTimer = useCallback(() => {
    if (mismatchTimer.current !== null) {
      window.clearTimeout(mismatchTimer.current);
      mismatchTimer.current = null;
    }
  }, []);

  useEffect(() => clearMismatchTimer, [clearMismatchTimer]);

  const currentRecord = records[level] ?? emptyRecord;
  const menuRecord = records[settings.level] ?? emptyRecord;

  const startGame = useCallback(async () => {
    clearMismatchTimer();
    await audioRef.current?.unlock();
    setLevel(settings.level);
    setBoard(createBoard(settings.level, MEMORY_SYMBOLS.length));
    setStarted(false);
    setElapsedSeconds(0);
    setNewRecord({ time: false, moves: false });
    setStatusMessage("");
    setScreen("playing");
  }, [clearMismatchTimer, settings.level]);

  const goToMenu = useCallback(() => {
    clearMismatchTimer();
    setScreen("menu");
  }, [clearMismatchTimer]);

  const openSettings = useCallback(() => {
    clearMismatchTimer();
    setScreen("settings");
  }, [clearMismatchTimer]);

  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof MemorySettings>(field: K, value: MemorySettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const applyVictory = useCallback(
    (moves: number) => {
      const result: MemoryResult = { level, moves, elapsedSeconds };
      setLastResult(result);
      saveLastMemoryResult(result);
      const previous = records[level] ?? emptyRecord;
      const beatTime = previous.bestTimeSeconds === null || elapsedSeconds < previous.bestTimeSeconds;
      const beatMoves = previous.bestMoves === null || moves < previous.bestMoves;
      const nextRecords = {
        ...records,
        [level]: {
          bestTimeSeconds: beatTime ? elapsedSeconds : previous.bestTimeSeconds,
          bestMoves: beatMoves ? moves : previous.bestMoves,
        },
      };
      setRecords(nextRecords);
      saveMemoryRecords(nextRecords);
      setNewRecord({ time: beatTime, moves: beatMoves });
      if (settings.soundEnabled) {
        audioRef.current?.playVictory();
      }
      navigator.vibrate?.(100);
      setScreen("victory");
    },
    [elapsedSeconds, level, records, settings.soundEnabled],
  );

  const flip = useCallback(
    (index: number) => {
      if (screen !== "playing") {
        return;
      }
      const outcome = flipCard(board, index);
      if (!outcome) {
        return;
      }
      clearMismatchTimer();
      setBoard(outcome.board);
      setStarted(true);

      const audio = settings.soundEnabled ? audioRef.current : null;
      switch (outcome.event) {
        case "flip":
          audio?.playFlip();
          break;
        case "match":
          audio?.playMatch();
          break;
        case "mismatch":
          audio?.playMismatch();
          mismatchTimer.current = window.setTimeout(() => {
            mismatchTimer.current = null;
            setBoard((current) => hideMismatch(current));
          }, MISMATCH_DELAY_MS);
          break;
        case "win":
          // Deixa a última carta aparecer antes do modal.
          window.setTimeout(() => applyVictory(outcome.board.moves), settings.animationsEnabled ? 450 : 0);
          break;
      }
    },
    [applyVictory, board, clearMismatchTimer, screen, settings.animationsEnabled, settings.soundEnabled],
  );

  const shareResult = useCallback(
    async (template: string, copiedMessage: string) => {
      const base = lastResult ?? { level, elapsedSeconds, moves: board.moves };
      const text = formatShareText(template, base.level, base.elapsedSeconds, base.moves);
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
    [board.moves, elapsedSeconds, lastResult, level],
  );

  return {
    settings,
    screen,
    board,
    level,
    elapsedSeconds,
    currentRecord,
    menuRecord,
    newRecord,
    lastResult,
    statusMessage,
    startGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    flip,
    shareResult,
  };
}
