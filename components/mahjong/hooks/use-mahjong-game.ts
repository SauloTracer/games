"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { availablePairs, createDeal, freeTileIds, reshuffle, suggestPair } from "@/components/mahjong/game/engine";
import { MAHJONG_LAYOUTS } from "@/components/mahjong/game/layouts";
import type {
  MahjongLayoutId,
  MahjongRecord,
  MahjongResult,
  MahjongScreen,
  MahjongSettings,
  MahjongTile,
} from "@/components/mahjong/game/types";
import { MahjongAudioController } from "@/components/mahjong/services/audio";
import {
  defaultMahjongSettings,
  emptyMahjongRecord,
  loadLastMahjongResult,
  loadMahjongRecords,
  loadMahjongSettings,
  saveLastMahjongResult,
  saveMahjongRecords,
  saveMahjongSettings,
} from "@/components/mahjong/services/storage";

/** Mensagens de status que a tela traduz. */
export type MahjongNotice = "blocked" | "noMoves" | "noSolution" | "stuck" | "shuffled" | "copied" | null;

const HINT_MS = 2200;

export function useMahjongGame() {
  const [settings, setSettings] = useState<MahjongSettings>(defaultMahjongSettings);
  const [screen, setScreen] = useState<MahjongScreen>("menu");
  const [tiles, setTiles] = useState<MahjongTile[]>([]);
  const [history, setHistory] = useState<MahjongTile[][]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hintIds, setHintIds] = useState<number[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [shuffles, setShuffles] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [notice, setNotice] = useState<MahjongNotice>(null);
  const [records, setRecords] = useState<Partial<Record<MahjongLayoutId, MahjongRecord>>>({});
  const [lastResult, setLastResult] = useState<MahjongResult | null>(null);
  const [totalTiles, setTotalTiles] = useState(0);
  const audioRef = useRef<MahjongAudioController | null>(null);
  const hintTimerRef = useRef<number | undefined>(undefined);
  const loadedRef = useRef(false);

  useEffect(() => {
    audioRef.current = new MahjongAudioController();
    setSettings(loadMahjongSettings());
    setRecords(loadMahjongRecords());
    setLastResult(loadLastMahjongResult());
    loadedRef.current = true;
    return () => window.clearTimeout(hintTimerRef.current);
  }, []);

  useEffect(() => {
    if (loadedRef.current) {
      saveMahjongSettings(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const interval = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  const freeIds = useMemo(() => freeTileIds(tiles), [tiles]);
  const movesAvailable = useMemo(() => availablePairs(tiles).length, [tiles]);
  const currentRecord = records[settings.layout] ?? emptyMahjongRecord;

  const play = useCallback(
    (sound: keyof Omit<MahjongAudioController, "unlock">) => {
      if (settings.soundEnabled) {
        audioRef.current?.[sound]();
      }
    },
    [settings.soundEnabled],
  );

  const clearHint = useCallback(() => {
    window.clearTimeout(hintTimerRef.current);
    setHintIds([]);
  }, []);

  const startGame = useCallback(
    async (layout: MahjongLayoutId = settings.layout) => {
      await audioRef.current?.unlock();
      const dealt = createDeal(MAHJONG_LAYOUTS[layout]);
      clearHint();
      setTiles(dealt);
      setTotalTiles(dealt.length);
      setHistory([]);
      setSelectedId(null);
      setHintsUsed(0);
      setShuffles(0);
      setElapsedSeconds(0);
      setNotice(null);
      setScreen("playing");
    },
    [clearHint, settings.layout],
  );

  const goToMenu = useCallback(() => {
    clearHint();
    setScreen("menu");
  }, [clearHint]);

  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof MahjongSettings>(field: K, value: MahjongSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const finish = useCallback(() => {
    const result: MahjongResult = { layout: settings.layout, elapsedSeconds, shuffles };
    setLastResult(result);
    saveLastMahjongResult(result);
    setRecords((current) => {
      const previous = current[settings.layout] ?? emptyMahjongRecord;
      const next = {
        ...current,
        [settings.layout]: {
          bestTimeSeconds:
            previous.bestTimeSeconds === null ? elapsedSeconds : Math.min(previous.bestTimeSeconds, elapsedSeconds),
          wins: previous.wins + 1,
        },
      };
      saveMahjongRecords(next);
      return next;
    });
    play("playVictory");
    navigator.vibrate?.(100);
    setScreen("victory");
  }, [elapsedSeconds, play, settings.layout, shuffles]);

  const selectTile = useCallback(
    (id: number) => {
      if (screen !== "playing") {
        return;
      }
      const tile = tiles.find((candidate) => candidate.id === id);
      if (!tile) {
        return;
      }
      if (!freeIds.has(id)) {
        setNotice("blocked");
        play("playBlocked");
        return;
      }
      if (selectedId === null || selectedId === id) {
        setSelectedId(selectedId === id ? null : id);
        setNotice(null);
        play("playSelect");
        return;
      }
      const selected = tiles.find((candidate) => candidate.id === selectedId);
      if (!selected || selected.face !== tile.face) {
        // Rostos diferentes: a nova peça passa a ser a escolhida.
        setSelectedId(id);
        play("playSelect");
        return;
      }

      const remaining = tiles.filter((candidate) => candidate.id !== id && candidate.id !== selectedId);
      clearHint();
      setHistory((current) => [...current, tiles]);
      setTiles(remaining);
      setSelectedId(null);
      play("playMatch");
      if (remaining.length === 0) {
        window.setTimeout(finish, 0);
        return;
      }
      setNotice(availablePairs(remaining).length === 0 ? "noMoves" : null);
    },
    [clearHint, finish, freeIds, play, screen, selectedId, tiles],
  );

  const undo = useCallback(() => {
    if (screen !== "playing" || history.length === 0) {
      return;
    }
    clearHint();
    setTiles(history[history.length - 1]);
    setHistory((current) => current.slice(0, -1));
    setSelectedId(null);
    setNotice(null);
  }, [clearHint, history, screen]);

  const showHint = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    const { pair, solvable } = suggestPair(tiles);
    if (!pair) {
      setNotice("noMoves");
      return;
    }
    setNotice(solvable ? null : "noSolution");
    const [first, second] = pair;
    window.clearTimeout(hintTimerRef.current);
    setHintIds([first.id, second.id]);
    setHintsUsed((current) => current + 1);
    hintTimerRef.current = window.setTimeout(() => setHintIds([]), HINT_MS);
  }, [screen, tiles]);

  const shuffle = useCallback(() => {
    if (screen !== "playing" || tiles.length === 0) {
      return;
    }
    const next = reshuffle(tiles);
    if (availablePairs(next).length === 0) {
      // As peças que sobraram estão empilhadas de um jeito que nenhuma troca resolve.
      setNotice("stuck");
      return;
    }
    clearHint();
    setHistory((current) => [...current, tiles]);
    setTiles(next);
    setSelectedId(null);
    setShuffles((current) => current + 1);
    setNotice("shuffled");
    play("playShuffle");
  }, [clearHint, play, screen, tiles]);

  const shareResult = useCallback(
    async (text: string) => {
      const url = typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "";
      try {
        if (navigator.share) {
          await navigator.share({ text, url });
          return;
        }
        await navigator.clipboard.writeText(`${text} ${url}`.trim());
      } catch {
        // Compartilhamento cancelado ou sem permissão: só avisa que o texto está pronto.
      }
      setNotice("copied");
    },
    [],
  );

  return {
    settings,
    screen,
    tiles,
    totalTiles,
    freeIds,
    selectedId,
    hintIds,
    hintsUsed,
    shuffles,
    movesAvailable,
    canUndo: history.length > 0,
    elapsedSeconds,
    notice,
    currentRecord,
    lastResult,
    startGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    selectTile,
    undo,
    showHint,
    shuffle,
    shareResult,
  };
}
