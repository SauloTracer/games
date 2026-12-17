"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { countFlags, createBoard, reveal, toggleFlag } from "@/components/minesweeper/game/engine";
import type {
  MinesweeperBoard,
  MinesweeperDifficulty,
  MinesweeperRecord,
  MinesweeperResult,
  MinesweeperScreen,
  MinesweeperSettings,
  MinesweeperTool,
} from "@/components/minesweeper/game/types";
import { MinesweeperAudioController } from "@/components/minesweeper/services/audio";
import {
  defaultMinesweeperSettings,
  emptyMinesweeperRecord,
  loadLastMinesweeperResult,
  loadMinesweeperRecords,
  loadMinesweeperSettings,
  saveLastMinesweeperResult,
  saveMinesweeperRecords,
  saveMinesweeperSettings,
} from "@/components/minesweeper/services/storage";

/** Abaixo desta largura o tabuleiro Difícil fica em pé (30 linhas x 16 colunas). */
const PORTRAIT_QUERY = "(max-width: 639px)";

function isPortrait() {
  return typeof window !== "undefined" && window.matchMedia(PORTRAIT_QUERY).matches;
}

export function useMinesweeperGame() {
  const [settings, setSettings] = useState<MinesweeperSettings>(defaultMinesweeperSettings);
  const [screen, setScreen] = useState<MinesweeperScreen>("menu");
  const [board, setBoard] = useState<MinesweeperBoard>(() => createBoard(defaultMinesweeperSettings.difficulty));
  const [tool, setTool] = useState<MinesweeperTool>("reveal");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [records, setRecords] = useState<Partial<Record<MinesweeperDifficulty, MinesweeperRecord>>>({});
  const [lastResult, setLastResult] = useState<MinesweeperResult | null>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [loaded, setLoaded] = useState(false);
  const audioRef = useRef<MinesweeperAudioController | null>(null);
  const boardRef = useRef(board);
  const elapsedRef = useRef(0);
  boardRef.current = board;
  elapsedRef.current = elapsedSeconds;

  useEffect(() => {
    audioRef.current = new MinesweeperAudioController();
    const loadedSettings = loadMinesweeperSettings();
    setSettings(loadedSettings);
    setBoard(createBoard(loadedSettings.difficulty, isPortrait()));
    setRecords(loadMinesweeperRecords());
    setLastResult(loadLastMinesweeperResult());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      saveMinesweeperSettings(settings);
    }
  }, [loaded, settings]);

  // O relógio só corre depois do primeiro clique (quando as minas são sorteadas).
  const timerRunning = screen === "playing" && board.minesPlaced;
  useEffect(() => {
    if (!timerRunning) {
      return;
    }
    const interval = window.setInterval(() => {
      setElapsedSeconds((current) => Math.min(current + 1, 999 * 60));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const currentRecord = records[settings.difficulty] ?? emptyMinesweeperRecord;
  const flags = countFlags(board);
  const minesLeft = board.mines - flags;

  const vibrate = useCallback(
    (pattern: number | number[]) => {
      if (settings.vibrationEnabled && typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(pattern);
      }
    },
    [settings.vibrationEnabled],
  );

  const startGame = useCallback(
    async (difficulty: MinesweeperDifficulty = settings.difficulty) => {
      await audioRef.current?.unlock();
      if (difficulty !== settings.difficulty) {
        setSettings((current) => ({ ...current, difficulty }));
      }
      setBoard(createBoard(difficulty, isPortrait()));
      setElapsedSeconds(0);
      setTool("reveal");
      setOverlayOpen(false);
      setStatusMessage("");
      setScreen("playing");
    },
    [settings.difficulty],
  );

  const restartGame = useCallback(async () => {
    await startGame(settings.difficulty);
  }, [settings.difficulty, startGame]);

  const goToMenu = useCallback(() => {
    setOverlayOpen(false);
    setScreen("menu");
  }, []);

  const openSettings = useCallback(() => {
    setOverlayOpen(false);
    setScreen("settings");
  }, []);

  const closeSettings = useCallback(() => {
    setScreen("menu");
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlayOpen(false);
  }, []);

  const updateSettingsField = useCallback(<K extends keyof MinesweeperSettings>(field: K, value: MinesweeperSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const finishGame = useCallback(
    (won: boolean, difficulty: MinesweeperDifficulty) => {
      const seconds = elapsedRef.current;
      const result: MinesweeperResult = { difficulty, elapsedSeconds: seconds, won };
      setLastResult(result);
      saveLastMinesweeperResult(result);
      setRecords((current) => {
        const previous = current[difficulty] ?? emptyMinesweeperRecord;
        const nextRecord: MinesweeperRecord = {
          played: previous.played + 1,
          wins: previous.wins + (won ? 1 : 0),
          bestTimeSeconds: won
            ? previous.bestTimeSeconds === null
              ? seconds
              : Math.min(previous.bestTimeSeconds, seconds)
            : previous.bestTimeSeconds,
        };
        const nextRecords = { ...current, [difficulty]: nextRecord };
        saveMinesweeperRecords(nextRecords);
        return nextRecords;
      });
      if (settings.soundEnabled) {
        if (won) {
          audioRef.current?.playVictory();
        } else {
          audioRef.current?.playExplosion();
        }
      }
      vibrate(won ? 100 : [80, 60, 160]);
      setScreen(won ? "victory" : "defeat");
      // Um instante para o jogador ver o tabuleiro final antes do resumo.
      window.setTimeout(() => setOverlayOpen(true), won ? 350 : 700);
    },
    [settings.soundEnabled, vibrate],
  );

  const flagCell = useCallback(
    (index: number) => {
      if (screen !== "playing") {
        return;
      }
      const next = toggleFlag(boardRef.current, index);
      if (!next) {
        return;
      }
      setBoard(next);
      if (settings.soundEnabled) {
        audioRef.current?.playFlag();
      }
      vibrate(25);
    },
    [screen, settings.soundEnabled, vibrate],
  );

  const revealCell = useCallback(
    (index: number) => {
      if (screen !== "playing") {
        return;
      }
      const { board: next, outcome } = reveal(boardRef.current, index);
      if (outcome === "none") {
        return;
      }
      setBoard(next);
      if (outcome === "safe") {
        if (settings.soundEnabled) {
          audioRef.current?.playReveal();
        }
        return;
      }
      finishGame(outcome === "won", settings.difficulty);
    },
    [finishGame, screen, settings.difficulty, settings.soundEnabled],
  );

  /** Ação principal (clique/toque), conforme a ferramenta escolhida. Casas abertas sempre fazem o acorde. */
  const pressCell = useCallback(
    (index: number) => {
      const cell = boardRef.current.cells[index];
      if (tool === "flag" && cell && !cell.revealed) {
        flagCell(index);
        return;
      }
      revealCell(index);
    },
    [flagCell, revealCell, tool],
  );

  /** Ação secundária (botão direito, toque longo, tecla F): o contrário da ferramenta atual. */
  const altPressCell = useCallback(
    (index: number) => {
      const cell = boardRef.current.cells[index];
      if (!cell) {
        return;
      }
      if (cell.revealed) {
        revealCell(index);
        return;
      }
      if (tool === "flag") {
        revealCell(index);
      } else {
        flagCell(index);
      }
    },
    [flagCell, revealCell, tool],
  );

  const shareResult = useCallback(
    async (templates: { won: string; lost: string; difficultyLabel: (difficulty: MinesweeperDifficulty) => string }, copiedMessage: string) => {
      const base = lastResult ?? { difficulty: settings.difficulty, elapsedSeconds, won: false };
      const template = base.won ? templates.won : templates.lost;
      const text = template
        .replace("{difficulty}", templates.difficultyLabel(base.difficulty))
        .replace("{time}", `${base.elapsedSeconds}s`);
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
    [elapsedSeconds, lastResult, settings.difficulty],
  );

  return {
    settings,
    screen,
    board,
    tool,
    setTool,
    elapsedSeconds,
    minesLeft,
    currentRecord,
    records,
    lastResult,
    overlayOpen,
    statusMessage,
    startGame,
    restartGame,
    goToMenu,
    openSettings,
    closeSettings,
    closeOverlay,
    updateSettingsField,
    pressCell,
    altPressCell,
    shareResult,
  };
}
