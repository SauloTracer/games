"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chooseShot, viewOf } from "@/components/naval/game/ai";
import { canPlace, countShots, createSea, isFleetSunk, isValidFleet, randomFleet, rotateShip, shoot } from "@/components/naval/game/engine";
import type {
  NavalEvent,
  NavalMatch,
  NavalPlayer,
  NavalScreen,
  NavalSettings,
  Ship,
  ShipId,
} from "@/components/naval/game/types";
import { NavalAudioController } from "@/components/naval/services/audio";
import {
  defaultNavalSettings,
  emptyNavalRecord,
  loadNavalMatch,
  loadNavalRecords,
  loadNavalSettings,
  saveNavalMatch,
  saveNavalRecords,
  saveNavalSettings,
  type NavalRecords,
} from "@/components/naval/services/storage";

/** Pausa antes do tiro do computador, para dar tempo de ver o resultado do anterior. */
const CPU_DELAY_MS = 900;

export function useNavalGame() {
  const [settings, setSettings] = useState<NavalSettings>(defaultNavalSettings);
  const [screen, setScreen] = useState<NavalScreen>("menu");
  const [fleet, setFleet] = useState<Ship[]>([]);
  const [match, setMatch] = useState<NavalMatch | null>(null);
  /** Últimos tiros de cada lado, para o aviso acima dos tabuleiros. */
  const [lastShots, setLastShots] = useState<Partial<Record<NavalPlayer, NavalEvent>>>({});
  const [records, setRecords] = useState<NavalRecords>({});
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<NavalAudioController | null>(null);
  /** Tela para onde os ajustes voltam. */
  const returnTo = useRef<NavalScreen>("menu");
  // Os tiros leem e gravam aqui na hora, para dois toques seguidos não valerem por uma vez só.
  const matchRef = useRef<NavalMatch | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const commitMatch = useCallback((next: NavalMatch | null) => {
    matchRef.current = next;
    setMatch(next);
    saveNavalMatch(next && !next.winner ? next : null);
  }, []);

  useEffect(() => {
    audioRef.current = new NavalAudioController();
    setSettings(loadNavalSettings());
    setRecords(loadNavalRecords());
    const saved = loadNavalMatch();
    matchRef.current = saved;
    setMatch(saved);
  }, []);

  const recordResult = useCallback((finished: NavalMatch) => {
    const all = loadNavalRecords();
    const previous = all[finished.difficulty] ?? emptyNavalRecord;
    const won = finished.winner === "human";
    const shots = countShots(finished.cpu).total;
    const updated: NavalRecords = {
      ...all,
      [finished.difficulty]: {
        wins: previous.wins + (won ? 1 : 0),
        losses: previous.losses + (won ? 0 : 1),
        bestShots: won ? Math.min(previous.bestShots ?? shots, shots) : previous.bestShots,
      },
    };
    saveNavalRecords(updated);
    setRecords(updated);
  }, []);

  const fire = useCallback(
    (by: NavalPlayer, index: number) => {
      const current = matchRef.current;
      if (!current || current.winner || current.turn !== by) {
        return;
      }
      const targetSide: NavalPlayer = by === "human" ? "cpu" : "human";
      const result = shoot(current[targetSide], index, current.rules);
      if (!result) {
        return;
      }
      const won = isFleetSunk(result.sea);
      const keepsTurn = current.rules.hitAgain && result.outcome !== "miss";
      const next: NavalMatch = {
        ...current,
        [targetSide]: result.sea,
        turn: keepsTurn ? by : targetSide,
        winner: won ? by : null,
      };
      commitMatch(next);
      setLastShots((shots) => ({ ...shots, [by]: { by, index, outcome: result.outcome, ship: result.sunk?.id ?? null } }));

      const sound = settingsRef.current.soundEnabled ? audioRef.current : null;
      if (result.outcome === "miss") sound?.playMiss();
      else if (result.outcome === "hit") sound?.playHit();
      else sound?.playSunk();

      if (won) {
        recordResult(next);
        setScreen("finished");
        window.setTimeout(() => {
          if (by === "human") sound?.playWin();
          else sound?.playLose();
        }, 600);
      }
      if (typeof navigator !== "undefined" && "vibrate" in navigator && result.outcome !== "miss") {
        navigator.vibrate?.(result.outcome === "sunk" ? 100 : 40);
      }
    },
    [commitMatch, recordResult],
  );

  const fireHuman = useCallback((index: number) => fire("human", index), [fire]);

  useEffect(() => {
    if (screen !== "playing" || !match || match.winner || match.turn !== "cpu") {
      return;
    }
    const timer = window.setTimeout(() => {
      fire("cpu", chooseShot(viewOf(match.human, match.rules.allowTouching), match.difficulty));
    }, CPU_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [fire, match, screen]);

  /** Abre a montagem da frota, já com os navios espalhados. */
  const startPlacing = useCallback(() => {
    void audioRef.current?.unlock();
    setFleet((current) => {
      const { allowTouching } = settingsRef.current;
      return isValidFleet(current, allowTouching) ? current : randomFleet(allowTouching);
    });
    setStatusMessage("");
    setScreen("placing");
  }, []);

  const shuffleFleet = useCallback(() => setFleet(randomFleet(settingsRef.current.allowTouching)), []);

  /** Põe o navio na nova posição, se couber. */
  const moveShip = useCallback(
    (ship: Ship) => {
      if (!canPlace(ship, fleet, settingsRef.current.allowTouching)) {
        return false;
      }
      setFleet(fleet.map((other) => (other.id === ship.id ? ship : other)));
      return true;
    },
    [fleet],
  );

  const turnShip = useCallback(
    (id: ShipId, pivot: number) => {
      const ship = fleet.find((item) => item.id === id);
      const rotated = ship ? rotateShip(ship, pivot, fleet, settingsRef.current.allowTouching) : null;
      return rotated ? moveShip(rotated) : false;
    },
    [fleet, moveShip],
  );

  const startBattle = useCallback(() => {
    void audioRef.current?.unlock();
    const { allowTouching, hitAgain, difficulty } = settingsRef.current;
    if (!isValidFleet(fleet, allowTouching)) {
      return;
    }
    setLastShots({});
    commitMatch({
      difficulty,
      rules: { allowTouching, hitAgain },
      human: createSea(fleet),
      cpu: createSea(randomFleet(allowTouching)),
      turn: "human",
      winner: null,
    });
    setScreen("playing");
  }, [commitMatch, fleet]);

  const canResume = match !== null && !match.winner;

  const resume = useCallback(() => {
    if (matchRef.current && !matchRef.current.winner) {
      void audioRef.current?.unlock();
      setStatusMessage("");
      setScreen("playing");
    }
  }, []);

  const goToMenu = useCallback(() => {
    setStatusMessage("");
    setScreen("menu");
  }, []);

  const openSettings = useCallback(() => {
    if (screen !== "settings") {
      returnTo.current = screen;
      setScreen("settings");
    }
  }, [screen]);

  const closeSettings = useCallback(() => {
    if (returnTo.current === "placing") {
      startPlacing(); // A regra de encostar pode ter mudado: confere a frota de novo.
    } else {
      setScreen(returnTo.current);
    }
  }, [startPlacing]);

  const updateSettingsField = useCallback(<K extends keyof NavalSettings>(field: K, value: NavalSettings[K]) => {
    const next = { ...settingsRef.current, [field]: value };
    settingsRef.current = next;
    setSettings(next);
    saveNavalSettings(next);
  }, []);

  const shareResult = useCallback(async (text: string, copiedMessage: string) => {
    const url = `${window.location.origin}/naval`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setStatusMessage(copiedMessage);
      }
    } catch {
      // A pessoa fechou o compartilhamento ou o navegador não deixou copiar.
    }
  }, []);

  return {
    settings,
    screen,
    fleet,
    match,
    lastShots,
    records,
    statusMessage,
    canResume,
    startPlacing,
    shuffleFleet,
    moveShip,
    turnShip,
    startBattle,
    resume,
    fireHuman,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    shareResult,
  };
}
