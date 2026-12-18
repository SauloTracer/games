"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  countLit,
  createEmptyBoard,
  createPuzzle,
  findHint,
  isBoardClear,
  pressCell,
  type LightsBoard,
} from "@/components/lights/game/engine";
import type { LightsRecord, LightsResult, LightsScreen, LightsSettings } from "@/components/lights/game/types";
import { LightsAudioController } from "@/components/lights/services/audio";
import {
  defaultLightsSettings,
  loadLastLightsResult,
  loadLightsRecords,
  loadLightsSettings,
  saveLastLightsResult,
  saveLightsRecords,
  saveLightsSettings,
} from "@/components/lights/services/storage";

function formatShareText(template: string, result: Pick<LightsResult, "boardSize" | "elapsedSeconds" | "moves">) {
  return template
    .replace("{size}", `${result.boardSize}x${result.boardSize}`)
    .replace("{time}", `${result.elapsedSeconds}s`)
    .replace("{moves}", String(result.moves));
}

export function useLightsGame() {
  const [settings, setSettings] = useState<LightsSettings>(defaultLightsSettings);
  const [screen, setScreen] = useState<LightsScreen>("menu");
  const [board, setBoard] = useState<LightsBoard>(() => createEmptyBoard(defaultLightsSettings.boardSize));
  // Tamanho da fase em andamento (as configurações podem mudar enquanto ela está aberta).
  const [boardSize, setBoardSize] = useState(defaultLightsSettings.boardSize);
  const [initialBoard, setInitialBoard] = useState<LightsBoard>(board);
  const [par, setPar] = useState(0);
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintIndex, setHintIndex] = useState<number | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [records, setRecords] = useState<Record<string, LightsRecord>>({});
  const [statusMessage, setStatusMessage] = useState("");
  const [lastResult, setLastResult] = useState<LightsResult | null>(null);
  const audioRef = useRef<LightsAudioController | null>(null);

  useEffect(() => {
    audioRef.current = new LightsAudioController();
    const loadedSettings = loadLightsSettings();
    setSettings(loadedSettings);
    setBoardSize(loadedSettings.boardSize);
    setBoard(createEmptyBoard(loadedSettings.boardSize));
    setRecords(loadLightsRecords());
    setLastResult(loadLastLightsResult());
  }, []);

  useEffect(() => {
    saveLightsSettings(settings);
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

  const recordKey = `${settings.boardSize}x${settings.boardSize}`;
  const currentRecord = records[recordKey] ?? { bestTimeSeconds: null, bestMoves: null };

  const startGame = useCallback(async (size = settings.boardSize) => {
    await audioRef.current?.unlock();
    const puzzle = createPuzzle(size);
    setBoardSize(size);
    setBoard(puzzle.board);
    setInitialBoard(puzzle.board);
    setPar(puzzle.par);
    setMoves(0);
    setElapsedSeconds(0);
    setHintIndex(null);
    setHintsUsed(0);
    setStatusMessage("");
    setScreen("playing");
  }, [settings.boardSize]);

  const restartGame = useCallback(async () => {
    await startGame(settings.boardSize);
  }, [settings.boardSize, startGame]);

  /** Volta a fase atual ao estado inicial, sem zerar o relógio. */
  const resetPuzzle = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    setBoard(initialBoard);
    setMoves(0);
    setHintIndex(null);
  }, [initialBoard, screen]);

  const goToMenu = useCallback(() => {
    setScreen("menu");
  }, []);

  const openSettings = useCallback(() => {
    setScreen("settings");
  }, []);

  const closeSettings = useCallback(() => {
    setScreen("menu");
  }, []);

  const updateSettingsField = useCallback(<K extends keyof LightsSettings>(field: K, value: LightsSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const applyVictory = useCallback((result: LightsResult) => {
    setLastResult(result);
    saveLastLightsResult(result);
    // Partidas com dica não entram nos recordes.
    if (result.hintsUsed === 0) {
      setRecords((current) => {
        const key = `${result.boardSize}x${result.boardSize}`;
        const previous = current[key] ?? { bestTimeSeconds: null, bestMoves: null };
        const nextRecord: LightsRecord = {
          bestTimeSeconds:
            previous.bestTimeSeconds === null ? result.elapsedSeconds : Math.min(previous.bestTimeSeconds, result.elapsedSeconds),
          bestMoves: previous.bestMoves === null ? result.moves : Math.min(previous.bestMoves, result.moves),
        };
        const nextRecords = { ...current, [key]: nextRecord };
        saveLightsRecords(nextRecords);
        return nextRecords;
      });
    }
    if (settings.soundEnabled) {
      audioRef.current?.playVictory();
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(100);
    }
    setScreen("victory");
  }, [settings.soundEnabled]);

  const press = useCallback((index: number) => {
    if (screen !== "playing") {
      return;
    }

    const next = pressCell(board, boardSize, index);
    const nextMoves = moves + 1;
    setBoard(next);
    setMoves(nextMoves);
    setHintIndex(null);
    if (settings.soundEnabled) {
      audioRef.current?.playPress();
    }
    if (isBoardClear(next)) {
      applyVictory({ boardSize, elapsedSeconds, moves: nextMoves, par, hintsUsed });
    }
  }, [applyVictory, board, boardSize, elapsedSeconds, hintsUsed, moves, par, screen, settings.soundEnabled]);

  const showHint = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    const index = findHint(board, boardSize);
    if (index === null) {
      return;
    }
    if (hintIndex !== index) {
      setHintsUsed((current) => current + 1);
    }
    setHintIndex(index);
  }, [board, boardSize, hintIndex, screen]);

  const shareResult = useCallback(async (template: string, copiedMessage: string) => {
    const base = lastResult ?? { boardSize: settings.boardSize, elapsedSeconds, moves };
    const text = formatShareText(template, base);
    const url = typeof window !== "undefined" ? `${window.location.origin}/lights` : "";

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
  }, [elapsedSeconds, lastResult, moves, settings.boardSize]);

  const litCount = useMemo(() => countLit(board), [board]);

  return {
    settings,
    screen,
    board,
    boardSize,
    litCount,
    par,
    moves,
    elapsedSeconds,
    hintIndex,
    hintsUsed,
    currentRecord,
    statusMessage,
    startGame,
    restartGame,
    resetPuzzle,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    press,
    showHint,
    shareResult,
    lastResult,
  };
}
