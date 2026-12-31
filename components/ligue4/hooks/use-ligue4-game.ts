"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  chooseCpuColumn,
  createEmptyBoard,
  dropPiece,
  findOutcome,
  isBoardFull,
  other,
} from "@/components/ligue4/game/engine";
import type {
  Board,
  Ligue4Record,
  Ligue4Result,
  Ligue4Screen,
  Ligue4Settings,
  Player,
} from "@/components/ligue4/game/types";
import { Ligue4AudioController } from "@/components/ligue4/services/audio";
import {
  defaultLigue4Settings,
  emptyLigue4Record,
  loadLastLigue4Result,
  loadLigue4Records,
  loadLigue4Settings,
  saveLastLigue4Result,
  saveLigue4Records,
  saveLigue4Settings,
  type Ligue4Records,
} from "@/components/ligue4/services/storage";

/** Pausa antes da jogada do computador, para a peça do jogador terminar de cair. */
const CPU_DELAY_MS = 450;

type Move = { column: number; index: number; player: Player };

export function useLigue4Game() {
  const [settings, setSettings] = useState<Ligue4Settings>(defaultLigue4Settings);
  const [screen, setScreen] = useState<Ligue4Screen>("menu");
  const [board, setBoard] = useState<Board>(createEmptyBoard);
  const [history, setHistory] = useState<Move[]>([]);
  const [turn, setTurn] = useState<Player>(1);
  /** No modo contra o computador, qual cor é do humano (1 sempre começa). */
  const [humanPlayer, setHumanPlayer] = useState<Player>(1);
  const [winLine, setWinLine] = useState<number[]>([]);
  const [winner, setWinner] = useState<Player | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [records, setRecords] = useState<Ligue4Records>({});
  const [lastResult, setLastResult] = useState<Ligue4Result | null>(null);
  /** Placar da sessão no modo 2 jogadores (não fica salvo). */
  const [localScore, setLocalScore] = useState({ p1: 0, p2: 0, draws: 0 });
  const [statusMessage, setStatusMessage] = useState("");
  const gamesStartedRef = useRef(0);
  const audioRef = useRef<Ligue4AudioController | null>(null);

  useEffect(() => {
    audioRef.current = new Ligue4AudioController();
    setSettings(loadLigue4Settings());
    setRecords(loadLigue4Records());
    setLastResult(loadLastLigue4Result());
  }, []);

  useEffect(() => {
    saveLigue4Settings(settings);
  }, [settings]);

  const vsCpu = settings.mode === "cpu";
  const cpuPlayer = other(humanPlayer);
  const gameOver = winner !== null || isDraw;
  const cpuThinking = screen === "playing" && vsCpu && !gameOver && turn === cpuPlayer;
  const currentRecord: Ligue4Record = records[settings.difficulty] ?? emptyLigue4Record;

  const startGame = useCallback(async () => {
    await audioRef.current?.unlock();
    const gameNumber = gamesStartedRef.current;
    gamesStartedRef.current += 1;
    const humanStarts =
      settings.starter === "player" ? true : settings.starter === "cpu" ? false : gameNumber % 2 === 0;
    setHumanPlayer(humanStarts ? 1 : 2);
    setBoard(createEmptyBoard());
    setHistory([]);
    setTurn(1);
    setWinLine([]);
    setWinner(null);
    setIsDraw(false);
    setStatusMessage("");
    setScreen("playing");
  }, [settings.starter]);

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);
  const closeResult = useCallback(() => setScreen("playing"), []);

  const updateSettingsField = useCallback(<K extends keyof Ligue4Settings>(field: K, value: Ligue4Settings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const finishGame = useCallback(
    (finalBoard: Board, gameWinner: Player | null, moves: number) => {
      let outcome: Ligue4Result["outcome"];
      if (vsCpu) {
        outcome = gameWinner === null ? "draw" : gameWinner === humanPlayer ? "win" : "loss";
        const humanPieces = finalBoard.filter((cell) => cell === humanPlayer).length;
        setRecords((current) => {
          const previous = current[settings.difficulty] ?? emptyLigue4Record;
          const streak = outcome === "win" ? previous.streak + 1 : outcome === "loss" ? 0 : previous.streak;
          const next: Ligue4Record = {
            wins: previous.wins + (outcome === "win" ? 1 : 0),
            losses: previous.losses + (outcome === "loss" ? 1 : 0),
            draws: previous.draws + (outcome === "draw" ? 1 : 0),
            streak,
            bestStreak: Math.max(previous.bestStreak, streak),
            fastestWin:
              outcome === "win"
                ? previous.fastestWin === null
                  ? humanPieces
                  : Math.min(previous.fastestWin, humanPieces)
                : previous.fastestWin,
          };
          const nextRecords = { ...current, [settings.difficulty]: next };
          saveLigue4Records(nextRecords);
          return nextRecords;
        });
      } else {
        outcome = gameWinner === null ? "draw" : gameWinner === 1 ? "p1" : "p2";
        setLocalScore((current) => ({
          p1: current.p1 + (gameWinner === 1 ? 1 : 0),
          p2: current.p2 + (gameWinner === 2 ? 1 : 0),
          draws: current.draws + (gameWinner === null ? 1 : 0),
        }));
      }

      const result: Ligue4Result = { mode: settings.mode, difficulty: settings.difficulty, outcome, moves };
      setLastResult(result);
      saveLastLigue4Result(result);

      if (settings.soundEnabled) {
        if (outcome === "loss") audioRef.current?.playDefeat();
        else audioRef.current?.playVictory();
      }
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(100);
      }
      // Dá tempo de ver a linha vencedora antes do resumo.
      window.setTimeout(() => setScreen((current) => (current === "playing" ? "over" : current)), 900);
    },
    [humanPlayer, settings.difficulty, settings.mode, settings.soundEnabled, vsCpu],
  );

  const playColumn = useCallback(
    (column: number, player: Player) => {
      const drop = dropPiece(board, column, player);
      if (!drop) {
        return false;
      }
      const nextHistory = [...history, { column, index: drop.index, player }];
      setBoard(drop.board);
      setHistory(nextHistory);
      if (settings.soundEnabled) {
        audioRef.current?.playDrop(player);
      }
      const outcome = findOutcome(drop.board);
      if (outcome.winner) {
        setWinner(outcome.winner);
        setWinLine(outcome.line);
        finishGame(drop.board, outcome.winner, nextHistory.length);
      } else if (isBoardFull(drop.board)) {
        setIsDraw(true);
        finishGame(drop.board, null, nextHistory.length);
      } else {
        setTurn(other(player));
      }
      return true;
    },
    [board, finishGame, history, settings.soundEnabled],
  );

  /** Jogada do humano (clique, toque ou teclado). */
  const play = useCallback(
    (column: number) => {
      if (screen !== "playing" || gameOver || cpuThinking) {
        return;
      }
      playColumn(column, turn);
    },
    [cpuThinking, gameOver, playColumn, screen, turn],
  );

  // Vez do computador.
  useEffect(() => {
    if (!cpuThinking) {
      return;
    }
    const timer = window.setTimeout(() => {
      playColumn(chooseCpuColumn(board, cpuPlayer, settings.difficulty), cpuPlayer);
    }, CPU_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [board, cpuPlayer, cpuThinking, playColumn, settings.difficulty]);

  /** Desfaz a última jogada; contra o computador, volta até a última jogada sua. */
  const undo = useCallback(() => {
    if (screen !== "playing" || gameOver || !history.length) {
      return;
    }
    let steps = 1;
    if (vsCpu) {
      const lastHuman = history.map((move) => move.player).lastIndexOf(humanPlayer);
      if (lastHuman < 0) {
        return;
      }
      steps = history.length - lastHuman;
    }
    const kept = history.slice(0, history.length - steps);
    const nextBoard = createEmptyBoard();
    kept.forEach((move) => {
      nextBoard[move.index] = move.player;
    });
    setBoard(nextBoard);
    setHistory(kept);
    setTurn(kept.length % 2 === 0 ? 1 : 2);
  }, [gameOver, history, humanPlayer, screen, vsCpu]);

  const canUndo =
    screen === "playing" &&
    !gameOver &&
    !cpuThinking &&
    (vsCpu ? history.some((move) => move.player === humanPlayer) : history.length > 0);

  const shareResult = useCallback(
    async (text: string, copiedMessage: string) => {
      const url = typeof window !== "undefined" ? `${window.location.origin}/four-in-a-row` : "";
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
    [],
  );

  const lastMoveIndex = history.length ? history[history.length - 1].index : -1;
  const winSet = useMemo(() => new Set(winLine), [winLine]);

  return {
    settings,
    screen,
    board,
    turn,
    humanPlayer,
    cpuPlayer,
    vsCpu,
    cpuThinking,
    winner,
    isDraw,
    gameOver,
    winSet,
    lastMoveIndex,
    moves: history.length,
    currentRecord,
    localScore,
    lastResult,
    statusMessage,
    canUndo,
    startGame,
    goToMenu,
    openSettings,
    closeSettings,
    closeResult,
    updateSettingsField,
    play,
    undo,
    shareResult,
  };
}
