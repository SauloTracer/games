"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createBoard,
  floodBoard,
  getLevel,
  getMoveLimit,
  getRegionDistances,
  getRegionSize,
  isBoardFlooded,
  randomSeed,
} from "@/components/flood/game/engine";
import type { FloodLevelId, FloodRecord, FloodResult, FloodScreen, FloodSettings } from "@/components/flood/game/types";
import { FloodAudioController } from "@/components/flood/services/audio";
import {
  defaultFloodSettings,
  emptyFloodRecord,
  loadFloodRecords,
  loadFloodSettings,
  loadLastFloodResult,
  saveFloodRecords,
  saveFloodSettings,
  saveLastFloodResult,
} from "@/components/flood/services/storage";

type Game = {
  seed: number;
  board: number[];
  moveLimit: number;
};

function newGame(levelId: FloodLevelId, seed = randomSeed()): Game {
  const level = getLevel(levelId);
  const board = createBoard(level.size, level.colors, seed);
  return { seed, board, moveLimit: getMoveLimit(board, level.size) };
}

export function useFloodGame() {
  const [settings, setSettings] = useState<FloodSettings>(defaultFloodSettings);
  const [screen, setScreen] = useState<FloodScreen>("menu");
  // Tabuleiro fixo até o mount, para o HTML do servidor bater com o do cliente.
  const [game, setGame] = useState<Game>(() => newGame(defaultFloodSettings.level, 1));
  const [board, setBoard] = useState<number[]>(game.board);
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [records, setRecords] = useState<Partial<Record<FloodLevelId, FloodRecord>>>({});
  const [lastResult, setLastResult] = useState<FloodResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  /** Partida encerrada (vitória ou jogadas esgotadas), antes mesmo de o aviso aparecer. */
  const [finished, setFinished] = useState(false);
  const audioRef = useRef<FloodAudioController | null>(null);

  const level = getLevel(settings.level);

  useEffect(() => {
    audioRef.current = new FloodAudioController();
    const loaded = loadFloodSettings();
    setSettings(loaded);
    const first = newGame(loaded.level);
    setGame(first);
    setBoard(first.board);
    setRecords(loadFloodRecords());
    setLastResult(loadLastFloodResult());
  }, []);

  useEffect(() => {
    saveFloodSettings(settings);
  }, [settings]);

  // O relógio só começa na primeira jogada.
  const clockRunning = screen === "playing" && moves > 0 && !finished;
  useEffect(() => {
    if (!clockRunning) {
      return;
    }
    const interval = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [clockRunning]);

  const currentRecord = records[settings.level] ?? emptyFloodRecord;

  const begin = useCallback(async (next: Game) => {
    await audioRef.current?.unlock();
    setGame(next);
    setBoard(next.board);
    setMoves(0);
    setElapsedSeconds(0);
    setStatusMessage("");
    setFinished(false);
    setScreen("playing");
  }, []);

  /** Novo tabuleiro sorteado no nível atual. */
  const startGame = useCallback(() => begin(newGame(settings.level)), [begin, settings.level]);

  /** Mesmo tabuleiro desde o começo. */
  const retryBoard = useCallback(() => begin(newGame(settings.level, game.seed)), [begin, game.seed, settings.level]);

  const goToMenu = useCallback(() => setScreen("menu"), []);
  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof FloodSettings>(field: K, value: FloodSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
    if (field === "level") {
      // Outro tamanho: o tabuleiro em andamento deixa de valer.
      const next = newGame(value as FloodLevelId);
      setGame(next);
      setBoard(next.board);
      setMoves(0);
      setElapsedSeconds(0);
    }
  }, []);

  const finish = useCallback(
    (won: boolean, finalMoves: number) => {
      const result: FloodResult = {
        level: settings.level,
        won,
        moves: finalMoves,
        moveLimit: game.moveLimit,
        elapsedSeconds,
      };
      setFinished(true);
      setLastResult(result);
      saveLastFloodResult(result);

      if (won) {
        setRecords((current) => {
          const previous = current[settings.level] ?? emptyFloodRecord;
          const nextRecord: FloodRecord = {
            bestMoves: previous.bestMoves === null ? finalMoves : Math.min(previous.bestMoves, finalMoves),
            bestTimeSeconds:
              previous.bestTimeSeconds === null ? elapsedSeconds : Math.min(previous.bestTimeSeconds, elapsedSeconds),
            wins: previous.wins + 1,
          };
          const nextRecords = { ...current, [settings.level]: nextRecord };
          saveFloodRecords(nextRecords);
          return nextRecords;
        });
      }

      if (settings.soundEnabled) {
        if (won) {
          audioRef.current?.playVictory();
        } else {
          audioRef.current?.playDefeat();
        }
      }
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(won ? 100 : [60, 60, 60]);
      }
      // Dá tempo de a última onda de cor aparecer antes do aviso.
      window.setTimeout(() => setScreen(won ? "victory" : "defeat"), settings.animationsEnabled ? 450 : 0);
    },
    [elapsedSeconds, game.moveLimit, settings.animationsEnabled, settings.level, settings.soundEnabled],
  );

  const pickColor = useCallback(
    (color: number) => {
      if (screen !== "playing" || color === board[0] || color >= level.colors) {
        return;
      }
      if (finished || moves >= game.moveLimit || isBoardFlooded(board)) {
        return;
      }

      const before = getRegionSize(board, level.size);
      const next = floodBoard(board, level.size, color);
      const gained = getRegionSize(next, level.size) - before;
      const nextMoves = moves + 1;
      setBoard(next);
      setMoves(nextMoves);

      if (settings.soundEnabled) {
        audioRef.current?.playMove(gained);
      }

      if (isBoardFlooded(next)) {
        finish(true, nextMoves);
      } else if (nextMoves >= game.moveLimit) {
        finish(false, nextMoves);
      }
    },
    [board, finish, finished, game.moveLimit, level.colors, level.size, moves, screen, settings.soundEnabled],
  );

  // Teclado: 1 a 7 escolhem a cor.
  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA")) {
        return;
      }
      const digit = Number(event.key);
      if (Number.isInteger(digit) && digit >= 1 && digit <= level.colors) {
        event.preventDefault();
        pickColor(digit - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [level.colors, pickColor, screen]);

  const shareResult = useCallback(
    async (template: string, copiedMessage: string) => {
      const base = lastResult ?? { level: settings.level, moves, moveLimit: game.moveLimit, elapsedSeconds, won: false };
      const baseLevel = getLevel(base.level);
      const text = template
        .replace("{size}", `${baseLevel.size}x${baseLevel.size}`)
        .replace("{moves}", String(base.moves))
        .replace("{limit}", String(base.moveLimit));
      const url = typeof window !== "undefined" ? window.location.href.split("#")[0] : "";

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
    [elapsedSeconds, game.moveLimit, lastResult, moves, settings.level],
  );

  const regionDistances = useMemo(() => getRegionDistances(board, level.size), [board, level.size]);
  const regionSize = useMemo(() => regionDistances.filter((distance) => distance >= 0).length, [regionDistances]);

  return {
    settings,
    level,
    screen,
    board,
    regionDistances,
    progress: regionSize / board.length,
    moves,
    moveLimit: game.moveLimit,
    elapsedSeconds,
    currentRecord,
    records,
    lastResult,
    statusMessage,
    startGame,
    retryBoard,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    pickColor,
    shareResult,
  };
}
