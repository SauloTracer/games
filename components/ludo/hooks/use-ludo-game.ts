"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chooseCpuMove } from "@/components/ludo/game/ai";
import {
  applyMove,
  BASE,
  canContinue,
  canStart,
  continueGame,
  createGame,
  destination,
  legalMoves,
  passTurn,
  randomDie,
  rollDice,
  seatsForPeople,
} from "@/components/ludo/game/engine";
import type {
  LudoColor,
  LudoRecord,
  LudoRules,
  LudoScreen,
  LudoSeat,
  LudoSettings,
  LudoState,
} from "@/components/ludo/game/types";
import { LudoAudioController } from "@/components/ludo/services/audio";
import {
  defaultLudoSettings,
  emptyLudoRecord,
  loadLudoGame,
  loadLudoRecord,
  loadLudoSettings,
  saveLudoGame,
  saveLudoRecord,
  saveLudoSettings,
} from "@/components/ludo/services/storage";

/** Tempos em ms de cada etapa da jogada. */
const PACE = {
  normal: { roll: 520, step: 130, cpu: 420, auto: 380, pass: 1100 },
  fast: { roll: 240, step: 55, cpu: 140, auto: 200, pass: 600 },
};
const RESULT_DELAY_MS = 900;

/** Movimento em andamento: a peça anda casa por casa antes de a jogada valer. */
type Moving = { piece: number; at: number; to: number };

export function useLudoGame() {
  const [settings, setSettings] = useState<LudoSettings>(defaultLudoSettings);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<LudoScreen>("menu");
  const [state, setState] = useState<LudoState | null>(null);
  const [rolling, setRolling] = useState<number | null>(null);
  const [moving, setMoving] = useState<Moving | null>(null);
  const [resultOpen, setResultOpen] = useState(false);
  const [record, setRecord] = useState<LudoRecord>(emptyLudoRecord);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<LudoAudioController | null>(null);
  /** Tela de onde os ajustes foram abertos, para voltar a ela. */
  const settingsOriginRef = useRef<LudoScreen>("menu");

  useEffect(() => {
    audioRef.current = new LudoAudioController();
    setSettings(loadLudoSettings());
    setRecord(loadLudoRecord());
    setState(loadLudoGame());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveLudoSettings(settings);
  }, [loaded, settings]);

  useEffect(() => {
    if (loaded) saveLudoGame(state && state.phase !== "over" ? state : null);
  }, [loaded, state]);

  const pace = PACE[settings.speed];
  const isHumanTurn = state !== null && state.phase !== "over" && state.seats[state.turn] === "human";
  const idle = screen === "playing" && state !== null && rolling === null && moving === null;

  const startRoll = useCallback(() => {
    if (settings.soundEnabled) audioRef.current?.playRoll();
    setRolling(randomDie());
  }, [settings.soundEnabled]);

  const startMove = useCallback((current: LudoState, piece: number) => {
    const to = destination(current, current.turn, piece, current.dice!);
    if (to !== null) {
      setMoving({ piece, at: current.pieces[current.turn][piece], to });
    }
  }, []);

  // O dado gira por um instante e só então o número vale.
  useEffect(() => {
    if (screen !== "playing" || rolling === null) return;
    const timer = window.setTimeout(() => {
      setState((current) => (current ? rollDice(current, rolling) : current));
      setRolling(null);
    }, pace.roll);
    return () => window.clearTimeout(timer);
  }, [pace.roll, rolling, screen]);

  const commitMove = useCallback(
    (current: LudoState, piece: number) => {
      const next = applyMove(current, piece);
      setState(next);
      const event = next.event;
      const firstFinish = event?.type === "finished" && current.ranking.length === 0;
      const humans = next.seats.filter((seat) => seat === "human").length;
      const winnerIsHuman = firstFinish && next.seats[event.color] === "human";

      if (firstFinish && humans === 1) {
        const streak = winnerIsHuman ? record.streak + 1 : 0;
        const nextRecord = {
          wins: record.wins + (winnerIsHuman ? 1 : 0),
          losses: record.losses + (winnerIsHuman ? 0 : 1),
          streak,
          bestStreak: Math.max(record.bestStreak, streak),
        };
        setRecord(nextRecord);
        saveLudoRecord(nextRecord);
      }

      if (settings.soundEnabled) {
        if (firstFinish) {
          if (winnerIsHuman) audioRef.current?.playVictory();
          else audioRef.current?.playDefeat();
        } else if (event?.type === "capture") audioRef.current?.playCapture();
        else if (event?.type === "home" || event?.type === "finished") audioRef.current?.playHome();
      }
      if (event?.type === "capture" || firstFinish) {
        navigator.vibrate?.(80);
      }
    },
    [record, settings.soundEnabled],
  );

  // Anda uma casa por vez até o destino.
  useEffect(() => {
    if (screen !== "playing" || !moving || !state) return;
    const timer = window.setTimeout(() => {
      if (moving.at === moving.to) {
        setMoving(null);
        commitMove(state, moving.piece);
        return;
      }
      if (settings.soundEnabled) audioRef.current?.playStep(moving.at - moving.to + 6);
      setMoving({ ...moving, at: moving.at === BASE ? 0 : moving.at + 1 });
    }, pace.step);
    return () => window.clearTimeout(timer);
  }, [commitMove, moving, pace.step, screen, settings.soundEnabled, state]);

  // Tudo o que acontece sem ninguém tocar: vez do computador, jogada única e passagem de vez.
  useEffect(() => {
    if (!idle || !state) return;
    let delay = 0;
    let action: (() => void) | null = null;
    if (state.phase === "pass") {
      delay = pace.pass;
      action = () => setState(passTurn(state));
    } else if (state.phase === "over") {
      return;
    } else if (!isHumanTurn) {
      delay = pace.cpu;
      action = state.phase === "roll" ? startRoll : () => startMove(state, chooseCpuMove(state, settings.difficulty));
    } else if (state.phase === "move" && settings.autoMove) {
      const moves = legalMoves(state);
      // Peças na mesma casa dão jogadas iguais; não há o que escolher.
      if (new Set(moves.map((piece) => state.pieces[state.turn][piece])).size === 1) {
        delay = pace.auto;
        action = () => startMove(state, moves[0]);
      }
    }
    if (!action) return;
    const timer = window.setTimeout(action, delay);
    return () => window.clearTimeout(timer);
  }, [idle, isHumanTurn, pace, settings.autoMove, settings.difficulty, startMove, startRoll, state]);

  const over = state?.phase === "over";
  useEffect(() => {
    if (!over) return;
    // Dá tempo de ver a última peça chegar antes do resumo.
    const timer = window.setTimeout(() => setResultOpen(true), RESULT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [over]);

  const canRoll = idle && isHumanTurn && state?.phase === "roll";
  const movable = useMemo(
    () => (idle && isHumanTurn && state ? legalMoves(state) : []),
    [idle, isHumanTurn, state],
  );

  const roll = useCallback(() => {
    if (!canRoll) return;
    void audioRef.current?.unlock();
    startRoll();
  }, [canRoll, startRoll]);

  const move = useCallback(
    (piece: number) => {
      if (state && movable.includes(piece)) startMove(state, piece);
    },
    [movable, startMove, state],
  );

  const startGame = useCallback(() => {
    if (!canStart(settings.seats)) return;
    void audioRef.current?.unlock();
    setState(createGame(settings.seats, settings.rules));
    setRolling(null);
    setMoving(null);
    setResultOpen(false);
    setStatusMessage("");
    setScreen("playing");
  }, [settings.rules, settings.seats]);

  const resumeGame = useCallback(() => {
    void audioRef.current?.unlock();
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const playOn = useCallback(() => {
    setResultOpen(false);
    setState((current) => (current ? continueGame(current) : current));
  }, []);

  const goToMenu = useCallback(() => {
    setResultOpen(false);
    setScreen("menu");
  }, []);

  const toggleSettings = useCallback(() => {
    if (screen === "settings") {
      setScreen(settingsOriginRef.current);
    } else {
      settingsOriginRef.current = screen;
      setScreen("settings");
    }
  }, [screen]);

  const updateSettingsField = useCallback(<K extends keyof LudoSettings>(field: K, value: LudoSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const updateRule = useCallback(<K extends keyof LudoRules>(field: K, value: LudoRules[K]) => {
    setSettings((current) => ({ ...current, rules: { ...current.rules, [field]: value } }));
  }, []);

  const setSeat = useCallback((color: LudoColor, seat: LudoSeat) => {
    setSettings((current) => ({ ...current, seats: current.seats.map((old, index) => (index === color ? seat : old)) }));
  }, []);

  const setName = useCallback((color: LudoColor, name: string) => {
    setSettings((current) => ({ ...current, names: current.names.map((old, index) => (index === color ? name : old)) }));
  }, []);

  const setPeople = useCallback((people: number) => {
    setSettings((current) => ({ ...current, seats: seatsForPeople(people) }));
  }, []);

  const shareResult = useCallback(async (text: string, copiedMessage: string) => {
    const url = `${window.location.origin}/ludo`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setStatusMessage(copiedMessage);
      }
    } catch {
      // Compartilhamento cancelado ou área de transferência indisponível: não há o que avisar.
    }
  }, []);

  /** Posições na tela: iguais às do jogo, menos a peça que está andando. */
  const shownPieces = useMemo(() => {
    if (!state) return null;
    if (!moving) return state.pieces;
    return state.pieces.map((list, color) =>
      color === state.turn ? list.map((piece, index) => (index === moving.piece ? moving.at : piece)) : list,
    );
  }, [moving, state]);

  return {
    settings,
    screen,
    state,
    shownPieces,
    rolling: rolling !== null,
    isHumanTurn,
    canRoll,
    movable,
    record,
    resultOpen,
    statusMessage,
    stepMs: pace.step,
    canStart: canStart(settings.seats),
    canResume: state !== null && state.phase !== "over",
    canPlayOn: state !== null && canContinue(state),
    roll,
    move,
    startGame,
    resumeGame,
    playOn,
    goToMenu,
    toggleSettings,
    closeResult: () => setResultOpen(false),
    updateSettingsField,
    updateRule,
    setSeat,
    setName,
    setPeople,
    shareResult,
  };
}
