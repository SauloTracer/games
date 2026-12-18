"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chooseMove } from "@/components/reversi/game/ai";
import {
  applyMove,
  countDiscs,
  createInitialBoard,
  getValidMoves,
  nextTurn,
  opponent,
  winnerOf,
} from "@/components/reversi/game/engine";
import type {
  Board,
  Player,
  ReversiResult,
  ReversiScreen,
  ReversiSettings,
  ReversiSnapshot,
} from "@/components/reversi/game/types";
import { ReversiAudioController } from "@/components/reversi/services/audio";
import {
  defaultReversiSettings,
  emptyReversiRecord,
  loadLastReversiResult,
  loadReversiRecords,
  loadReversiSettings,
  saveLastReversiResult,
  saveReversiRecords,
  saveReversiSettings,
  type ReversiRecords,
} from "@/components/reversi/services/storage";

/** Pausa antes da jogada do computador, para dar tempo de ver a própria jogada. */
const CPU_DELAY_MS = 550;

export function useReversiGame() {
  const [settings, setSettings] = useState<ReversiSettings>(defaultReversiSettings);
  const [screen, setScreen] = useState<ReversiScreen>("menu");
  const [board, setBoard] = useState<Board>(createInitialBoard);
  const [turn, setTurn] = useState<Player | null>(1);
  const [lastMove, setLastMove] = useState<number | null>(null);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [history, setHistory] = useState<ReversiSnapshot[]>([]);
  const [human, setHuman] = useState<Player>(1);
  /** Quem acabou de passar a vez por não ter jogada (mostrado até a próxima jogada). */
  const [passed, setPassed] = useState<Player | null>(null);
  const [records, setRecords] = useState<ReversiRecords>({});
  const [lastResult, setLastResult] = useState<ReversiResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<ReversiAudioController | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    audioRef.current = new ReversiAudioController();
    setSettings(loadReversiSettings());
    setRecords(loadReversiRecords());
    setLastResult(loadLastReversiResult());
  }, []);

  const isCpuTurn = screen === "playing" && settings.mode === "cpu" && turn !== null && turn !== human;
  const validMoves = useMemo(() => (turn === null ? [] : getValidMoves(board, turn)), [board, turn]);
  const score = useMemo(() => countDiscs(board), [board]);
  const currentRecord = records[settings.difficulty] ?? emptyReversiRecord;

  const finishGame = useCallback((finalBoard: Board, humanColor: Player) => {
    const current = settingsRef.current;
    const { black, white } = countDiscs(finalBoard);
    const winner = winnerOf(finalBoard);
    const result: ReversiResult = {
      mode: current.mode,
      difficulty: current.difficulty,
      black,
      white,
      human: current.mode === "cpu" ? humanColor : null,
      winner,
    };
    setLastResult(result);
    saveLastReversiResult(result);

    if (current.mode === "cpu") {
      const margin = humanColor === 1 ? black - white : white - black;
      setRecords((all) => {
        const previous = all[current.difficulty] ?? emptyReversiRecord;
        const next = {
          wins: previous.wins + (winner === humanColor ? 1 : 0),
          losses: previous.losses + (winner !== 0 && winner !== humanColor ? 1 : 0),
          draws: previous.draws + (winner === 0 ? 1 : 0),
          bestMargin:
            winner === humanColor ? Math.max(previous.bestMargin ?? 0, margin) : previous.bestMargin,
        };
        const updated = { ...all, [current.difficulty]: next };
        saveReversiRecords(updated);
        return updated;
      });
    }

    if (current.soundEnabled) {
      const humanLost = current.mode === "cpu" && winner !== 0 && winner !== humanColor;
      if (humanLost) audioRef.current?.playLose();
      else audioRef.current?.playWin();
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(100);
    }
    setScreen("finished");
  }, []);

  /** Joga em `index` pela cor da vez; ignora jogadas inválidas. */
  const play = useCallback(
    (index: number, by: Player) => {
      const result = applyMove(board, index, by);
      if (!result) {
        return false;
      }
      setHistory((current) => [...current, { board, turn: by, lastMove, flipped }]);
      setBoard(result.board);
      setLastMove(index);
      setFlipped(result.flipped);

      const after = nextTurn(result.board, by);
      setTurn(after.turn);
      setPassed(after.passed ? opponent(by) : null);

      if (settingsRef.current.soundEnabled) {
        audioRef.current?.playMove(result.flipped.length);
        if (after.passed) {
          window.setTimeout(() => audioRef.current?.playPass(), 180);
        }
      }
      if (after.turn === null) {
        window.setTimeout(() => finishGame(result.board, human), 650);
      }
      return true;
    },
    [board, finishGame, flipped, human, lastMove],
  );

  const playHuman = useCallback(
    (index: number) => {
      if (screen !== "playing" || turn === null || isCpuTurn) {
        return;
      }
      play(index, turn);
    },
    [isCpuTurn, play, screen, turn],
  );

  useEffect(() => {
    if (!isCpuTurn || turn === null) {
      return;
    }
    const timer = window.setTimeout(() => {
      const move = chooseMove(board, turn, settings.difficulty);
      if (move !== null) {
        play(move, turn);
      }
    }, CPU_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [board, isCpuTurn, play, settings.difficulty, turn]);

  const startGame = useCallback(async () => {
    await audioRef.current?.unlock();
    const current = settingsRef.current;
    const humanColor: Player =
      current.color === "white" ? 2 : current.color === "random" ? (Math.random() < 0.5 ? 1 : 2) : 1;
    setHuman(humanColor);
    setBoard(createInitialBoard());
    setTurn(1);
    setLastMove(null);
    setFlipped([]);
    setHistory([]);
    setPassed(null);
    setStatusMessage("");
    setScreen("playing");
  }, []);

  /** Desfaz a última jogada; contra o computador volta até a última vez do jogador. */
  const undo = useCallback(() => {
    if (screen !== "playing" || turn === null || history.length === 0) {
      return;
    }
    let target = history.length - 1;
    if (settings.mode === "cpu") {
      while (target >= 0 && history[target].turn !== human) {
        target -= 1;
      }
      if (target < 0) {
        return;
      }
    }
    const snapshot = history[target];
    setHistory(history.slice(0, target));
    setBoard(snapshot.board);
    setTurn(snapshot.turn);
    setLastMove(snapshot.lastMove);
    setFlipped(snapshot.flipped);
    setPassed(null);
  }, [history, human, screen, settings.mode, turn]);

  const canUndo =
    screen === "playing" &&
    turn !== null &&
    !isCpuTurn &&
    (settings.mode === "local" ? history.length > 0 : history.some((snapshot) => snapshot.turn === human));

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof ReversiSettings>(field: K, value: ReversiSettings[K]) => {
    // Salva só quando o jogador muda algo, para nunca sobrescrever o que estava guardado com o padrão.
    setSettings((current) => {
      const next = { ...current, [field]: value };
      saveReversiSettings(next);
      return next;
    });
  }, []);

  const shareResult = useCallback(async (text: string, copiedMessage: string) => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/reversi` : "";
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
  }, []);

  return {
    settings,
    screen,
    board,
    turn,
    human,
    lastMove,
    flipped,
    passed,
    validMoves,
    score,
    isCpuTurn,
    canUndo,
    moveCount: history.length,
    currentRecord,
    records,
    lastResult,
    statusMessage,
    startGame,
    playHuman,
    undo,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    shareResult,
  };
}
