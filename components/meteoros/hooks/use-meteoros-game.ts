"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { STEP_SECONDS, createWorld, stepWorld } from "@/components/meteoros/game/engine";
import type {
  MeteorosEvents,
  MeteorosInput,
  MeteorosScreen,
  MeteorosSettings,
  MeteorosWorld,
} from "@/components/meteoros/game/types";
import { MeteorosAudioController } from "@/components/meteoros/services/audio";
import {
  defaultMeteorosSettings,
  loadBestMeteorosScore,
  loadMeteorosSettings,
  saveBestMeteorosScore,
  saveMeteorosSettings,
} from "@/components/meteoros/services/storage";

export type MeteorosControl = keyof MeteorosInput;

type Hud = { score: number; lives: number; wave: number };

const KEY_CONTROLS: Record<string, MeteorosControl> = {
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  ArrowUp: "thrust",
  w: "thrust",
  W: "thrust",
  " ": "fire",
  Spacebar: "fire",
};

const emptyInput = (): MeteorosInput => ({ left: false, right: false, thrust: false, fire: false });

/** No máximo isto de tempo é simulado por quadro (aba que volta do segundo plano não "pula"). */
const MAX_FRAME_SECONDS = 0.25;

export function useMeteorosGame() {
  const [settings, setSettings] = useState<MeteorosSettings>(defaultMeteorosSettings);
  const [bestScore, setBestScore] = useState(0);
  const [screen, setScreen] = useState<MeteorosScreen>("menu");
  const [hud, setHud] = useState<Hud>({ score: 0, lives: 3, wave: 1 });
  const [statusMessage, setStatusMessage] = useState("");
  const [newRecord, setNewRecord] = useState(false);

  const worldRef = useRef<MeteorosWorld | null>(null);
  const keyInputRef = useRef<MeteorosInput>(emptyInput());
  const touchInputRef = useRef<MeteorosInput>(emptyInput());
  const audioRef = useRef<MeteorosAudioController | null>(null);
  const settingsRef = useRef(settings);
  const bestScoreRef = useRef(0);
  /** Quem desenha o mundo (o componente registra aqui). */
  const renderRef = useRef<((world: MeteorosWorld, time: number) => void) | null>(null);

  useEffect(() => {
    audioRef.current = new MeteorosAudioController();
    setSettings(loadMeteorosSettings());
    bestScoreRef.current = loadBestMeteorosScore();
    setBestScore(bestScoreRef.current);
  }, []);

  useEffect(() => {
    settingsRef.current = settings;
    audioRef.current?.updateSettings(settings);
    saveMeteorosSettings(settings);
  }, [settings]);

  const releaseControls = useCallback(() => {
    keyInputRef.current = emptyInput();
    touchInputRef.current = emptyInput();
  }, []);

  const finishGame = useCallback((score: number) => {
    audioRef.current?.playGameOver();
    if (score > bestScoreRef.current) {
      bestScoreRef.current = score;
      saveBestMeteorosScore(score);
      audioRef.current?.playCheer();
      setBestScore(score);
      setNewRecord(true);
    }
    setScreen("game-over");
  }, []);

  const playEvents = useCallback((events: MeteorosEvents) => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    if (events.shots) audio.playShot();
    // Várias explosões no mesmo passo viram um som só (o da maior rocha).
    if (events.explosions.length) {
      const size = events.explosions.includes("large") ? "large" : events.explosions.includes("medium") ? "medium" : "small";
      audio.playExplosion(size);
    }
    if (events.shipDestroyed) {
      audio.playShipDestroyed();
      navigator.vibrate?.(160);
    }
    if (events.extraLife) audio.playExtraLife();
    if (events.waveStarted) audio.playWave();
  }, []);

  // Laço do jogo: passos fixos de simulação, um desenho por quadro.
  useEffect(() => {
    if (screen !== "playing") {
      return;
    }

    let frame = 0;
    let last: number | null = null;
    let accumulator = 0;

    const loop = (timestamp: number) => {
      const world = worldRef.current;
      if (!world) {
        return;
      }
      if (last !== null) {
        accumulator += Math.min(MAX_FRAME_SECONDS, (timestamp - last) / 1000);
      }
      last = timestamp;

      const keys = keyInputRef.current;
      const touch = touchInputRef.current;
      const input: MeteorosInput = {
        left: keys.left || touch.left,
        right: keys.right || touch.right,
        thrust: keys.thrust || touch.thrust,
        fire: keys.fire || touch.fire,
      };

      while (accumulator >= STEP_SECONDS) {
        accumulator -= STEP_SECONDS;
        const events = stepWorld(world, input, settingsRef.current, STEP_SECONDS);
        playEvents(events);
        if (events.gameOver) {
          break;
        }
      }

      setHud((current) =>
        current.score === world.score && current.lives === world.lives && current.wave === world.wave
          ? current
          : { score: world.score, lives: world.lives, wave: world.wave },
      );
      renderRef.current?.(world, timestamp);

      if (world.gameOver) {
        releaseControls();
        finishGame(world.score);
        return;
      }
      frame = window.requestAnimationFrame(loop);
    };

    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, [finishGame, playEvents, releaseControls, screen]);

  // Teclado.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && screen === "settings") {
        event.preventDefault();
        setScreen("menu");
        return;
      }

      if ((event.key === "p" || event.key === "P" || event.key === "Pause" || event.key === "Escape") && (screen === "playing" || screen === "paused")) {
        event.preventDefault();
        releaseControls();
        setScreen((current) => (current === "playing" ? "paused" : "playing"));
        return;
      }

      const control = KEY_CONTROLS[event.key];
      if (!control || screen !== "playing") {
        return;
      }
      // Não rolar a página com setas/espaço durante a partida.
      event.preventDefault();
      keyInputRef.current = { ...keyInputRef.current, [control]: true };
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const control = KEY_CONTROLS[event.key];
      if (control) {
        keyInputRef.current = { ...keyInputRef.current, [control]: false };
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [releaseControls, screen]);

  // Sair da aba ou da janela pausa a partida.
  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const pause = () => {
      releaseControls();
      setScreen((current) => (current === "playing" ? "paused" : current));
    };
    const onVisibility = () => {
      if (document.hidden) pause();
    };
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [releaseControls, screen]);

  const startGame = useCallback(async () => {
    await audioRef.current?.unlock();
    releaseControls();
    const world = createWorld();
    worldRef.current = world;
    setHud({ score: 0, lives: world.lives, wave: world.wave });
    setNewRecord(false);
    setStatusMessage("");
    setScreen("playing");
  }, [releaseControls]);

  const pauseGame = useCallback(() => {
    releaseControls();
    setScreen((current) => (current === "playing" ? "paused" : current));
  }, [releaseControls]);

  const resumeGame = useCallback(() => {
    setScreen((current) => (current === "paused" ? "playing" : current));
  }, []);

  const goToMenu = useCallback(() => {
    releaseControls();
    setScreen("menu");
  }, [releaseControls]);

  const openSettings = useCallback(() => {
    releaseControls();
    setScreen("settings");
  }, [releaseControls]);

  const closeSettings = useCallback(() => {
    setScreen("menu");
  }, []);

  const updateSettingsField = useCallback(<K extends keyof MeteorosSettings>(field: K, value: MeteorosSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const setTouchControl = useCallback((control: MeteorosControl, pressed: boolean) => {
    touchInputRef.current = { ...touchInputRef.current, [control]: pressed };
  }, []);

  const shareScore = useCallback(
    async (message: string, copiedMessage: string, max: boolean = true) => {
      const score = max ? Math.max(hud.score, bestScore) : hud.score;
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
    newRecord,
    statusMessage,
    worldRef,
    renderRef,
    startGame,
    pauseGame,
    resumeGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    setTouchControl,
    shareScore,
  };
}
