"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createSession, FIELD_WIDTH, stepSession } from "@/components/paddle/game/engine";
import type {
  PaddleInput,
  PaddleMode,
  PaddleRecords,
  PaddleScreen,
  PaddleSession,
  PaddleSettings,
  PaddleSide,
} from "@/components/paddle/game/types";
import { PaddleAudioController } from "@/components/paddle/services/audio";
import {
  defaultPaddleSettings,
  emptyPaddleRecords,
  loadPaddleRecords,
  loadPaddleSettings,
  recordPaddleMatch,
  savePaddleSettings,
} from "@/components/paddle/services/storage";

/** Teclas que movem cada lado. Contra o computador, as setas também movem a raquete da esquerda. */
const LEFT_UP = new Set(["w", "W"]);
const LEFT_DOWN = new Set(["s", "S"]);
const RIGHT_UP = new Set(["ArrowUp"]);
const RIGHT_DOWN = new Set(["ArrowDown"]);

type Scoreboard = { left: number; right: number; rally: number; longestRally: number };

const emptyInput = (): PaddleInput => ({
  left: { direction: 0, target: null },
  right: { direction: 0, target: null },
});

export function usePaddleGame() {
  const [settings, setSettings] = useState<PaddleSettings>(defaultPaddleSettings);
  const [records, setRecords] = useState<PaddleRecords>(emptyPaddleRecords);
  const [screen, setScreen] = useState<PaddleScreen>("menu");
  const [mode, setMode] = useState<PaddleMode>("cpu");
  const [scoreboard, setScoreboard] = useState<Scoreboard>({ left: 0, right: 0, rally: 0, longestRally: 0 });
  const [winner, setWinner] = useState<PaddleSide | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const sessionRef = useRef<PaddleSession>(createSession("cpu", "normal", 7));
  const inputRef = useRef<PaddleInput>(emptyInput());
  const keysRef = useRef(new Set<string>());
  const pointersRef = useRef(new Map<number, { side: PaddleSide; y: number }>());
  const audioRef = useRef<PaddleAudioController | null>(null);
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const renderRef = useRef<(() => void) | null>(null);
  const screenRef = useRef(screen);
  const settingsRef = useRef(settings);
  screenRef.current = screen;
  settingsRef.current = settings;

  useEffect(() => {
    audioRef.current = new PaddleAudioController();
    setSettings(loadPaddleSettings());
    setRecords(loadPaddleRecords());
  }, []);

  useEffect(() => {
    audioRef.current?.updateSettings(settings);
    savePaddleSettings(settings);
  }, [settings]);

  /** Recalcula o comando de cada lado a partir das teclas e dos toques ativos. */
  const refreshInput = useCallback(() => {
    const keys = keysRef.current;
    const pressed = (set: Set<string>) => [...set].some((key) => keys.has(key));
    const againstCpu = sessionRef.current.mode === "cpu";
    const leftUp = pressed(LEFT_UP) || (againstCpu && pressed(RIGHT_UP));
    const leftDown = pressed(LEFT_DOWN) || (againstCpu && pressed(RIGHT_DOWN));
    const rightUp = !againstCpu && pressed(RIGHT_UP);
    const rightDown = !againstCpu && pressed(RIGHT_DOWN);
    const targetFor = (side: PaddleSide) => {
      let target: number | null = null;
      pointersRef.current.forEach((pointer) => {
        if (pointer.side === side) {
          target = pointer.y;
        }
      });
      return target;
    };
    inputRef.current = {
      left: { direction: leftUp === leftDown ? 0 : leftUp ? -1 : 1, target: targetFor("left") },
      right: { direction: rightUp === rightDown ? 0 : rightUp ? -1 : 1, target: targetFor("right") },
    };
  }, []);

  const stopLoop = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    lastTimeRef.current = null;
  }, []);

  const finishMatch = useCallback((session: PaddleSession) => {
    const won = session.winner === "left";
    const againstCpu = session.mode === "cpu";
    if (againstCpu && !won) {
      audioRef.current?.playLose();
    } else {
      audioRef.current?.playWin();
    }
    setRecords((current) =>
      recordPaddleMatch(current, { againstCpu, won, difficulty: session.difficulty, longestRally: session.longestRally }),
    );
    setWinner(session.winner);
    setScreen("game-over");
  }, []);

  const frame = useCallback(
    (time: number) => {
      const last = lastTimeRef.current ?? time;
      lastTimeRef.current = time;
      const session = sessionRef.current;
      const events = stepSession(session, inputRef.current, (time - last) / 1000);

      let scoreChanged = false;
      for (const event of events) {
        if (event === "paddle") {
          audioRef.current?.playPaddle(session.rally);
          scoreChanged = true;
        } else if (event === "wall") {
          audioRef.current?.playWall();
        } else if (event === "point-left" || event === "point-right") {
          if (event === "point-right" && session.mode === "cpu") {
            navigator.vibrate?.(60);
          }
          audioRef.current?.playPoint();
          scoreChanged = true;
        }
      }
      if (scoreChanged) {
        setScoreboard({ left: session.score.left, right: session.score.right, rally: session.rally, longestRally: session.longestRally });
      }

      renderRef.current?.();

      if (session.winner) {
        stopLoop();
        finishMatch(session);
        return;
      }
      frameRef.current = window.requestAnimationFrame(frame);
    },
    [finishMatch, stopLoop],
  );

  const startLoop = useCallback(() => {
    stopLoop();
    frameRef.current = window.requestAnimationFrame(frame);
  }, [frame, stopLoop]);

  useEffect(() => stopLoop, [stopLoop]);

  const startGame = useCallback(
    async (nextMode: PaddleMode = mode) => {
      await audioRef.current?.unlock().catch(() => undefined);
      const { difficulty, targetScore } = settingsRef.current;
      sessionRef.current = createSession(nextMode, difficulty, targetScore);
      keysRef.current.clear();
      pointersRef.current.clear();
      refreshInput();
      setMode(nextMode);
      setWinner(null);
      setStatusMessage("");
      setScoreboard({ left: 0, right: 0, rally: 0, longestRally: 0 });
      setScreen("playing");
      startLoop();
    },
    [mode, refreshInput, startLoop],
  );

  const pauseGame = useCallback(() => {
    if (screenRef.current !== "playing") {
      return;
    }
    stopLoop();
    keysRef.current.clear();
    pointersRef.current.clear();
    refreshInput();
    setScreen("paused");
  }, [refreshInput, stopLoop]);

  const resumeGame = useCallback(() => {
    if (screenRef.current !== "paused") {
      return;
    }
    setScreen("playing");
    startLoop();
  }, [startLoop]);

  const goToMenu = useCallback(() => {
    stopLoop();
    setScreen("menu");
  }, [stopLoop]);

  const openSettings = useCallback(() => {
    stopLoop();
    setScreen("settings");
  }, [stopLoop]);

  const closeSettings = useCallback(() => setScreen("menu"), []);

  const updateSettingsField = useCallback(<K extends keyof PaddleSettings>(field: K, value: PaddleSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  // Teclado: movimento enquanto joga; P, Esc ou espaço pausam e retomam.
  useEffect(() => {
    const movementKeys = new Set([...LEFT_UP, ...LEFT_DOWN, ...RIGHT_UP, ...RIGHT_DOWN]);
    const onKeyDown = (event: KeyboardEvent) => {
      const current = screenRef.current;
      if (current !== "playing" && current !== "paused") {
        return;
      }
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) {
        return;
      }
      if (event.key === "p" || event.key === "P" || event.key === "Escape" || event.key === " ") {
        event.preventDefault();
        if (event.repeat) {
          return;
        }
        if (current === "playing") {
          pauseGame();
        } else {
          resumeGame();
        }
        return;
      }
      if (current === "playing" && movementKeys.has(event.key)) {
        event.preventDefault();
        keysRef.current.add(event.key);
        // Tecla vence o toque/mouse daquele lado.
        const side: PaddleSide =
          LEFT_UP.has(event.key) || LEFT_DOWN.has(event.key) || sessionRef.current.mode === "cpu" ? "left" : "right";
        pointersRef.current.forEach((pointer, id) => {
          if (pointer.side === side) {
            pointersRef.current.delete(id);
          }
        });
        refreshInput();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (keysRef.current.delete(event.key)) {
        refreshInput();
      }
    };
    const onHidden = () => {
      if (document.hidden) {
        pauseGame();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", pauseGame);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", pauseGame);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [pauseGame, refreshInput, resumeGame]);

  /**
   * Toque ou mouse sobre o campo. `fieldX`/`fieldY` em unidades do campo. Contra o computador,
   * qualquer ponto controla a raquete da esquerda; em 2 jogadores, cada metade controla um lado.
   */
  const pointerMove = useCallback(
    (id: number, fieldX: number, fieldY: number) => {
      if (screenRef.current !== "playing") {
        return;
      }
      const existing = pointersRef.current.get(id);
      const side: PaddleSide =
        existing?.side ?? (sessionRef.current.mode === "cpu" || fieldX < FIELD_WIDTH / 2 ? "left" : "right");
      pointersRef.current.set(id, { side, y: fieldY });
      refreshInput();
    },
    [refreshInput],
  );

  const pointerEnd = useCallback(
    (id: number) => {
      if (pointersRef.current.delete(id)) {
        refreshInput();
      }
    },
    [refreshInput],
  );

  const shareResult = useCallback(
    async (text: string, copiedMessage: string) => {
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
    [],
  );

  return {
    settings,
    records,
    screen,
    mode,
    scoreboard,
    winner,
    statusMessage,
    sessionRef,
    renderRef,
    startGame,
    pauseGame,
    resumeGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    pointerMove,
    pointerEnd,
    shareResult,
  };
}
