"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chooseCpuAction } from "@/components/poker/game/ai";
import { act, createMatch, dealNext, handsRevealed, HUMAN, inHand, optionsFor, startHand } from "@/components/poker/game/engine";
import type { PokerAction, PokerRecord, PokerScreen, PokerSettings, PokerState } from "@/components/poker/game/types";
import { PokerAudioController } from "@/components/poker/services/audio";
import {
  defaultPokerSettings,
  emptyPokerRecord,
  loadPokerGame,
  loadPokerRecord,
  loadPokerSettings,
  savePokerGame,
  savePokerRecord,
  savePokerSettings,
} from "@/components/poker/services/storage";

/** Tempos em ms. `idle` vale quando a pessoa já saiu da mão e só assiste. */
const PACE = {
  normal: { cpu: 950, deal: 750, reveal: 1300, idle: 420 },
  fast: { cpu: 380, deal: 350, reveal: 750, idle: 160 },
};
const RESULT_DELAY_MS = 1800;

/** Um passo do jogo que não depende da pessoa: jogada do computador ou próxima carta. */
const autoStep = (state: PokerState) =>
  state.phase === "betting" ? act(state, chooseCpuAction(state)) : dealNext(state);

export function usePokerGame() {
  const [settings, setSettings] = useState<PokerSettings>(defaultPokerSettings);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<PokerScreen>("menu");
  const [state, setState] = useState<PokerState | null>(null);
  const [resultOpen, setResultOpen] = useState(false);
  const [record, setRecord] = useState<PokerRecord>(emptyPokerRecord);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<PokerAudioController | null>(null);
  /** Tela de onde os ajustes foram abertos, para voltar a ela. */
  const settingsOriginRef = useRef<PokerScreen>("menu");

  useEffect(() => {
    audioRef.current = new PokerAudioController();
    setSettings(loadPokerSettings());
    setRecord(loadPokerRecord());
    setState(loadPokerGame());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) savePokerSettings(settings);
  }, [loaded, settings]);

  useEffect(() => {
    if (loaded) savePokerGame(state && state.phase !== "over" ? state : null);
  }, [loaded, state]);

  const playing = screen === "playing" && state !== null;
  const isHumanTurn = playing && state.phase === "betting" && state.turn === HUMAN;
  const humanInHand = state !== null && inHand(state.players[HUMAN]);

  const playSounds = useCallback((previous: PokerState, next: PokerState) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (next.phase === "over") {
      if (next.place === 1) audio.playVictory();
      else audio.playDefeat();
    } else if (next.result) {
      if (next.result.won[HUMAN] > 0) audio.playWinHand();
      else audio.playChips();
    } else if (next.board.length > previous.board.length || next.hand > previous.hand) {
      audio.playCard();
    } else if (previous.turn !== null) {
      const move = next.players[previous.turn].lastMove;
      if (move === "fold") audio.playFold();
      else if (move === "check") audio.playCheck();
      else audio.playChips();
    }
    if (next.phase === "betting" && next.turn === HUMAN && previous.turn !== HUMAN) audio.playTurn();
  }, []);

  /** Aplica um novo estado e tudo o que ele provoca: sons e recordes. */
  const commit = useCallback(
    (previous: PokerState, next: PokerState) => {
      if (next === previous) return;
      setState(next);
      if (settings.soundEnabled) playSounds(previous, next);
      if (next.result && !previous.result) {
        const over = next.phase === "over";
        const won = over && next.place === 1;
        const streak = over ? (won ? record.streak + 1 : 0) : record.streak;
        const nextRecord = {
          wins: record.wins + (won ? 1 : 0),
          losses: record.losses + (over && !won ? 1 : 0),
          streak,
          bestStreak: Math.max(record.bestStreak, streak),
          biggestPot: Math.max(record.biggestPot, next.result.won[HUMAN]),
        };
        setRecord(nextRecord);
        savePokerRecord(nextRecord);
      }
    },
    [playSounds, record, settings.soundEnabled],
  );

  // Vez do computador e abertura das cartas da mesa.
  useEffect(() => {
    if (!playing || isHumanTurn || (state.phase !== "betting" && state.phase !== "deal")) return;
    const pace = PACE[settings.speed];
    const delay = handsRevealed(state) ? pace.reveal : !humanInHand ? pace.idle : state.phase === "deal" ? pace.deal : pace.cpu;
    const timer = window.setTimeout(() => commit(state, autoStep(state)), delay);
    return () => window.clearTimeout(timer);
  }, [commit, humanInHand, isHumanTurn, playing, settings.speed, state]);

  const over = state?.phase === "over";
  useEffect(() => {
    if (!over) return;
    // Dá tempo de ver as cartas da última mão antes do resumo.
    const timer = window.setTimeout(() => setResultOpen(true), RESULT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [over]);

  const options = useMemo(() => (isHumanTurn && state ? optionsFor(state, HUMAN) : null), [isHumanTurn, state]);

  const play = useCallback(
    (action: PokerAction) => {
      if (!isHumanTurn || !state) return;
      void audioRef.current?.unlock();
      commit(state, act(state, action));
    },
    [commit, isHumanTurn, state],
  );

  const canSkip = playing && !humanInHand && (state.phase === "betting" || state.phase === "deal");
  const skipHand = useCallback(() => {
    if (!canSkip || !state) return;
    let next = state;
    while (next.phase === "betting" || next.phase === "deal") next = autoStep(next);
    commit(state, next);
  }, [canSkip, commit, state]);

  const canDeal = playing && state.phase === "handOver";
  const nextHand = useCallback(() => {
    if (canDeal && state) commit(state, startHand(state));
  }, [canDeal, commit, state]);

  const startGame = useCallback(() => {
    void audioRef.current?.unlock();
    setState(createMatch(settings.opponents, settings.difficulty, settings.blindPace));
    setResultOpen(false);
    setStatusMessage("");
    setScreen("playing");
  }, [settings.blindPace, settings.difficulty, settings.opponents]);

  const resumeGame = useCallback(() => {
    void audioRef.current?.unlock();
    setStatusMessage("");
    setScreen("playing");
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

  const updateSettingsField = useCallback(<K extends keyof PokerSettings>(field: K, value: PokerSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const shareResult = useCallback(async (text: string, copiedMessage: string) => {
    const url = `${window.location.origin}/poker`;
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

  return {
    settings,
    screen,
    state,
    options,
    record,
    resultOpen,
    statusMessage,
    canResume: state !== null && state.phase !== "over",
    canSkip,
    canDeal,
    play,
    skipHand,
    nextHand,
    startGame,
    resumeGame,
    goToMenu,
    toggleSettings,
    closeResult: () => setResultOpen(false),
    updateSettingsField,
    shareResult,
  };
}
