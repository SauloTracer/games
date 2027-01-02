"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DAILY_LENGTH,
  dailyAnswer,
  pickHint,
  plainWord,
  randomAnswer,
  roundStatus,
  scoreGuess,
  todayKey,
} from "@/components/secret-word/game/engine";
import type { SecretWordRecord, SecretWordRound, SecretWordScreen, SecretWordSettings } from "@/components/secret-word/game/types";
import { loadVocabulary } from "@/components/secret-word/game/vocabulary";
import { SecretWordAudio } from "@/components/secret-word/services/audio";
import {
  addRecent,
  defaultSecretWordSettings,
  emptySecretWordRecord,
  loadRecent,
  loadRecords,
  loadRound,
  loadSettings,
  recordKey,
  saveRecords,
  saveRound,
  saveSettings,
} from "@/components/secret-word/services/storage";
import type { Language } from "@/lib/i18n";

/** Aviso curto sobre a tentativa; `id` muda a cada aviso para repetir a animação. */
export type SecretWordNotice = { id: number; kind: "short" | "unknown" | "repeated" };

export function useSecretWord(language: Language) {
  const [settings, setSettings] = useState<SecretWordSettings>(defaultSecretWordSettings);
  const [screen, setScreen] = useState<SecretWordScreen>("menu");
  const [round, setRound] = useState<SecretWordRound | null>(null);
  const [savedFree, setSavedFree] = useState<SecretWordRound | null>(null);
  const [daily, setDaily] = useState<SecretWordRound | null>(null);
  const [typed, setTyped] = useState("");
  const [notice, setNotice] = useState<SecretWordNotice | null>(null);
  const [records, setRecords] = useState<Record<string, SecretWordRecord>>({});
  const audioRef = useRef<SecretWordAudio | null>(null);
  const checkingRef = useRef(false);
  const noticeId = useRef(0);

  const status = round ? roundStatus(round) : "playing";
  const canPlay = screen === "game" && round !== null && status === "playing";

  const open = useCallback(
    (next: SecretWordRound) => {
      setRound(next);
      setTyped("");
      setNotice(null);
      setScreen("game");
      void loadVocabulary(language);
    },
    [language],
  );

  const startDaily = useCallback(() => {
    const date = todayKey();
    const saved = loadRound(language, "daily");
    if (saved?.date === date) {
      open(saved);
      return;
    }
    const next: SecretWordRound = { mode: "daily", date, length: DAILY_LENGTH, answer: dailyAnswer(language, date), guesses: [], hintIndex: null };
    saveRound(language, next);
    setDaily(next);
    open(next);
  }, [language, open]);

  useEffect(() => {
    audioRef.current = new SecretWordAudio();
    setSettings(loadSettings());
    setRecords(loadRecords());
    setSavedFree(loadRound(language, "free"));
    const savedDaily = loadRound(language, "daily");
    setDaily(savedDaily?.date === todayKey() ? savedDaily : null);
    // Desafio do dia (/secret-word?desafio=1): entra direto na partida.
    if (new URLSearchParams(window.location.search).has("desafio")) startDaily();
  }, [language, startDaily]);

  const update = useCallback(
    (next: SecretWordRound) => {
      setRound(next);
      saveRound(language, next);
      if (next.mode === "daily") setDaily(next);
      else setSavedFree(roundStatus(next) === "playing" ? next : null);
    },
    [language],
  );

  const startFree = useCallback(() => {
    const answer = randomAnswer(language, settings.length, loadRecent(language));
    addRecent(language, answer);
    const next: SecretWordRound = { mode: "free", date: null, length: settings.length, answer, guesses: [], hintIndex: null };
    update(next);
    open(next);
  }, [language, open, settings.length, update]);

  const resumeFree = useCallback(() => {
    if (savedFree) open(savedFree);
  }, [open, savedFree]);

  const updateSetting = useCallback(<K extends keyof SecretWordSettings>(field: K, value: SecretWordSettings[K]) => {
    setSettings((previous) => {
      const next = { ...previous, [field]: value };
      saveSettings(next);
      return next;
    });
  }, []);

  const play = (sound: (audio: SecretWordAudio) => void) => {
    if (settings.soundEnabled && audioRef.current) sound(audioRef.current);
  };

  const warn = (kind: SecretWordNotice["kind"]) => {
    noticeId.current += 1;
    setNotice({ id: noticeId.current, kind });
    play((audio) => audio.refuse());
  };

  const typeLetter = (letter: string) => {
    if (!canPlay || checkingRef.current || typed.length >= round.length) return;
    setTyped(typed + letter);
    setNotice(null);
    play((audio) => audio.key());
  };

  const erase = () => {
    if (!canPlay || checkingRef.current) return;
    setTyped(typed.slice(0, -1));
    setNotice(null);
  };

  const hint = () => {
    if (!canPlay || round.hintIndex !== null) return;
    const hintIndex = pickHint(round);
    if (hintIndex !== null) update({ ...round, hintIndex });
  };

  const finish = (finished: SecretWordRound) => {
    const won = roundStatus(finished) === "won";
    const key = recordKey(language, finished.length);
    // Lê de novo do navegador: outra aba pode ter terminado uma partida.
    const all = loadRecords();
    const before = all[key] ?? emptySecretWordRecord;
    const streak = won ? before.streak + 1 : 0;
    const attempts = finished.guesses.length;
    const counts = won && finished.hintIndex === null;
    const next = {
      ...all,
      [key]: {
        played: before.played + 1,
        wins: before.wins + (won ? 1 : 0),
        streak,
        bestStreak: Math.max(before.bestStreak, streak),
        bestAttempts: counts ? Math.min(before.bestAttempts ?? attempts, attempts) : before.bestAttempts,
      },
    };
    saveRecords(next);
    setRecords(next);
    play((audio) => audio.finish(won));
  };

  const submit = async () => {
    if (!canPlay || checkingRef.current) return;
    if (typed.length < round.length) {
      warn("short");
      return;
    }
    if (round.guesses.includes(typed)) {
      warn("repeated");
      return;
    }
    if (!settings.anyLetters && typed !== plainWord(round.answer)) {
      checkingRef.current = true;
      const words = await loadVocabulary(language);
      checkingRef.current = false;
      if (words && !words[round.length].has(typed)) {
        warn("unknown");
        return;
      }
    }
    const next = { ...round, guesses: [...round.guesses, typed] };
    update(next);
    setTyped("");
    setNotice(null);
    play((audio) => audio.marks(scoreGuess(round.answer, typed)));
    if (roundStatus(next) !== "playing") finish(next);
  };

  const keyRef = useRef<(event: KeyboardEvent) => void>(() => {});
  keyRef.current = (event) => {
    if (!canPlay || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (target?.closest("input, select, textarea")) return;
    if (event.key === "Enter") {
      // Com um botão ou link em foco, o Enter é dele.
      if (target?.closest("button, a")) return;
      event.preventDefault();
      void submit();
    } else if (event.key === "Backspace") {
      event.preventDefault();
      erase();
    } else if ([...event.key].length === 1) {
      const letter = plainWord(event.key);
      if (/^[a-z]$/.test(letter) || (letter === "ñ" && language === "es")) typeLetter(letter);
    }
  };

  useEffect(() => {
    const handler = (event: KeyboardEvent) => keyRef.current(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return {
    settings,
    screen,
    round,
    status,
    typed,
    notice,
    savedFree,
    daily,
    recordFor: (length: SecretWordSettings["length"]) => records[recordKey(language, length)] ?? emptySecretWordRecord,
    setScreen,
    startFree,
    startDaily,
    resumeFree,
    updateSetting,
    typeLetter,
    erase,
    submit,
    hint,
  };
}
