"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { computerKeys, type KeyFlash } from "@/components/clef/components/piano";
import {
  advanceTalk,
  askHint,
  attackTimeout,
  finishRhythm,
  pressKey,
  skipLesson,
  skipTalk,
  startRun,
  starsFor,
  stepBack,
  wakeUp,
  type Context,
  type Effect,
  type Mastery,
  type Result,
  type Run,
} from "@/components/clef/game/engine";
import { SONGS } from "@/components/clef/game/music";
import { getLevel, getRegion, LEVEL_IDS, type LevelId } from "@/components/clef/game/world";
import { ClefAudio } from "@/components/clef/services/audio";
import { connectMidi, isMidiSupported } from "@/components/clef/services/midi";
import {
  defaultClefSettings,
  emptyClefProgress,
  loadClefProgress,
  loadClefRun,
  loadClefSettings,
  saveClefProgress,
  saveClefRun,
  saveClefSettings,
  type ClefProgress,
  type ClefSettings,
} from "@/components/clef/services/storage";

export type ClefScreen = "menu" | "settings" | "songbook" | "pages" | "playing";
export type MidiStatus = { state: "off" | "unsupported" | "failed" | "on"; count: number };

type Talk = Record<string, { intro: string[][]; npc: string[][]; page: string }>;

export function useClefGame() {
  const { language, messages } = useLanguage();
  const [screen, setScreen] = useState<ClefScreen>("menu");
  const [settings, setSettings] = useState<ClefSettings>(() => defaultClefSettings(language));
  const [progress, setProgress] = useState<ClefProgress>(emptyClefProgress);
  const [run, setRunState] = useState<Run | null>(null);
  const [flash, setFlash] = useState<KeyFlash>(null);
  const [midi, setMidi] = useState<MidiStatus>({ state: "off", count: 0 });

  const audio = useRef<ClefAudio | null>(null);
  if (!audio.current) audio.current = new ClefAudio();
  const runRef = useRef<Run | null>(null);
  const settingsRef = useRef(settings);
  const progressRef = useRef(progress);
  const screenRef = useRef(screen);
  const backTo = useRef<ClefScreen>("menu");
  const flashTimer = useRef<number | undefined>(undefined);
  /** Quem quiser as teclas só para si (ritmo, cancioneiro) se registra aqui. Devolve se acertou. */
  const sink = useRef<((midi: number) => boolean) | null>(null);
  /** Extensão do teclado na tela, para as letras do computador. */
  const range = useRef<[number, number]>([60, 72]);
  const midiOff = useRef<(() => void) | null>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  useEffect(() => {
    const loaded = loadClefSettings(language);
    settingsRef.current = loaded;
    setSettings(loaded);
    audio.current!.enabled = loaded.sound;
    progressRef.current = loadClefProgress();
    setProgress(progressRef.current);
    runRef.current = loadClefRun();
    setRunState(runRef.current);
    const player = audio.current!;
    return () => {
      player.stop();
      midiOff.current?.();
    };
  }, [language]);

  const go = useCallback((next: ClefScreen) => {
    audio.current!.stop();
    screenRef.current = next;
    setScreen(next);
  }, []);

  const updateProgress = useCallback((change: (current: ClefProgress) => ClefProgress) => {
    progressRef.current = change(progressRef.current);
    setProgress(progressRef.current);
    saveClefProgress(progressRef.current);
  }, []);

  const context = useCallback((): Context => {
    const stories = messagesRef.current.clef.stories as unknown as Talk;
    return {
      rng: Math.random,
      calm: settingsRef.current.mode === "calm",
      mastery: progressRef.current.mastery,
      talkLength: (kind, level) => (kind === "page" ? 1 : kind === "ending" ? messagesRef.current.clef.ending.length : stories[level][kind].length),
    };
  }, []);

  const setRun = useCallback((next: Run | null) => {
    runRef.current = next;
    setRunState(next);
    saveClefRun(next?.mode === "won" ? null : next);
  }, []);

  const playEffects = useCallback(
    (effects: Effect[], levelId: LevelId, next: Run) => {
      const player = audio.current!;
      let mastery: Mastery | null = null;
      for (const effect of effects) {
        switch (effect.type) {
          case "wrong":
            player.wrong();
            break;
          case "hurt":
            player.hurt();
            break;
          case "flame":
            player.arpeggio([76, 79, 84], 0.06, 0.16);
            break;
          case "bridge":
            player.arpeggio([60, 64, 67, 72], 0.07, 0.24, 0.3);
            break;
          case "banish":
            player.arpeggio([67, 71, 74, 79, 83], 0.06, 0.22, 0.2);
            break;
          case "spell":
            if (effect.id === "thunder") player.hurt();
            player.arpeggio(effect.id === "lullaby" ? [72, 69, 65] : effect.id === "shield" ? [60, 67, 72] : [72, 76, 79], 0.05, 0.2);
            break;
          case "page":
            player.arpeggio([81, 88], 0.1, 0.18);
            updateProgress((current) => (current.pages.includes(levelId) ? current : { ...current, pages: [...current.pages, levelId] }));
            break;
          case "open": {
            const id = effect.song;
            if (!id) break;
            player.song(SONGS[id], 0.9);
            updateProgress((current) => (current.songs.includes(id) ? current : { ...current, songs: [...current.songs, id] }));
            break;
          }
          case "win": {
            player.arpeggio([60, 64, 67, 72, 76, 79, 84], 0.08, 0.26, 0.2);
            const stars = starsFor(next);
            updateProgress((current) => ({ ...current, stars: { ...current.stars, [levelId]: Math.max(stars, current.stars[levelId] ?? 0) } }));
            break;
          }
          case "answer": {
            mastery ??= { ...progressRef.current.mastery };
            const before = mastery[effect.id] ?? { ok: 0, bad: 0 };
            // Guarda só a lembrança recente: metade do passado sai quando a conta cresce.
            const scale = before.ok + before.bad >= 20 ? 0.5 : 1;
            mastery[effect.id] = { ok: before.ok * scale + (effect.ok ? 1 : 0), bad: before.bad * scale + (effect.ok ? 0 : 1) };
            break;
          }
        }
      }
      if (mastery) {
        const saved = mastery;
        updateProgress((current) => ({ ...current, mastery: saved }));
      }
    },
    [updateProgress],
  );

  const apply = useCallback(
    (result: Result) => {
      setRun(result.run);
      playEffects(result.effects, result.run.levelId, result.run);
    },
    [playEffects, setRun],
  );

  const press = useCallback(
    (note: number) => {
      const player = audio.current!;
      player.stop();
      player.note(note);
      let ok: boolean;
      if (sink.current) {
        ok = sink.current(note);
      } else {
        const current = runRef.current;
        if (screenRef.current !== "playing" || !current) return;
        if (!["lesson", "walk", "challenge", "battle"].includes(current.mode)) return;
        const result = pressKey(current, note, context());
        ok = !result.effects.some((effect) => effect.type === "wrong");
        apply(result);
      }
      setFlash({ midi: note, ok });
      window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setFlash(null), 260);
    },
    [apply, context],
  );

  // Letras do computador. Pelo código da tecla, para não depender do idioma do teclado.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, select, textarea")) return;
      if (screenRef.current !== "playing" && !sink.current) return;
      const note = computerKeys(range.current[0], range.current[1])[event.code];
      if (note === undefined) return;
      event.preventDefault();
      press(note);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  // Relógio do contra-ataque: cada nota tem o seu prazo.
  const level = run ? getLevel(run.levelId) : null;
  const defending = screen === "playing" && run?.mode === "battle" && run.battle?.phase === "defend" && settings.mode === "adventure";
  const turn = run?.battle?.turn ?? 0;
  const attackSeconds = defending && level ? level.seconds + (run?.battle?.attackIndex === 0 ? 1.5 : 0) : null;
  useEffect(() => {
    if (attackSeconds === null) return;
    let timer = 0;
    const fire = () => {
      // Aba escondida: a pessoa não está vendo a nota, então o prazo recomeça.
      if (document.hidden) {
        timer = window.setTimeout(fire, attackSeconds * 1000);
        return;
      }
      if (runRef.current) apply(attackTimeout(runRef.current, context()));
    };
    timer = window.setTimeout(fire, attackSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [apply, attackSeconds, context, turn]);

  const change = useCallback(
    (update: (current: Run) => Run) => {
      if (runRef.current) setRun(update(runRef.current));
    },
    [setRun],
  );

  const start = useCallback(
    (id: LevelId) => {
      audio.current!.unlock();
      setRun(startRun(id, context()));
      go("playing");
    },
    [context, go, setRun],
  );

  const updateSetting = useCallback(<K extends keyof ClefSettings>(field: K, value: ClefSettings[K]) => {
    settingsRef.current = { ...settingsRef.current, [field]: value };
    setSettings(settingsRef.current);
    saveClefSettings(settingsRef.current);
    if (field === "sound") {
      audio.current!.enabled = Boolean(value);
      if (!value) audio.current!.stop();
    }
  }, []);

  const connect = useCallback(async () => {
    if (!isMidiSupported()) {
      setMidi({ state: "unsupported", count: 0 });
      return;
    }
    try {
      midiOff.current?.();
      midiOff.current = await connectMidi(press, (count) => setMidi({ state: "on", count }));
    } catch {
      setMidi({ state: "failed", count: 0 });
    }
  }, [press]);

  const nextLevel = LEVEL_IDS.find((id) => !progress.stars[id]) ?? null;
  const isOpen = (id: LevelId) => {
    const index = LEVEL_IDS.indexOf(id);
    return settings.unlockAll || index === 0 || Boolean(progress.stars[id]) || Boolean(progress.stars[LEVEL_IDS[index - 1]]);
  };

  const setRange = useCallback((low: number, high: number) => {
    range.current = [low, high];
  }, []);

  return {
    screen,
    settings,
    progress,
    run,
    level,
    region: level ? getRegion(level.region) : null,
    flash,
    midi,
    attackSeconds,
    nextLevel,
    isOpen,
    audio: audio.current,
    sink,
    press,
    setRange,
    start,
    resume: () => {
      audio.current!.unlock();
      go("playing");
    },
    openSettings: () => {
      backTo.current = screenRef.current;
      go("settings");
    },
    closeSettings: () => go(backTo.current),
    openSongbook: () => go("songbook"),
    openPages: () => go("pages"),
    goToMenu: () => go("menu"),
    updateSetting,
    connectMidi: connect,
    nextTalk: () => change((current) => advanceTalk(current, context())),
    skipTalk: () => change((current) => skipTalk(current, context())),
    skipLesson: () => change(skipLesson),
    hint: () => change(askHint),
    stepBack: () => {
      audio.current!.stop();
      change(stepBack);
    },
    wakeUp: () => change((current) => wakeUp(current, context())),
    finishRhythm: (passed: boolean) => {
      if (runRef.current) apply(finishRhythm(runRef.current, passed, context()));
    },
  };
}

export type ClefGameState = ReturnType<typeof useClefGame>;
