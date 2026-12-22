"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  autoCompleteStep,
  canAutoComplete,
  dealGame,
  drawFromStock,
  findBestTarget,
  findHint,
  isWon,
  moveCards,
  type Hint,
} from "@/components/solitaire/game/engine";
import { dealSolvableGame } from "@/components/solitaire/game/solver";
import type {
  CardSource,
  CardTarget,
  SolitaireRecord,
  SolitaireResult,
  SolitaireScreen,
  SolitaireSettings,
  SolitaireState,
} from "@/components/solitaire/game/types";
import { SolitaireAudioController } from "@/components/solitaire/services/audio";
import {
  defaultSolitaireSettings,
  emptySolitaireRecord,
  loadLastSolitaireResult,
  loadSolitaireGame,
  loadSolitaireRecords,
  loadSolitaireSettings,
  recordKey,
  saveLastSolitaireResult,
  saveSolitaireGame,
  saveSolitaireRecords,
  saveSolitaireSettings,
} from "@/components/solitaire/services/storage";

const HISTORY_LIMIT = 300;
const AUTO_COMPLETE_STEP_MS = 90;
const HINT_MS = 1800;

type MoveSound = "place" | "foundation" | "draw";

function formatShareText(template: string, result: SolitaireResult) {
  return template
    .replace("{draw}", String(result.drawCount))
    .replace("{time}", `${result.elapsedSeconds}s`)
    .replace("{moves}", String(result.moves));
}

export function useSolitaireGame() {
  const [settings, setSettings] = useState<SolitaireSettings>(defaultSolitaireSettings);
  const [screen, setScreen] = useState<SolitaireScreen>("menu");
  const [game, setGame] = useState<SolitaireState>(() => dealGame(defaultSolitaireSettings.drawCount, () => 0.5));
  const [history, setHistory] = useState<SolitaireState[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [records, setRecords] = useState<Record<string, SolitaireRecord>>({});
  const [lastResult, setLastResult] = useState<SolitaireResult | null>(null);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [hint, setHint] = useState<Hint | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<SolitaireAudioController | null>(null);
  const gameRef = useRef(game);
  const elapsedRef = useRef(elapsedSeconds);
  const settingsRef = useRef(settings);
  gameRef.current = game;
  elapsedRef.current = elapsedSeconds;
  settingsRef.current = settings;

  useEffect(() => {
    audioRef.current = new SolitaireAudioController();
    setSettings(loadSolitaireSettings());
    setRecords(loadSolitaireRecords());
    setLastResult(loadLastSolitaireResult());
    setHasSavedGame(loadSolitaireGame() !== null);
  }, []);

  useEffect(() => {
    saveSolitaireSettings(settings);
  }, [settings]);

  // O relógio só anda depois da primeira jogada.
  const started = game.moves > 0;
  useEffect(() => {
    if (screen !== "playing" || !started) {
      return;
    }
    const interval = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [screen, started]);

  // Guarda a partida em andamento para continuar depois.
  useEffect(() => {
    if (screen !== "playing" || !started || isWon(game)) {
      return;
    }
    saveSolitaireGame({ state: game, elapsedSeconds });
  }, [elapsedSeconds, game, screen, started]);

  useEffect(() => {
    if (!hint) {
      return;
    }
    const timer = window.setTimeout(() => setHint(null), HINT_MS);
    return () => window.clearTimeout(timer);
  }, [hint]);

  const playSound = useCallback((sound: MoveSound | "invalid") => {
    if (!settingsRef.current.soundEnabled) {
      return;
    }
    const audio = audioRef.current;
    if (sound === "place") audio?.playPlace();
    else if (sound === "foundation") audio?.playFoundation();
    else if (sound === "draw") audio?.playDraw();
    else audio?.playInvalid();
  }, []);

  /** Aplica um novo estado, guardando o anterior para o "Desfazer". */
  const commit = useCallback(
    (next: SolitaireState, sound: MoveSound) => {
      const previous = gameRef.current;
      gameRef.current = next;
      setHistory((current) => [...current.slice(-(HISTORY_LIMIT - 1)), previous]);
      setGame(next);
      setHint(null);
      setStatusMessage("");
      playSound(sound);
    },
    [playSound],
  );

  const updateRecord = useCallback((drawCount: SolitaireSettings["drawCount"], update: (record: SolitaireRecord) => SolitaireRecord) => {
    setRecords((current) => {
      const key = recordKey(drawCount);
      const nextRecords = { ...current, [key]: update(current[key] ?? emptySolitaireRecord) };
      saveSolitaireRecords(nextRecords);
      return nextRecords;
    });
  }, []);

  const startGame = useCallback(async () => {
    await audioRef.current?.unlock();
    const drawCount = settingsRef.current.drawCount;
    const next = dealSolvableGame(drawCount);
    gameRef.current = next;
    setGame(next);
    setHistory([]);
    setElapsedSeconds(0);
    setHint(null);
    setStatusMessage("");
    saveSolitaireGame(null);
    setHasSavedGame(false);
    updateRecord(drawCount, (record) => ({ ...record, played: record.played + 1 }));
    setScreen("playing");
  }, [updateRecord]);

  const continueGame = useCallback(async () => {
    await audioRef.current?.unlock();
    const saved = loadSolitaireGame();
    if (!saved) {
      await startGame();
      return;
    }
    gameRef.current = saved.state;
    setGame(saved.state);
    setHistory([]);
    setElapsedSeconds(saved.elapsedSeconds);
    setHint(null);
    setStatusMessage("");
    setScreen("playing");
  }, [startGame]);

  const goToMenu = useCallback(() => {
    const current = gameRef.current;
    setHasSavedGame(current.moves > 0 && !isWon(current));
    setScreen("menu");
  }, []);

  const openSettings = useCallback(() => setScreen("settings"), []);
  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof SolitaireSettings>(field: K, value: SolitaireSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const draw = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    const next = drawFromStock(gameRef.current);
    if (next) {
      commit(next, "draw");
    }
  }, [commit, screen]);

  /** Tenta uma jogada de arrasto; devolve se ela valeu. */
  const tryMove = useCallback(
    (source: CardSource, target: CardTarget) => {
      if (screen !== "playing") {
        return false;
      }
      const next = moveCards(gameRef.current, source, target);
      if (!next) {
        return false;
      }
      commit(next, target.zone === "foundation" ? "foundation" : "place");
      return true;
    },
    [commit, screen],
  );

  /** Toque em uma carta: manda para o melhor destino, se houver. */
  const autoMove = useCallback(
    (source: CardSource) => {
      if (screen !== "playing") {
        return false;
      }
      const target = findBestTarget(gameRef.current, source);
      if (!target) {
        playSound("invalid");
        return false;
      }
      return tryMove(source, target);
    },
    [playSound, screen, tryMove],
  );

  const undo = useCallback(() => {
    if (screen !== "playing" || !history.length) {
      return;
    }
    const previous = history[history.length - 1];
    gameRef.current = previous;
    setGame(previous);
    setHistory(history.slice(0, -1));
    setHint(null);
  }, [history, screen]);

  const showHint = useCallback(
    (noMovesMessage: string) => {
      if (screen !== "playing") {
        return;
      }
      const found = findHint(gameRef.current);
      setHint(found);
      setStatusMessage(found ? "" : noMovesMessage);
    },
    [screen],
  );

  const applyVictory = useCallback(() => {
    const final = gameRef.current;
    const result: SolitaireResult = { drawCount: final.drawCount, moves: final.moves, elapsedSeconds: elapsedRef.current };
    setLastResult(result);
    saveLastSolitaireResult(result);
    saveSolitaireGame(null);
    setHasSavedGame(false);
    updateRecord(final.drawCount, (record) => ({
      ...record,
      wins: record.wins + 1,
      // Uma partida continuada de outra visita pode não ter sido contada ao começar.
      played: Math.max(record.played, record.wins + 1),
      bestTimeSeconds: record.bestTimeSeconds === null ? result.elapsedSeconds : Math.min(record.bestTimeSeconds, result.elapsedSeconds),
      bestMoves: record.bestMoves === null ? result.moves : Math.min(record.bestMoves, result.moves),
    }));
    if (settingsRef.current.soundEnabled) {
      audioRef.current?.playVictory();
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(120);
    }
    setScreen("victory");
  }, [updateRecord]);

  useEffect(() => {
    if (screen === "playing" && isWon(game)) {
      applyVictory();
    }
  }, [applyVictory, game, screen]);

  // Final automático: com tudo virado e o monte vazio, as cartas sobem sozinhas.
  const autoCompleting = screen === "playing" && canAutoComplete(game);
  useEffect(() => {
    if (!autoCompleting) {
      return;
    }
    const timer = window.setTimeout(() => {
      const next = autoCompleteStep(gameRef.current);
      if (next) {
        commit(next, "foundation");
      }
    }, AUTO_COMPLETE_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [autoCompleting, commit, game]);

  const shareResult = useCallback(
    async (template: string, copiedMessage: string) => {
      const result = lastResult ?? { drawCount: game.drawCount, elapsedSeconds, moves: game.moves };
      const text = formatShareText(template, result);
      const url = typeof window !== "undefined" ? window.location.href.split("?")[0] : "";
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
    [elapsedSeconds, game.drawCount, game.moves, lastResult],
  );

  return {
    settings,
    screen,
    game,
    elapsedSeconds,
    currentRecord: records[recordKey(settings.drawCount)] ?? emptySolitaireRecord,
    lastResult,
    hasSavedGame,
    hint,
    statusMessage,
    canUndo: screen === "playing" && history.length > 0,
    autoCompleting,
    startGame,
    continueGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    draw,
    tryMove,
    autoMove,
    undo,
    showHint,
    shareResult,
  };
}
