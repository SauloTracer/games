"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clampPaddle,
  createSession,
  isLastLevel,
  launchBalls,
  nextLevelSession,
  remainingBricks,
  stepSession,
} from "@/components/breakout/game/engine";
import type { BreakoutScreen, BreakoutSession, BreakoutSettings } from "@/components/breakout/game/types";
import { BreakoutAudioController } from "@/components/breakout/services/audio";
import {
  defaultBreakoutSettings,
  loadBestBreakoutLevel,
  loadBestBreakoutScore,
  loadBreakoutSettings,
  saveBestBreakoutLevel,
  saveBestBreakoutScore,
  saveBreakoutSettings,
} from "@/components/breakout/services/storage";

export type BreakoutHud = {
  score: number;
  lives: number;
  level: number;
  bricksLeft: number;
  waitingLaunch: boolean;
};

function hudFrom(session: BreakoutSession): BreakoutHud {
  return {
    score: session.score,
    lives: session.lives,
    level: session.level,
    bricksLeft: remainingBricks(session),
    waitingLaunch: session.balls.some((ball) => ball.stuck),
  };
}

function sameHud(a: BreakoutHud, b: BreakoutHud) {
  return a.score === b.score && a.lives === b.lives && a.level === b.level && a.bricksLeft === b.bricksLeft && a.waitingLaunch === b.waitingLaunch;
}

function vibrate(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate?.(pattern);
  }
}

export function useBreakoutGame() {
  const [settings, setSettings] = useState<BreakoutSettings>(defaultBreakoutSettings);
  const [screen, setScreen] = useState<BreakoutScreen>("menu");
  const [bestScore, setBestScore] = useState(0);
  const [bestLevel, setBestLevel] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const sessionRef = useRef<BreakoutSession>(createSession(defaultBreakoutSettings.ballSpeed));
  const [hud, setHud] = useState<BreakoutHud>(() => hudFrom(sessionRef.current));
  const audioRef = useRef<BreakoutAudioController | null>(null);
  const keysRef = useRef({ left: false, right: false });
  const frameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    audioRef.current = new BreakoutAudioController();
    const loaded = loadBreakoutSettings();
    setSettings(loaded);
    sessionRef.current = createSession(loaded.ballSpeed);
    setHud(hudFrom(sessionRef.current));
    setBestScore(loadBestBreakoutScore());
    setBestLevel(loadBestBreakoutLevel());
  }, []);

  useEffect(() => {
    audioRef.current?.updateSettings(settings);
    saveBreakoutSettings(settings);
  }, [settings]);

  const syncHud = useCallback(() => {
    const next = hudFrom(sessionRef.current);
    setHud((current) => (sameHud(current, next) ? current : next));
  }, []);

  /** Guarda recorde de pontos e de fase. */
  const saveRecords = useCallback((session: BreakoutSession) => {
    setBestScore((current) => {
      if (session.score > current) {
        saveBestBreakoutScore(session.score);
        return session.score;
      }
      return current;
    });
    setBestLevel((current) => {
      const reached = session.level + 1;
      if (reached > current) {
        saveBestBreakoutLevel(reached);
        return reached;
      }
      return current;
    });
  }, []);

  const stopLoop = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    lastTimeRef.current = null;
  }, []);

  useEffect(() => {
    if (screen !== "playing") {
      stopLoop();
      return;
    }

    const loop = (timestamp: number) => {
      const last = lastTimeRef.current ?? timestamp;
      lastTimeRef.current = timestamp;
      const session = sessionRef.current;
      const direction = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      const events = stepSession(session, timestamp - last, direction);
      const audio = audioRef.current;

      if (events.brickBroken) {
        audio?.playBrick(session.combo);
      } else if (events.brickHit) {
        audio?.playBrickHit();
      } else if (events.paddleHit) {
        audio?.playPaddle();
      } else if (events.wallHit) {
        audio?.playWall();
      }
      if (events.powerUp) {
        audio?.playPowerUp();
      }

      syncHud();

      if (events.levelClear) {
        saveRecords(session);
        audio?.playLevelClear();
        setScreen(isLastLevel(session) ? "victory" : "level-clear");
        return;
      }
      if (events.gameOver) {
        saveRecords(session);
        audio?.playGameOver();
        vibrate(160);
        setScreen("game-over");
        return;
      }
      if (events.lifeLost) {
        audio?.playLifeLost();
        vibrate(80);
      }

      frameRef.current = window.requestAnimationFrame(loop);
    };

    frameRef.current = window.requestAnimationFrame(loop);
    return stopLoop;
  }, [saveRecords, screen, stopLoop, syncHud]);

  // Pausa sozinho quando a aba some (troca de app no celular, por exemplo).
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setScreen((current) => (current === "playing" ? "paused" : current));
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const launch = useCallback(() => {
    if (screen !== "playing") {
      return;
    }
    if (launchBalls(sessionRef.current)) {
      syncHud();
    }
  }, [screen, syncHud]);

  /** Move a raquete para um x do campo lógico (mouse ou dedo). */
  const movePaddleTo = useCallback(
    (fieldX: number) => {
      if (screen !== "playing") {
        return;
      }
      const session = sessionRef.current;
      session.paddleX = clampPaddle(session, fieldX);
    },
    [screen],
  );

  const startGame = useCallback(async () => {
    await audioRef.current?.unlock();
    sessionRef.current = createSession(settingsRef.current.ballSpeed);
    keysRef.current = { left: false, right: false };
    syncHud();
    setStatusMessage("");
    setScreen("playing");
  }, [syncHud]);

  const nextLevel = useCallback(() => {
    sessionRef.current = nextLevelSession(sessionRef.current, settingsRef.current.ballSpeed);
    saveRecords(sessionRef.current);
    syncHud();
    setScreen("playing");
  }, [saveRecords, syncHud]);

  const pauseGame = useCallback(() => {
    setScreen((current) => (current === "playing" ? "paused" : current));
  }, []);

  const resumeGame = useCallback(() => {
    setScreen((current) => (current === "paused" ? "playing" : current));
  }, []);

  const goToMenu = useCallback(() => {
    stopLoop();
    setScreen("menu");
  }, [stopLoop]);

  const openSettings = useCallback(() => {
    setScreen((current) => (current === "playing" ? current : "settings"));
  }, []);

  const closeSettings = useCallback(() => {
    setScreen("menu");
  }, []);

  const updateSettingsField = useCallback(<K extends keyof BreakoutSettings>(field: K, value: BreakoutSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  useEffect(() => {
    const isLeft = (key: string) => key === "ArrowLeft" || key === "a" || key === "A";
    const isRight = (key: string) => key === "ArrowRight" || key === "d" || key === "D";

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (event.key === "Escape" && screen === "settings") {
        event.preventDefault();
        setScreen("menu");
        return;
      }
      if ((event.key === "p" || event.key === "P" || event.key === "Pause") && (screen === "playing" || screen === "paused")) {
        event.preventDefault();
        setScreen((current) => (current === "playing" ? "paused" : "playing"));
        return;
      }
      if (screen !== "playing") {
        return;
      }
      if (isLeft(event.key)) {
        event.preventDefault();
        keysRef.current.left = true;
      } else if (isRight(event.key)) {
        event.preventDefault();
        keysRef.current.right = true;
      } else if (event.key === " " || event.key === "ArrowUp" || event.key === "Enter") {
        event.preventDefault();
        launch();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (isLeft(event.key)) {
        keysRef.current.left = false;
      } else if (isRight(event.key)) {
        keysRef.current.right = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [launch, screen]);

  const shareScore = useCallback(
    async (message: string, copiedMessage: string, useBest = true) => {
      const score = useBest ? Math.max(hud.score, bestScore) : hud.score;
      const text = message.replace("{score}", String(score));
      const url = typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "";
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
    [bestScore, hud.score],
  );

  return {
    settings,
    screen,
    hud,
    bestScore,
    bestLevel,
    statusMessage,
    sessionRef,
    startGame,
    nextLevel,
    pauseGame,
    resumeGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    launch,
    movePaddleTo,
    shareScore,
  };
}
