"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { STEP_SECONDS, carryOver, createWorld, stepWorld } from "@/components/popcorn/game/engine";
import { STAGES } from "@/components/popcorn/game/levels";
import type { Direction, PopcornEvents, PopcornScreen, PopcornSettings, PopcornWorld } from "@/components/popcorn/game/types";
import { PopcornAudioController } from "@/components/popcorn/services/audio";
import {
  defaultPopcornSettings,
  loadBestPopcornScore,
  loadPopcornSettings,
  loadUnlockedStage,
  saveBestPopcornScore,
  savePopcornSettings,
  saveUnlockedStage,
} from "@/components/popcorn/services/storage";

export type PopcornAction = "plant" | "roll";

type Hud = {
  score: number;
  lives: number;
  stage: number;
  gold: number;
  goldTotal: number;
  rollReady: boolean;
  timeBonus: number;
  reach: number;
  maxCobs: number;
};

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up", w: "up",
  ArrowDown: "down", s: "down",
  ArrowLeft: "left", a: "left",
  ArrowRight: "right", d: "right",
};

const readHud = (world: PopcornWorld): Hud => ({
  score: world.score,
  lives: world.lives,
  stage: world.stage,
  gold: world.gold,
  goldTotal: world.goldTotal,
  rollReady: world.player.rollCooldown <= 0,
  timeBonus: world.timeBonus,
  reach: world.player.reach,
  maxCobs: world.player.maxCobs,
});

/** No máximo isto de tempo é simulado por quadro (aba que volta do segundo plano não "pula"). */
const MAX_FRAME_SECONDS = 0.1;

export function usePopcornGame() {
  const [settings, setSettings] = useState<PopcornSettings>(defaultPopcornSettings);
  const [bestScore, setBestScore] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [screen, setScreen] = useState<PopcornScreen>("menu");
  const [hud, setHud] = useState<Hud | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [newRecord, setNewRecord] = useState(false);

  const worldRef = useRef<PopcornWorld | null>(null);
  /** Direções seguradas no teclado; a última apertada manda. */
  const heldRef = useRef<Direction[]>([]);
  const touchRef = useRef<Direction | null>(null);
  /** Toque rápido numa direção: vale um passo mesmo se a tecla já foi solta. */
  const tapRef = useRef<Direction | null>(null);
  const actionsRef = useRef({ plant: false, roll: false });
  const audioRef = useRef<PopcornAudioController | null>(null);
  const bestScoreRef = useRef(0);
  /** Quem desenha o mundo (o componente registra aqui). */
  const renderRef = useRef<((world: PopcornWorld, time: number) => void) | null>(null);

  useEffect(() => {
    audioRef.current = new PopcornAudioController();
    setSettings(loadPopcornSettings());
    setUnlocked(Math.min(STAGES.length - 1, loadUnlockedStage()));
    bestScoreRef.current = loadBestPopcornScore();
    setBestScore(bestScoreRef.current);
  }, []);

  useEffect(() => {
    audioRef.current?.updateSettings(settings);
  }, [settings]);

  const releaseControls = useCallback(() => {
    heldRef.current = [];
    touchRef.current = null;
    tapRef.current = null;
    actionsRef.current = { plant: false, roll: false };
  }, []);

  const saveRecord = useCallback((score: number) => {
    if (score > bestScoreRef.current) {
      bestScoreRef.current = score;
      saveBestPopcornScore(score);
      setBestScore(score);
      setNewRecord(true);
    }
  }, []);

  const playEvents = useCallback((events: PopcornEvents) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (events.planted) audio.playPlant();
    if (events.popped) audio.playPop();
    if (events.rolled) audio.playRoll();
    if (events.opened) audio.playOpen();
    else if (events.item === "gold") audio.playGold();
    else if (events.item) audio.playItem();
    else if (events.ate) audio.playEat();
    if (events.napped) audio.playNap();
    if (events.hurt) {
      audio.playHurt();
      navigator.vibrate?.(120);
    }
  }, []);

  // Laço do jogo: passos fixos de simulação, um desenho por quadro.
  useEffect(() => {
    if (screen !== "playing") return;
    let frame = 0;
    let last: number | null = null;
    let accumulator = 0;

    const loop = (timestamp: number) => {
      const world = worldRef.current;
      if (!world) return;
      if (last !== null) accumulator += Math.min(MAX_FRAME_SECONDS, (timestamp - last) / 1000);
      last = timestamp;

      while (accumulator >= STEP_SECONDS && world.status === "playing") {
        accumulator -= STEP_SECONDS;
        const direction = touchRef.current ?? heldRef.current[heldRef.current.length - 1] ?? tapRef.current;
        const { x, y } = world.player;
        playEvents(stepWorld(world, { direction, ...actionsRef.current }, STEP_SECONDS));
        actionsRef.current = { plant: false, roll: false };
        // O toque rápido acaba quando o passo começa (ou se não havia para onde ir).
        if (world.player.progress > 0 || world.player.x !== x || world.player.y !== y || world.player.toX === x && world.player.toY === y) {
          tapRef.current = null;
        }
      }

      const next = readHud(world);
      setHud((current) =>
        current && (Object.keys(next) as (keyof Hud)[]).every((key) => current[key] === next[key]) ? current : next,
      );
      renderRef.current?.(world, timestamp);

      if (world.status === "over") {
        releaseControls();
        audioRef.current?.playGameOver();
        saveRecord(world.score);
        setScreen("game-over");
        return;
      }
      if (world.status === "clear") {
        releaseControls();
        audioRef.current?.playClear();
        saveRecord(world.score);
        const following = world.stage + 1;
        if (following < STAGES.length) {
          setUnlocked((current) => {
            const value = Math.max(current, following);
            saveUnlockedStage(value);
            return value;
          });
        }
        setScreen(following < STAGES.length ? "stage-clear" : "finished");
        return;
      }
      frame = window.requestAnimationFrame(loop);
    };

    frame = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frame);
  }, [playEvents, releaseControls, saveRecord, screen]);

  const act = useCallback((action: PopcornAction) => {
    actionsRef.current[action] = true;
  }, []);

  const setTouchDirection = useCallback((direction: Direction | null) => {
    if (direction && direction !== touchRef.current) tapRef.current = direction;
    touchRef.current = direction;
  }, []);

  useEffect(() => {
    const normalize = (key: string) => (key.length === 1 ? key.toLowerCase() : key);
    const onKeyDown = (event: KeyboardEvent) => {
      const key = normalize(event.key);
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (key === "Escape" && screen === "settings") {
        setScreen("menu");
        return;
      }
      if ((key === "p" || key === "Escape") && (screen === "playing" || screen === "paused")) {
        event.preventDefault();
        releaseControls();
        setScreen(screen === "playing" ? "paused" : "playing");
        return;
      }
      if (screen !== "playing") return;
      const direction = KEY_DIRECTIONS[key];
      if (direction) {
        event.preventDefault();
        if (!event.repeat) {
          heldRef.current = [...heldRef.current.filter((held) => held !== direction), direction];
          tapRef.current = direction;
        }
      } else if (key === " " || key === "Shift" || key === "x") {
        event.preventDefault();
        if (!event.repeat) act(key === " " ? "plant" : "roll");
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const direction = KEY_DIRECTIONS[normalize(event.key)];
      if (direction) heldRef.current = heldRef.current.filter((held) => held !== direction);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [act, releaseControls, screen]);

  // Sair da aba ou da janela pausa a partida.
  useEffect(() => {
    if (screen !== "playing") return;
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

  const begin = useCallback(
    (world: PopcornWorld) => {
      releaseControls();
      worldRef.current = world;
      setHud(readHud(world));
      setNewRecord(false);
      setStatusMessage("");
      setScreen("playing");
    },
    [releaseControls],
  );

  const startGame = useCallback(
    (stage: number) => {
      void audioRef.current?.unlock();
      begin(createWorld(STAGES[stage], stage, settings.difficulty));
    },
    [begin, settings.difficulty],
  );

  const nextStage = useCallback(() => {
    const world = worldRef.current;
    if (!world || world.stage + 1 >= STAGES.length) return;
    begin(createWorld(STAGES[world.stage + 1], world.stage + 1, world.difficulty, carryOver(world)));
  }, [begin]);

  const goTo = useCallback(
    (target: PopcornScreen) => {
      releaseControls();
      setScreen(target);
    },
    [releaseControls],
  );

  const updateSettingsField = useCallback(<K extends keyof PopcornSettings>(field: K, value: PopcornSettings[K]) => {
    setSettings((current) => {
      const next = { ...current, [field]: value };
      savePopcornSettings(next);
      return next;
    });
  }, []);

  const shareScore = useCallback(async (text: string, copiedMessage: string) => {
    const url = `${window.location.origin}${window.location.pathname}`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setStatusMessage(copiedMessage);
      }
    } catch {
      // Compartilhamento cancelado ou área de transferência bloqueada: nada a avisar.
    }
  }, []);

  return {
    settings, screen, hud, bestScore, unlocked, newRecord, statusMessage, worldRef, renderRef,
    startGame, nextStage, goTo, updateSettingsField, act, setTouchDirection, shareScore,
  };
}
