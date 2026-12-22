"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  autoStep,
  canAutoComplete,
  dealGame,
  findBestTarget,
  findSafeMove,
  fitsTarget,
  getMovingCards,
  hasMoves,
  isValidDeal,
  isWon,
  MAX_DEAL,
  maxSequenceLength,
  moveCards,
} from "@/components/freecell/game/engine";
import { planMove, solve, type SolveResult } from "@/components/freecell/game/solver";
import type {
  FreecellMove,
  FreecellRecord,
  FreecellResult,
  FreecellScreen,
  FreecellSettings,
  FreecellSource,
  FreecellState,
  FreecellTarget,
} from "@/components/freecell/game/types";
import {
  defaultFreecellSettings,
  emptyFreecellRecord,
  loadFreecellGame,
  loadFreecellRecord,
  loadFreecellSettings,
  loadLastFreecellResult,
  saveFreecellGame,
  saveFreecellRecord,
  saveFreecellSettings,
  saveLastFreecellResult,
} from "@/components/freecell/services/storage";
import { SolitaireAudioController } from "@/components/solitaire/services/audio";

const HISTORY_LIMIT = 400;
const AUTO_STEP_MS = 90;
const HINT_MS = 2200;

type Plan = Extract<SolveResult, { status: "solved" }>["plan"];

/** Aviso para a tela traduzir. */
export type FreecellStatus =
  | { kind: "tooMany"; limit: number }
  | { kind: "thinking" | "impossible" | "unknown" | "badDeal" | "unsolvedDeal" | "copied" };

function randomDeal() {
  return 1 + Math.floor(Math.random() * MAX_DEAL);
}

export function useFreecellGame() {
  const [settings, setSettings] = useState<FreecellSettings>(defaultFreecellSettings);
  const [screen, setScreen] = useState<FreecellScreen>("menu");
  const [game, setGame] = useState<FreecellState>(() => dealGame(1));
  const [history, setHistory] = useState<FreecellState[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [record, setRecord] = useState<FreecellRecord>(emptyFreecellRecord);
  const [lastResult, setLastResult] = useState<FreecellResult | null>(null);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [hint, setHint] = useState<FreecellMove | null>(null);
  const [status, setStatus] = useState<FreecellStatus | null>(null);
  const [preparing, setPreparing] = useState(false);
  const audioRef = useRef<SolitaireAudioController | null>(null);
  const gameRef = useRef(game);
  const elapsedRef = useRef(elapsedSeconds);
  const settingsRef = useRef(settings);
  const settingsReturnRef = useRef<FreecellScreen>("menu");
  /** Solução conhecida para as posições já vistas: seguir a Dica nunca anda em círculos. */
  const planRef = useRef<Plan>(new Map());
  /** Cada busca ganha um número; a anterior para quando ele muda. */
  const searchRef = useRef(0);
  gameRef.current = game;
  elapsedRef.current = elapsedSeconds;
  settingsRef.current = settings;

  useEffect(() => {
    audioRef.current = new SolitaireAudioController();
    setSettings(loadFreecellSettings());
    setRecord(loadFreecellRecord());
    setLastResult(loadLastFreecellResult());
    setHasSavedGame(loadFreecellGame() !== null);
    return () => {
      searchRef.current += 1;
    };
  }, []);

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
    saveFreecellGame({ state: game, elapsedSeconds });
  }, [elapsedSeconds, game, screen, started]);

  useEffect(() => {
    if (!hint) {
      return;
    }
    const timer = window.setTimeout(() => setHint(null), HINT_MS);
    return () => window.clearTimeout(timer);
  }, [hint]);

  const playSound = useCallback((sound: "place" | "foundation" | "invalid") => {
    if (!settingsRef.current.soundEnabled) {
      return;
    }
    const audio = audioRef.current;
    if (sound === "place") audio?.playPlace();
    else if (sound === "foundation") audio?.playFoundation();
    else audio?.playInvalid();
  }, []);

  /** Troca a posição na tela e abandona a busca que era da anterior. */
  const show = useCallback((next: FreecellState) => {
    searchRef.current += 1;
    gameRef.current = next;
    setGame(next);
    setHint(null);
    setStatus(null);
  }, []);

  const updateRecord = useCallback((update: (current: FreecellRecord) => FreecellRecord) => {
    setRecord((current) => {
      const next = update(current);
      saveFreecellRecord(next);
      return next;
    });
  }, []);

  const begin = useCallback(
    (state: FreecellState, countAsPlayed: boolean) => {
      show(state);
      setHistory([]);
      setElapsedSeconds(0);
      saveFreecellGame(null);
      setHasSavedGame(false);
      if (countAsPlayed) {
        updateRecord((current) => ({ ...current, played: current.played + 1 }));
      }
      setScreen("playing");
    },
    [show, updateRecord],
  );

  /** Começa a partida pedida ou uma sorteada. Só entra na mesa quando a busca acha uma solução. */
  const startGame = useCallback(
    async (requested?: number) => {
      if (requested !== undefined && !isValidDeal(requested)) {
        setStatus({ kind: "badDeal" });
        return;
      }
      searchRef.current += 1;
      const id = searchRef.current;
      setPreparing(true);
      setStatus(null);
      void audioRef.current?.unlock();
      try {
        for (;;) {
          const state = dealGame(requested ?? randomDeal());
          const result = await solve(state, () => searchRef.current !== id);
          if (!result) {
            return;
          }
          if (result.status === "solved") {
            planRef.current = result.plan;
            begin(state, true);
            return;
          }
          if (requested !== undefined) {
            setStatus({ kind: "unsolvedDeal" });
            return;
          }
        }
      } finally {
        setPreparing(false);
      }
    },
    [begin],
  );

  const restartDeal = useCallback(() => {
    const current = gameRef.current;
    begin(dealGame(current.deal), isWon(current));
  }, [begin]);

  const continueGame = useCallback(async () => {
    void audioRef.current?.unlock();
    const saved = loadFreecellGame();
    if (!saved) {
      await startGame();
      return;
    }
    planRef.current = new Map();
    show(saved.state);
    setHistory([]);
    setElapsedSeconds(saved.elapsedSeconds);
    setScreen("playing");
  }, [show, startGame]);

  const goToMenu = useCallback(() => {
    const current = gameRef.current;
    setHasSavedGame(loadFreecellGame() !== null && !isWon(current));
    setStatus(null);
    setScreen("menu");
  }, []);

  const openSettings = useCallback(() => {
    setScreen((current) => {
      if (current !== "settings") {
        settingsReturnRef.current = current;
      }
      return "settings";
    });
  }, []);

  const closeSettings = useCallback(() => setScreen(settingsReturnRef.current), []);

  const updateSettingsField = useCallback(<K extends keyof FreecellSettings>(field: K, value: FreecellSettings[K]) => {
    const next = { ...settingsRef.current, [field]: value };
    settingsRef.current = next;
    setSettings(next);
    saveFreecellSettings(next);
  }, []);

  /** Avisa quando a sequência encaixa, mas faltam espaços vazios para levá-la inteira. */
  const explainRefusal = useCallback((source: FreecellSource, targets: FreecellTarget[]) => {
    const current = gameRef.current;
    const cards = getMovingCards(current, source);
    const limits = targets
      .filter((target) => fitsTarget(current, cards, target))
      .map((target) => maxSequenceLength(current, target))
      .filter((limit) => cards.length > limit);
    if (limits.length) {
      setStatus({ kind: "tooMany", limit: Math.max(...limits) });
    }
  }, []);

  /** Tenta uma jogada; devolve se ela valeu. */
  const tryMove = useCallback(
    (source: FreecellSource, target: FreecellTarget) => {
      const previous = gameRef.current;
      if (screen !== "playing" || canAutoComplete(previous)) {
        return false;
      }
      const next = moveCards(previous, source, target);
      if (!next) {
        if (source.zone !== target.zone || source.index !== target.index) {
          explainRefusal(source, [target]);
        }
        return false;
      }
      setHistory((current) => [...current.slice(-(HISTORY_LIMIT - 1)), previous]);
      show(next);
      playSound(target.zone === "foundation" ? "foundation" : "place");
      return true;
    },
    [explainRefusal, playSound, screen, show],
  );

  /** Toque em uma carta: manda para o melhor destino, se houver. */
  const autoMove = useCallback(
    (source: FreecellSource) => {
      if (screen !== "playing") {
        return false;
      }
      const current = gameRef.current;
      const target = findBestTarget(current, source);
      if (!target) {
        playSound("invalid");
        explainRefusal(
          source,
          current.tableau.map((_, index) => ({ zone: "tableau", index })),
        );
        return false;
      }
      return tryMove(source, target);
    },
    [explainRefusal, playSound, screen, tryMove],
  );

  const undo = useCallback(() => {
    if (screen !== "playing" || !history.length) {
      return;
    }
    show(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  }, [history, screen, show]);

  /** Dica: a próxima jogada de uma solução completa a partir daqui, ou o aviso de que não há mais solução. */
  const showHint = useCallback(async () => {
    const current = gameRef.current;
    if (screen !== "playing" || canAutoComplete(current)) {
      return;
    }
    const known = findSafeMove(current) ?? planMove(current, planRef.current);
    if (known) {
      setStatus(null);
      setHint(known);
      return;
    }
    searchRef.current += 1;
    const id = searchRef.current;
    setHint(null);
    setStatus({ kind: "thinking" });
    const result = await solve(current, () => searchRef.current !== id);
    if (!result || searchRef.current !== id) {
      return;
    }
    if (result.status !== "solved") {
      setStatus({ kind: result.status });
      return;
    }
    result.plan.forEach((step, key) => planRef.current.set(key, step));
    setStatus(null);
    setHint(planMove(current, result.plan));
  }, [screen]);

  const applyVictory = useCallback(() => {
    const final = gameRef.current;
    const result: FreecellResult = { deal: final.deal, moves: final.moves, elapsedSeconds: elapsedRef.current };
    setLastResult(result);
    saveLastFreecellResult(result);
    saveFreecellGame(null);
    setHasSavedGame(false);
    updateRecord((current) => ({
      wins: current.wins + 1,
      // Uma partida continuada de outra visita pode não ter sido contada ao começar.
      played: Math.max(current.played, current.wins + 1),
      bestTimeSeconds: current.bestTimeSeconds === null ? result.elapsedSeconds : Math.min(current.bestTimeSeconds, result.elapsedSeconds),
      bestMoves: current.bestMoves === null ? result.moves : Math.min(current.bestMoves, result.moves),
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

  // Cartas que sobem sozinhas: as seguras (se ligado) e o final da partida. Não entram no "Desfazer".
  useEffect(() => {
    if (screen !== "playing" || !autoStep(game, settings.autoFoundation)) {
      return;
    }
    const timer = window.setTimeout(() => {
      const next = autoStep(gameRef.current, settingsRef.current.autoFoundation);
      if (next) {
        show(next);
        playSound("foundation");
      }
    }, AUTO_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [game, playSound, screen, settings.autoFoundation, show]);

  const shareResult = useCallback(async (text: string, deal: number | null) => {
    const base = window.location.href.split(/[?#]/)[0];
    const url = deal === null ? base : `${base}?deal=${deal}`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setStatus({ kind: "copied" });
      }
    } catch {
      // A pessoa fechou o menu de compartilhar ou o navegador não deixou copiar.
    }
  }, []);

  const autoCompleting = screen === "playing" && canAutoComplete(game);

  return {
    settings,
    screen,
    game,
    elapsedSeconds,
    record,
    lastResult,
    hasSavedGame,
    hint,
    status,
    preparing,
    canUndo: screen === "playing" && history.length > 0 && !autoCompleting,
    autoCompleting,
    stuck: screen === "playing" && !isWon(game) && !hasMoves(game),
    startGame,
    restartDeal,
    continueGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    tryMove,
    autoMove,
    undo,
    showHint,
    shareResult,
  };
}
