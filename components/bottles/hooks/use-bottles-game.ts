"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createLevel, hasUsefulMove, isComplete, isWon, pour, pourAmount } from "@/components/bottles/game/engine";
import { solve, stateKey } from "@/components/bottles/game/solver";
import type {
  Bottle,
  BottlesDifficulty,
  BottlesProgress,
  BottlesResult,
  BottlesSave,
  BottlesScreen,
  BottlesSettings,
  Pour,
} from "@/components/bottles/game/types";
import { BottlesAudioController } from "@/components/bottles/services/audio";
import {
  defaultBottlesSettings,
  emptyBottlesProgress,
  loadBottlesProgress,
  loadBottlesSave,
  loadBottlesSettings,
  saveBottlesProgress,
  saveBottlesSave,
  saveBottlesSettings,
} from "@/components/bottles/services/storage";

/** Tempo até o líquido começar a cair e duração de cada unidade (batem com bottles-board.tsx). */
export const POUR_DELAY_MS = 240;
export const UNIT_MS = 90;

type Game = {
  difficulty: BottlesDifficulty;
  level: number;
  /** Posições desde o começo da fase; a última é a atual. */
  states: Bottle[][];
  pours: Pour[];
  extra: boolean;
};

export type PourEvent = Pour & { id: number; amount: number };
export type Hint = { type: "move"; move: Pour } | { type: "undo"; count: number } | null;

function startGameState(difficulty: BottlesDifficulty, level: number): Game {
  return { difficulty, level, states: [createLevel(difficulty, level)], pours: [], extra: false };
}

function restoreGame(save: BottlesSave): Game | null {
  const game = startGameState(save.difficulty, save.level);
  if (save.extra) game.states = [[...game.states[0], []]];
  for (const [from, to] of save.pours) {
    const current = game.states[game.states.length - 1];
    if (!pourAmount(current, from, to)) return null;
    game.states.push(pour(current, from, to));
    game.pours.push({ from, to });
  }
  game.extra = save.extra;
  return isWon(game.states[game.states.length - 1]) ? null : game;
}

/** Primeira fase ainda não concluída; é também a última liberada. */
export function nextLevel(progress: BottlesProgress, difficulty: BottlesDifficulty) {
  let level = 1;
  while (String(level) in progress[difficulty]) level += 1;
  return level;
}

export function useBottlesGame() {
  const [settings, setSettings] = useState<BottlesSettings>(defaultBottlesSettings);
  const [progress, setProgress] = useState<BottlesProgress>(emptyBottlesProgress);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<BottlesScreen>("menu");
  const [menuLevel, setMenuLevel] = useState(1);
  const [game, setGame] = useState<Game | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [hint, setHint] = useState<Hint>(null);
  const [pourEvent, setPourEvent] = useState<PourEvent | null>(null);
  const [refused, setRefused] = useState<{ bottle: number; id: number } | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [lastResult, setLastResult] = useState<BottlesResult | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<BottlesAudioController | null>(null);
  const eventIdRef = useRef(0);
  const victoryTimerRef = useRef<number | undefined>(undefined);
  /** Caminho da última dica: seguir as dicas não muda de plano a cada jogada. */
  const planRef = useRef(new Map<string, number>());

  const bottles = game ? game.states[game.states.length - 1] : null;
  const won = bottles ? isWon(bottles) : false;
  const moves = game?.pours.length ?? 0;
  const unlocked = useMemo(() => nextLevel(progress, settings.difficulty), [progress, settings.difficulty]);

  useEffect(() => {
    audioRef.current = new BottlesAudioController();
    const loadedSettings = loadBottlesSettings();
    const loadedProgress = loadBottlesProgress();
    setSettings(loadedSettings);
    setProgress(loadedProgress);
    setMenuLevel(nextLevel(loadedProgress, loadedSettings.difficulty));
    const save = loadBottlesSave();
    const restored = save ? restoreGame(save) : null;
    if (save && restored) {
      setGame(restored);
      setElapsedSeconds(save.elapsedSeconds);
    }
    setLoaded(true);
    return () => window.clearTimeout(victoryTimerRef.current);
  }, []);

  useEffect(() => {
    if (loaded) saveBottlesSettings(settings);
  }, [loaded, settings]);

  useEffect(() => {
    if (!loaded) return;
    saveBottlesSave(
      game && game.pours.length && !won
        ? {
            difficulty: game.difficulty,
            level: game.level,
            pours: game.pours.map(({ from, to }) => [from, to]),
            extra: game.extra,
            elapsedSeconds,
          }
        : null,
    );
  }, [elapsedSeconds, game, loaded, won]);

  // O relógio só começa na primeira jogada.
  const clockRunning = screen === "playing" && moves > 0 && !won;
  useEffect(() => {
    if (!clockRunning) return;
    const interval = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [clockRunning]);

  const clearTurn = useCallback(() => {
    setSelected(null);
    setHint(null);
    setRefused(null);
    setStatusMessage("");
  }, []);

  const startLevel = useCallback(
    (difficulty: BottlesDifficulty, level: number) => {
      void audioRef.current?.unlock();
      window.clearTimeout(victoryTimerRef.current);
      clearTurn();
      setPourEvent(null);
      setGame(startGameState(difficulty, level));
      setElapsedSeconds(0);
      setMenuLevel(level);
      setScreen("playing");
    },
    [clearTurn],
  );

  const inProgress = game !== null && moves > 0 && !won;

  const resume = useCallback(() => {
    void audioRef.current?.unlock();
    clearTurn();
    setPourEvent(null);
    // A partida retomada pode ser de outro nível que não o marcado no menu.
    if (game) setSettings((current) => ({ ...current, difficulty: game.difficulty }));
    setScreen("playing");
  }, [clearTurn, game]);

  const restart = useCallback(() => {
    if (game) startLevel(game.difficulty, game.level);
  }, [game, startLevel]);

  const playNext = useCallback(() => {
    if (game) startLevel(game.difficulty, game.level + 1);
  }, [game, startLevel]);

  const goToMenu = useCallback(() => {
    window.clearTimeout(victoryTimerRef.current);
    clearTurn();
    setMenuLevel(unlocked);
    setScreen("menu");
  }, [clearTurn, unlocked]);

  const openSettings = useCallback(() => {
    window.clearTimeout(victoryTimerRef.current);
    clearTurn();
    setScreen("settings");
  }, [clearTurn]);

  /** Volta para a partida em andamento, a não ser que o nível tenha mudado. */
  const closeSettings = useCallback(() => {
    if (inProgress && game.difficulty === settings.difficulty) {
      resume();
    } else {
      goToMenu();
    }
  }, [game, goToMenu, inProgress, resume, settings.difficulty]);

  const updateSettingsField = useCallback(
    <K extends keyof BottlesSettings>(field: K, value: BottlesSettings[K]) => {
      setSettings((current) => ({ ...current, [field]: value }));
      if (field === "difficulty") setMenuLevel(nextLevel(progress, value as BottlesDifficulty));
    },
    [progress],
  );

  const finish = useCallback(
    (finished: Game, wait: number) => {
      const key = String(finished.level);
      const total = finished.pours.length;
      const previous = progress[finished.difficulty][key];
      // Com a garrafa extra a fase conta como concluída, mas não vale recorde.
      const best = finished.extra ? (previous ?? null) : Math.min(previous ?? Infinity, total);
      const next = { ...progress, [finished.difficulty]: { ...progress[finished.difficulty], [key]: best } };
      setProgress(next);
      saveBottlesProgress(next);
      setLastResult({
        difficulty: finished.difficulty,
        level: finished.level,
        moves: total,
        elapsedSeconds,
        extra: finished.extra,
        newRecord: !finished.extra && typeof previous === "number" && total < previous,
      });
      victoryTimerRef.current = window.setTimeout(() => {
        if (settings.soundEnabled) audioRef.current?.playVictory();
        navigator.vibrate?.(100);
        setScreen("victory");
      }, wait);
    },
    [elapsedSeconds, progress, settings.soundEnabled],
  );

  const tapBottle = useCallback(
    (index: number) => {
      if (screen !== "playing" || !game || !bottles || won) return;
      setHint(null);
      setStatusMessage("");
      if (selected === index) {
        setSelected(null);
        return;
      }
      const amount = selected === null ? 0 : pourAmount(bottles, selected, index);
      if (selected !== null && amount) {
        const next = pour(bottles, selected, index);
        const nextGame: Game = {
          ...game,
          states: [...game.states, next],
          pours: [...game.pours, { from: selected, to: index }],
        };
        eventIdRef.current += 1;
        setPourEvent({ id: eventIdRef.current, from: selected, to: index, amount });
        setGame(nextGame);
        setSelected(null);
        const delay = settings.animationsEnabled ? POUR_DELAY_MS : 0;
        if (settings.soundEnabled) {
          audioRef.current?.playPour(amount, bottles[index].length, delay);
          if (isComplete(next[index])) audioRef.current?.playComplete(delay + amount * UNIT_MS + 60);
        }
        if (isWon(next)) finish(nextGame, settings.animationsEnabled ? 1100 : 250);
        return;
      }
      if (bottles[index].length && !isComplete(bottles[index])) {
        // Não dá para despejar ali: a garrafa tocada passa a ser a escolhida.
        setSelected(index);
        if (settings.soundEnabled) audioRef.current?.playSelect();
        return;
      }
      eventIdRef.current += 1;
      setRefused({ bottle: index, id: eventIdRef.current });
    },
    [bottles, finish, game, screen, selected, settings.animationsEnabled, settings.soundEnabled, won],
  );

  const canUndo = screen === "playing" && moves > 0 && !won;
  const undo = useCallback(() => {
    if (!canUndo) return;
    clearTurn();
    setPourEvent(null);
    setGame((current) => current && { ...current, states: current.states.slice(0, -1), pours: current.pours.slice(0, -1) });
  }, [canUndo, clearTurn]);

  const canAddBottle = screen === "playing" && game !== null && !game.extra && !won;
  const addBottle = useCallback(() => {
    if (!canAddBottle) return;
    clearTurn();
    setPourEvent(null);
    // Entra em todas as posições, para o desfazer não tirar a garrafa.
    setGame((current) => current && { ...current, extra: true, states: current.states.map((state) => [...state, []]) });
  }, [canAddBottle, clearTurn]);

  const showHint = useCallback(() => {
    if (screen !== "playing" || !game || !bottles || won) return;
    clearTurn();

    const key = stateKey(bottles);
    if (!planRef.current.has(key)) {
      const path = solve(bottles);
      if (!path) {
        // Se uma posição tem solução, todas as anteriores também têm: busca binária pela última boa.
        let good = 0;
        let bad = game.states.length - 1;
        while (bad - good > 1) {
          const middle = (good + bad) >> 1;
          if (solve(game.states[middle])) good = middle;
          else bad = middle;
        }
        setHint({ type: "undo", count: game.states.length - 1 - good });
        return;
      }
      planRef.current = new Map();
      let state = bottles;
      path.forEach((move, index) => {
        planRef.current.set(stateKey(state), path.length - index);
        state = pour(state, move.from, move.to);
      });
      planRef.current.set(stateKey(state), 0);
    }

    // A próxima jogada é a que leva à posição seguinte do plano, qualquer que seja a ordem das garrafas.
    const left = planRef.current.get(key) ?? 0;
    for (let from = 0; from < bottles.length; from += 1) {
      for (let to = 0; to < bottles.length; to += 1) {
        if (pourAmount(bottles, from, to) && planRef.current.get(stateKey(pour(bottles, from, to))) === left - 1) {
          setHint({ type: "move", move: { from, to } });
          return;
        }
      }
    }
  }, [bottles, clearTurn, game, screen, won]);

  useEffect(() => {
    if (screen !== "playing") return;
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (event.altKey || ((event.ctrlKey || event.metaKey) && key !== "z")) return;
      if (key === "u" || key === "z") {
        event.preventDefault();
        undo();
      } else if (key === "h") {
        showHint();
      } else if (key === "escape") {
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, showHint, undo]);

  const shareResult = useCallback(async (text: string, copiedMessage: string) => {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setStatusMessage(copiedMessage);
      }
    } catch {
      // Compartilhamento cancelado ou bloqueado: nada a fazer.
    }
  }, []);

  return {
    settings,
    progress,
    screen,
    menuLevel,
    setMenuLevel,
    unlocked,
    game,
    bottles,
    moves,
    won,
    inProgress,
    stuck: screen === "playing" && bottles !== null && !won && !hasUsefulMove(bottles),
    selected,
    hint,
    pourEvent,
    refused,
    elapsedSeconds,
    lastResult,
    statusMessage,
    canUndo,
    canAddBottle,
    startLevel,
    resume,
    restart,
    playNext,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    tapBottle,
    undo,
    addBottle,
    showHint,
    shareResult,
  };
}
