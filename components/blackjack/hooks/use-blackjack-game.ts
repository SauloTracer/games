"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  act,
  answerInsurance,
  canDeal,
  createGame,
  deal,
  dealerStep,
  isNatural,
  legalActions,
  refill,
  setBet,
} from "@/components/blackjack/game/engine";
import { basicStrategy } from "@/components/blackjack/game/strategy";
import type {
  BlackjackAction,
  BlackjackRecord,
  BlackjackRules,
  BlackjackScreen,
  BlackjackSettings,
  BlackjackState,
} from "@/components/blackjack/game/types";
import { BlackjackAudioController } from "@/components/blackjack/services/audio";
import {
  defaultBlackjackSettings,
  emptyBlackjackRecord,
  loadBlackjackGame,
  loadBlackjackRecord,
  loadBlackjackSettings,
  saveBlackjackGame,
  saveBlackjackRecord,
  saveBlackjackSettings,
} from "@/components/blackjack/services/storage";

/** Tempo em ms de cada passo do crupiê e entre uma carta e outra na distribuição. */
const PACE = {
  normal: { dealer: 850, card: 130 },
  fast: { dealer: 350, card: 50 },
};

function nextRecord(record: BlackjackRecord, state: BlackjackState): BlackjackRecord {
  const won = state.net > 0;
  // Empate não soma nem interrompe a sequência.
  const streak = won ? record.streak + 1 : state.net < 0 ? 0 : record.streak;
  return {
    rounds: record.rounds + 1,
    wins: record.wins + (won ? 1 : 0),
    losses: record.losses + (state.net < 0 ? 1 : 0),
    pushes: record.pushes + (state.net === 0 ? 1 : 0),
    blackjacks: record.blackjacks + (isNatural(state.hands[0]) ? 1 : 0),
    streak,
    bestStreak: Math.max(record.bestStreak, streak),
    bestChips: Math.max(record.bestChips, state.chips),
  };
}

export function useBlackjackGame() {
  const [settings, setSettings] = useState<BlackjackSettings>(defaultBlackjackSettings);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<BlackjackScreen>("menu");
  const [state, setState] = useState<BlackjackState | null>(null);
  const [record, setRecord] = useState<BlackjackRecord>(emptyBlackjackRecord);
  const [tip, setTip] = useState<BlackjackAction | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const audioRef = useRef<BlackjackAudioController | null>(null);
  /** Tela de onde os ajustes foram abertos, para voltar a ela. */
  const settingsOriginRef = useRef<BlackjackScreen>("menu");

  useEffect(() => {
    audioRef.current = new BlackjackAudioController();
    const savedSettings = loadBlackjackSettings();
    setSettings(savedSettings);
    setRecord(loadBlackjackRecord());
    setState(loadBlackjackGame() ?? createGame(savedSettings.rules));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveBlackjackSettings(settings);
  }, [loaded, settings]);

  useEffect(() => {
    if (loaded && state) saveBlackjackGame(state);
  }, [loaded, state]);

  const pace = PACE[settings.speed];
  const sound = settings.soundEnabled ? audioRef.current : null;

  // O crupiê joga sozinho, uma carta por vez, e no fim paga a rodada.
  useEffect(() => {
    if (screen !== "playing" || state?.phase !== "dealer") return;
    // Rodada decidida já na distribuição: espera as quatro cartas aparecerem.
    const justDealt = state.dealer.length === 2 && isNatural(state.hands[0]);
    const timer = window.setTimeout(
      () => {
        const next = dealerStep(state);
        setState(next);
        if (next.phase !== "over") {
          sound?.playCards(1);
          return;
        }
        const updated = nextRecord(record, next);
        setRecord(updated);
        saveBlackjackRecord(updated);
        if (next.net > 0) {
          if (next.hands.some((hand) => hand.outcome === "blackjack")) sound?.playBlackjack();
          else sound?.playWin();
        } else if (next.net < 0) sound?.playLose();
        else sound?.playPush();
      },
      pace.dealer + (justDealt ? pace.card * 4 : 0),
    );
    return () => window.clearTimeout(timer);
  }, [pace, record, screen, sound, state]);

  const actions = useMemo(() => (state && screen === "playing" ? legalActions(state) : []), [screen, state]);

  const changeBet = useCallback(
    (bet: number) => {
      void audioRef.current?.unlock();
      sound?.playChip();
      setState((current) => (current ? setBet(current, bet) : current));
    },
    [sound],
  );

  const dealRound = useCallback(() => {
    if (!state || !canDeal(state)) return;
    void audioRef.current?.unlock();
    sound?.playCards(4);
    setTip(null);
    setStatusMessage("");
    setState(deal(state, settings.rules));
  }, [settings.rules, sound, state]);

  const play = useCallback(
    (action: BlackjackAction) => {
      if (!state || !actions.includes(action)) return;
      if (action === "hit" || action === "double") sound?.playCards(1);
      if (action === "split") sound?.playCards(2);
      setTip(null);
      setState(act(state, action));
    },
    [actions, sound, state],
  );

  const insure = useCallback((accept: boolean) => {
    setState((current) => (current ? answerInsurance(current, accept) : current));
  }, []);

  const showTip = useCallback(() => {
    if (state) setTip(basicStrategy(state));
  }, [state]);

  const enterTable = useCallback(() => {
    void audioRef.current?.unlock();
    setStatusMessage("");
    setScreen("playing");
  }, []);

  const getMoreChips = useCallback(() => {
    setState((current) => (current ? refill(current) : current));
  }, []);

  const restart = useCallback(() => {
    setTip(null);
    setState(createGame(settings.rules));
    enterTable();
  }, [enterTable, settings.rules]);

  const goToMenu = useCallback(() => setScreen("menu"), []);

  const toggleSettings = useCallback(() => {
    if (screen === "settings") {
      setScreen(settingsOriginRef.current);
    } else {
      settingsOriginRef.current = screen;
      setScreen("settings");
    }
  }, [screen]);

  const updateSettingsField = useCallback(<K extends keyof BlackjackSettings>(field: K, value: BlackjackSettings[K]) => {
    setSettings((current) => ({ ...current, [field]: value }));
  }, []);

  const updateRule = useCallback(<K extends keyof BlackjackRules>(field: K, value: BlackjackRules[K]) => {
    setSettings((current) => ({ ...current, rules: { ...current.rules, [field]: value } }));
  }, []);

  const shareResult = useCallback(async (text: string, copiedMessage: string) => {
    const url = `${window.location.origin}/blackjack`;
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
    record,
    actions,
    tip,
    statusMessage,
    cardMs: pace.card,
    changeBet,
    dealRound,
    play,
    insure,
    showTip,
    enterTable,
    getMoreChips,
    restart,
    goToMenu,
    toggleSettings,
    updateSettingsField,
    updateRule,
    shareResult,
  };
}
