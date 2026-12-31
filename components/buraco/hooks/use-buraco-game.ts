"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chooseCpuActions } from "@/components/buraco/game/ai";
import { createGame, isHumanTurn, matchWinner, nextRound, pileUses, play, teamOf, totals } from "@/components/buraco/game/engine";
import type {
  BuracoAction,
  BuracoError,
  BuracoRecord,
  BuracoRules,
  BuracoScreen,
  BuracoSettings,
  BuracoState,
  Card,
  MeldUse,
} from "@/components/buraco/game/types";
import { BuracoAudioController } from "@/components/buraco/services/audio";
import {
  defaultBuracoSettings,
  emptyBuracoRecord,
  loadBuracoGame,
  loadBuracoRecord,
  loadBuracoSettings,
  saveBuracoGame,
  saveBuracoRecord,
  saveBuracoSettings,
} from "@/components/buraco/services/storage";

/** Pausa em ms antes de cada jogada do computador, para dar tempo de acompanhar. */
const PACE = { normal: { draw: 700, meld: 650, discard: 800 }, fast: { draw: 260, meld: 220, discard: 300 } };
const RESULT_DELAY_MS = 1100;

export function useBuracoGame() {
  const [settings, setSettings] = useState<BuracoSettings>(defaultBuracoSettings);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<BuracoScreen>("menu");
  const [state, setState] = useState<BuracoState | null>(null);
  const [selected, setSelected] = useState<Card[]>([]);
  const [error, setError] = useState<BuracoError | null>(null);
  const [pileChoices, setPileChoices] = useState<MeldUse[] | null>(null);
  const [resultOpen, setResultOpen] = useState(false);
  const [record, setRecord] = useState<BuracoRecord>(emptyBuracoRecord);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<BuracoAudioController | null>(null);
  /** Tela de onde os ajustes foram abertos, para voltar a ela. */
  const settingsOriginRef = useRef<BuracoScreen>("menu");
  /** Resto da vez já planejada pelo computador; só vale para o estado em que foi calculado. */
  const planRef = useRef<{ state: BuracoState; actions: BuracoAction[] } | null>(null);

  useEffect(() => {
    audioRef.current = new BuracoAudioController();
    setSettings(loadBuracoSettings());
    setRecord(loadBuracoRecord());
    setState(loadBuracoGame());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveBuracoSettings(settings);
  }, [loaded, settings]);

  useEffect(() => {
    if (loaded) saveBuracoGame(state);
  }, [loaded, state]);

  const over = state?.phase === "over";
  const myTurn = screen === "playing" && state !== null && isHumanTurn(state);

  const commit = useCallback(
    (next: BuracoState) => {
      setState(next);
      setSelected([]);
      setError(null);
      setPileChoices(null);
      const winner = matchWinner(next);
      if (winner !== null) {
        const streak = winner === 0 ? record.streak + 1 : 0;
        const nextRecord = {
          wins: record.wins + (winner === 0 ? 1 : 0),
          losses: record.losses + (winner === 0 ? 0 : 1),
          streak,
          bestStreak: Math.max(record.bestStreak, streak),
          bestScore: Math.max(record.bestScore, totals(next)[0]),
        };
        setRecord(nextRecord);
        saveBuracoRecord(nextRecord);
      }
      const audio = audioRef.current;
      if (!audio || !settings.soundEnabled) return;
      if (next.phase === "over") {
        const [ours, theirs] = totals(next);
        if ((winner ?? (ours >= theirs ? 0 : 1)) === 0) audio.playVictory();
        else audio.playDefeat();
      } else if (next.event.type === "canasta") audio.playCanasta();
      else if (next.event.type === "morto") audio.playMorto();
      else if (next.event.type === "discard") audio.playDiscard();
      else if (["draw", "pile", "refuse"].includes(next.event.type)) audio.playDraw();
      else audio.playMeld();
    },
    [record, settings.soundEnabled],
  );

  // Vez do computador: uma jogada por vez, com pausa entre elas.
  useEffect(() => {
    if (screen !== "playing" || !state || state.phase === "over" || state.turn === 0) return;
    const planned = planRef.current?.state === state && planRef.current.actions.length ? planRef.current.actions : null;
    const [action, ...rest] = planned ?? chooseCpuActions(state, settings.difficulty);
    const pace = PACE[settings.speed];
    const delay = action.type === "draw" || action.type === "pile" ? pace.draw : action.type === "discard" ? pace.discard : pace.meld;
    const timer = window.setTimeout(() => {
      const next = play(state, action);
      if (typeof next === "string") return;
      planRef.current = { state: next, actions: next.turn === state.turn ? rest : [] };
      commit(next);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [commit, screen, settings.difficulty, settings.speed, state]);

  useEffect(() => {
    if (!over || screen !== "playing") return;
    const timer = window.setTimeout(() => setResultOpen(true), RESULT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [over, screen]);

  /** Tenta a jogada da pessoa; se a regra não deixa, mostra o motivo. */
  const attempt = useCallback(
    (action: BuracoAction) => {
      if (!myTurn || !state) return false;
      const next = play(state, action);
      if (typeof next === "string") {
        setError(next);
        return false;
      }
      commit(next);
      return true;
    },
    [commit, myTurn, state],
  );

  const toggleCard = useCallback((card: Card) => {
    setError(null);
    setSelected((current) => (current.includes(card) ? current.filter((held) => held !== card) : [...current, card]));
  }, []);

  const draw = useCallback(() => {
    void audioRef.current?.unlock();
    attempt({ type: "draw" });
  }, [attempt]);

  const takePile = useCallback(() => {
    if (!myTurn || !state) return;
    void audioRef.current?.unlock();
    if (state.rules.pile === "free" || !state.pile.length || state.pileBlocked) {
      attempt({ type: "pile" });
      return;
    }
    const uses = pileUses(state);
    if (selected.length) {
      // Cartas marcadas dizem como justificar: num jogo novo ou num que já está na mesa.
      const cards = [...selected, state.pile[state.pile.length - 1]];
      const targets: MeldUse[] = [{ cards }, ...state.melds[teamOf(state.turn)].map((_, meld) => ({ cards, meld }))];
      const valid = targets.filter((use) => typeof play(state, { type: "pile", use }) !== "string");
      if (valid.length === 1) attempt({ type: "pile", use: valid[0] });
      else if (valid.length) setPileChoices(valid);
      else attempt({ type: "pile", use: { cards } });
      return;
    }
    if (!uses.length) setError("justify");
    else if (uses.length === 1) attempt({ type: "pile", use: uses[0] });
    else setPileChoices(uses);
  }, [attempt, myTurn, selected, state]);

  /** Baixa as cartas marcadas: jogo novo ou, se não formam um, no único jogo da mesa em que cabem. */
  const layDown = useCallback(() => {
    if (!myTurn || !state) return;
    const melds = state.melds[teamOf(state.turn)];
    if (play(state, { type: "meld", cards: selected }) === "invalidMeld") {
      const fits = melds.map((_, meld) => meld).filter((meld) => play(state, { type: "meld", cards: selected, meld }) !== "invalidMeld");
      if (fits.length === 1) {
        attempt({ type: "meld", cards: selected, meld: fits[0] });
        return;
      }
    }
    attempt({ type: "meld", cards: selected });
  }, [attempt, myTurn, selected, state]);

  const addTo = useCallback((meld: number) => attempt({ type: "meld", cards: selected, meld }), [attempt, selected]);

  const discard = useCallback(() => {
    if (selected.length === 1) attempt({ type: "discard", card: selected[0] });
  }, [attempt, selected]);

  const begin = useCallback((next: BuracoState) => {
    void audioRef.current?.unlock();
    setState(next);
    setSelected([]);
    setError(null);
    setPileChoices(null);
    setResultOpen(false);
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const startGame = useCallback(() => begin(createGame(settings.mode, settings.rules)), [begin, settings.mode, settings.rules]);

  const startNextRound = useCallback(() => {
    if (state?.phase === "over") begin(nextRound(state));
  }, [begin, state]);

  const resumeGame = useCallback(() => {
    void audioRef.current?.unlock();
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const goToMenu = useCallback(() => {
    setResultOpen(false);
    setPileChoices(null);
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

  const updateSettingsField = useCallback(<K extends keyof BuracoSettings>(field: K, value: BuracoSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const updateRules = useCallback((changes: Partial<BuracoRules>) => {
    setSettings((current) => ({ ...current, rules: { ...current.rules, ...changes } }));
  }, []);

  const shareResult = useCallback(async (text: string, copiedMessage: string) => {
    const url = `${window.location.origin}/buraco`;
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

  const winner = useMemo(() => (state ? matchWinner(state) : null), [state]);

  return {
    settings,
    screen,
    state,
    selected,
    error,
    pileChoices,
    resultOpen,
    record,
    statusMessage,
    myTurn,
    winner,
    canResume: state !== null && winner === null,
    toggleCard,
    draw,
    takePile,
    choosePile: (use: MeldUse) => attempt({ type: "pile", use }),
    closePileChoices: () => setPileChoices(null),
    layDown,
    addTo,
    discard,
    undo: () => attempt({ type: "undo" }),
    refuse: () => attempt({ type: "refuse" }),
    startGame,
    startNextRound,
    resumeGame,
    goToMenu,
    toggleSettings,
    closeResult: () => setResultOpen(false),
    updateSettingsField,
    updateRules,
    shareResult,
  };
}
