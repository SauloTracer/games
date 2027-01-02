"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Language } from "@/lib/i18n";
import { generateCrossword, seedFromText, todayKey } from "@/components/crossword/game/generator";
import type {
  CrosswordDifficulty,
  CrosswordDirection,
  CrosswordPuzzle,
  CrosswordRecords,
  CrosswordResult,
  CrosswordScreen,
  CrosswordSettings,
} from "@/components/crossword/game/types";
import { normalizeAnswer } from "@/components/crossword/game/words";
import { CrosswordAudioController } from "@/components/crossword/services/audio";
import {
  addRecentAnswers,
  defaultCrosswordSettings,
  emptyCrosswordRecord,
  isDailySolved,
  loadCrosswordRecords,
  loadCrosswordSave,
  loadCrosswordSettings,
  loadRecentAnswers,
  markDailySolved,
  saveCrosswordRecords,
  saveCrosswordSave,
  saveCrosswordSettings,
} from "@/components/crossword/services/storage";

/** O desafio do dia é sempre médio: cabe bem no celular e leva poucos minutos. */
const DAILY_DIFFICULTY: CrosswordDifficulty = "medium";

export type CrosswordStatus =
  | { kind: "wrong"; count: number }
  | { kind: "checkedOk" }
  | { kind: "full"; count: number }
  | { kind: "copied" };

export function useCrosswordGame(language: Language) {
  const [settings, setSettings] = useState<CrosswordSettings>(defaultCrosswordSettings);
  const [screen, setScreen] = useState<CrosswordScreen>("menu");
  const [puzzle, setPuzzle] = useState<CrosswordPuzzle | null>(null);
  const [letters, setLetters] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  /** Casas apontadas como erradas pelo botão Conferir, até a letra mudar. */
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState(0);
  const [direction, setDirection] = useState<CrosswordDirection>("across");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [records, setRecords] = useState<CrosswordRecords>({});
  const [lastResult, setLastResult] = useState<CrosswordResult | null>(null);
  const [status, setStatus] = useState<CrosswordStatus | null>(null);
  const [generating, setGenerating] = useState(false);
  const [hasSave, setHasSave] = useState(false);
  const [dailySolved, setDailySolved] = useState(false);
  const audioRef = useRef<CrosswordAudioController | null>(null);
  const settingsReturnRef = useRef<CrosswordScreen>("menu");

  const showPuzzle = useCallback((next: CrosswordPuzzle, nextLetters: string[], nextRevealed: number[], seconds: number) => {
    setPuzzle(next);
    setLetters(nextLetters);
    setRevealed(new Set(nextRevealed));
    setFlagged(new Set());
    setSelected(next.entries[0].cells[0]);
    setDirection(next.entries[0].direction);
    setElapsedSeconds(seconds);
    setStatus(null);
    setScreen("playing");
  }, []);

  const begin = useCallback(
    (difficulty: CrosswordDifficulty, daily: string | null) => {
      void audioRef.current?.unlock();
      setGenerating(true);
      // Deixa o navegador pintar o aviso de "montando" antes do cálculo.
      window.setTimeout(() => {
        const next = generateCrossword({
          language,
          difficulty,
          daily,
          seed: daily ? seedFromText(`crossword:${language}:${daily}`) : Math.floor(Math.random() * 2 ** 32),
          avoid: daily ? [] : loadRecentAnswers(language),
        });
        addRecentAnswers(
          language,
          next.entries.map((entry) => entry.cells.map((cell) => next.solution[cell]).join("")),
        );
        setGenerating(false);
        showPuzzle(next, next.solution.map(() => ""), [], 0);
      }, 30);
    },
    [language, showPuzzle],
  );

  const startGame = useCallback((difficulty: CrosswordDifficulty) => begin(difficulty, null), [begin]);

  const continueGame = useCallback(() => {
    const save = loadCrosswordSave(language);
    if (!save) {
      setHasSave(false);
      return;
    }
    void audioRef.current?.unlock();
    showPuzzle(save.puzzle, save.letters, save.revealed, save.elapsedSeconds);
  }, [language, showPuzzle]);

  const startDaily = useCallback(() => {
    const date = todayKey();
    if (loadCrosswordSave(language)?.puzzle.daily === date) {
      continueGame();
    } else {
      begin(DAILY_DIFFICULTY, date);
    }
  }, [begin, continueGame, language]);

  useEffect(() => {
    audioRef.current = new CrosswordAudioController();
    setSettings(loadCrosswordSettings());
    setRecords(loadCrosswordRecords());
    setHasSave(loadCrosswordSave(language) !== null);
    setDailySolved(isDailySolved(language, todayKey()));
    // Desafio do dia (/crossword?desafio=1): entra direto na partida do dia.
    if (new URLSearchParams(window.location.search).has("desafio")) {
      startDaily();
    }
  }, [language, startDaily]);

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const interval = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  useEffect(() => {
    if (screen === "playing" && puzzle) {
      saveCrosswordSave(language, { puzzle, letters, revealed: [...revealed], elapsedSeconds });
    }
  }, [elapsedSeconds, language, letters, puzzle, revealed, screen]);

  /** Para cada casa, a palavra que passa nela em cada direção (índice em `entries`). */
  const entryAt = useMemo(() => {
    const map = { across: new Map<number, number>(), down: new Map<number, number>() };
    puzzle?.entries.forEach((entry, index) => entry.cells.forEach((cell) => map[entry.direction].set(cell, index)));
    return map;
  }, [puzzle]);

  const activeIndex = entryAt[direction].get(selected) ?? entryAt[direction === "across" ? "down" : "across"].get(selected) ?? 0;
  const activeEntry = puzzle?.entries[activeIndex] ?? null;

  const wrongCells = useCallback(
    (values: string[]) => values.flatMap((letter, cell) => (letter && letter !== puzzle?.solution[cell] ? [cell] : [])),
    [puzzle],
  );

  const finish = useCallback(
    (revealedCount: number) => {
      if (!puzzle) {
        return;
      }
      setLastResult({ difficulty: puzzle.difficulty, elapsedSeconds, revealed: revealedCount, daily: puzzle.daily });
      saveCrosswordSave(language, null);
      setHasSave(false);
      if (puzzle.daily) {
        markDailySolved(language, puzzle.daily);
        setDailySolved(puzzle.daily === todayKey());
      }
      const previous = records[puzzle.difficulty] ?? emptyCrosswordRecord;
      const bestTimeSeconds = revealedCount
        ? previous.bestTimeSeconds
        : Math.min(previous.bestTimeSeconds ?? Number.POSITIVE_INFINITY, elapsedSeconds);
      const nextRecords = { ...records, [puzzle.difficulty]: { bestTimeSeconds, solved: previous.solved + 1 } };
      setRecords(nextRecords);
      saveCrosswordRecords(nextRecords);
      if (settings.soundEnabled) {
        audioRef.current?.playVictory();
      }
      setFlagged(new Set());
      setStatus(null);
      setScreen("victory");
    },
    [elapsedSeconds, language, puzzle, records, settings.soundEnabled],
  );

  /** Aplica as letras novas e vê se a cruzada terminou. */
  const commit = useCallback(
    (nextLetters: string[], changed: number[], nextRevealed: Set<number>) => {
      if (!puzzle) {
        return;
      }
      setLetters(nextLetters);
      setRevealed(nextRevealed);
      setFlagged((current) => new Set([...current].filter((cell) => !changed.includes(cell))));
      setStatus(null);
      const full = puzzle.solution.every((letter, cell) => letter === null || nextLetters[cell]);
      if (full) {
        const wrong = wrongCells(nextLetters).length;
        if (wrong === 0) {
          finish(nextRevealed.size);
        } else {
          setStatus({ kind: "full", count: wrong });
        }
      }
    },
    [finish, puzzle, wrongCells],
  );

  const inputLetter = useCallback(
    (key: string) => {
      if (!puzzle || !activeEntry || screen !== "playing") {
        return;
      }
      const letter = normalizeAnswer(key, language);
      const wasEmpty = !letters[selected];
      const next = [...letters];
      if (!revealed.has(selected)) {
        next[selected] = letter;
      }
      // Depois de preencher uma casa vazia, pula as que já têm letra dos cruzamentos.
      const after = activeEntry.cells.slice(activeEntry.cells.indexOf(selected) + 1);
      const target = (wasEmpty ? after.find((cell) => !next[cell]) : undefined) ?? after[0];
      if (target !== undefined) {
        setSelected(target);
        setDirection(activeEntry.direction);
      }
      if (settings.soundEnabled) {
        audioRef.current?.playPlace();
      }
      commit(next, [selected], revealed);
    },
    [activeEntry, commit, language, letters, puzzle, revealed, screen, selected, settings.soundEnabled],
  );

  const erase = useCallback(() => {
    if (!activeEntry || screen !== "playing") {
      return;
    }
    let cell = selected;
    if (!letters[cell] || revealed.has(cell)) {
      const position = activeEntry.cells.indexOf(selected);
      if (position <= 0) {
        return;
      }
      cell = activeEntry.cells[position - 1];
      setSelected(cell);
      setDirection(activeEntry.direction);
    }
    if (letters[cell] && !revealed.has(cell)) {
      const next = [...letters];
      next[cell] = "";
      commit(next, [cell], revealed);
    }
  }, [activeEntry, commit, letters, revealed, screen, selected]);

  const toggleDirection = useCallback(() => {
    if (!activeEntry) {
      return;
    }
    const other = activeEntry.direction === "across" ? "down" : "across";
    if (entryAt[other].has(selected)) {
      setDirection(other);
    }
  }, [activeEntry, entryAt, selected]);

  /** Tocar de novo na mesma casa troca entre horizontal e vertical. */
  const selectCell = useCallback(
    (cell: number) => {
      if (cell === selected) {
        toggleDirection();
        return;
      }
      setSelected(cell);
      if (activeEntry) {
        const current = activeEntry.direction;
        setDirection(entryAt[current].has(cell) ? current : current === "across" ? "down" : "across");
      }
    },
    [activeEntry, entryAt, selected, toggleDirection],
  );

  /** Vai para a palavra, na primeira casa vazia dela. */
  const selectEntry = useCallback(
    (index: number) => {
      const entry = puzzle?.entries[index];
      if (entry) {
        setDirection(entry.direction);
        setSelected(entry.cells.find((cell) => !letters[cell]) ?? entry.cells[0]);
      }
    },
    [letters, puzzle],
  );

  /** Próxima (1) ou anterior (-1), pulando as já preenchidas enquanto houver alguma por fazer. */
  const stepEntry = useCallback(
    (delta: 1 | -1) => {
      if (!puzzle) {
        return;
      }
      const count = puzzle.entries.length;
      const order = Array.from({ length: count - 1 }, (_, i) => (activeIndex + delta * (i + 1) + count * 2) % count);
      const open = order.find((index) => puzzle.entries[index].cells.some((cell) => !letters[cell]));
      selectEntry(open ?? order[0] ?? activeIndex);
    },
    [activeIndex, letters, puzzle, selectEntry],
  );

  const moveSelection = useCallback(
    (dRow: number, dCol: number) => {
      if (!puzzle) {
        return;
      }
      const wanted: CrosswordDirection = dRow ? "down" : "across";
      // Como em outros jogos de cruzadas: a primeira seta só vira a direção.
      if (activeEntry && activeEntry.direction !== wanted && entryAt[wanted].has(selected)) {
        setDirection(wanted);
        return;
      }
      let row = Math.floor(selected / puzzle.cols) + dRow;
      let col = (selected % puzzle.cols) + dCol;
      while (row >= 0 && col >= 0 && row < puzzle.rows && col < puzzle.cols) {
        const cell = row * puzzle.cols + col;
        if (puzzle.solution[cell] !== null) {
          setSelected(cell);
          setDirection(entryAt[wanted].has(cell) ? wanted : wanted === "down" ? "across" : "down");
          return;
        }
        row += dRow;
        col += dCol;
      }
    },
    [activeEntry, entryAt, puzzle, selected],
  );

  const check = useCallback(() => {
    const wrong = wrongCells(letters);
    setFlagged(new Set(wrong));
    setStatus(wrong.length ? { kind: "wrong", count: wrong.length } : { kind: "checkedOk" });
  }, [letters, wrongCells]);

  const reveal = useCallback(
    (cells: number[]) => {
      if (!puzzle || screen !== "playing") {
        return;
      }
      // Letra que já estava certa não conta como ajuda.
      const missing = cells.filter((cell) => letters[cell] !== puzzle.solution[cell]);
      const next = [...letters];
      missing.forEach((cell) => {
        next[cell] = puzzle.solution[cell] ?? "";
      });
      commit(next, missing, new Set([...revealed, ...missing]));
    },
    [commit, letters, puzzle, revealed, screen],
  );

  const revealLetter = useCallback(() => reveal([selected]), [reveal, selected]);
  const revealWord = useCallback(() => reveal(activeEntry?.cells ?? []), [activeEntry, reveal]);

  const goToMenu = useCallback(() => {
    setHasSave(loadCrosswordSave(language) !== null);
    setScreen("menu");
  }, [language]);

  const openSettings = useCallback(() => {
    if (screen !== "settings") {
      settingsReturnRef.current = screen === "playing" ? "playing" : "menu";
      setScreen("settings");
    }
  }, [screen]);

  const closeSettings = useCallback(() => {
    setScreen(settingsReturnRef.current);
  }, []);

  const updateSettingsField = useCallback(
    <K extends keyof CrosswordSettings>(field: K, value: CrosswordSettings[K]) => {
      const next = { ...settings, [field]: value };
      setSettings(next);
      saveCrosswordSettings(next);
    },
    [settings],
  );

  useEffect(() => {
    if (screen !== "playing") {
      return;
    }
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.ctrlKey || event.metaKey || event.altKey || target?.closest("input, select, textarea, [role=dialog]")) {
        return;
      }
      const arrows: Record<string, [number, number]> = {
        ArrowUp: [-1, 0],
        ArrowDown: [1, 0],
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
      };
      // Em botões e links fora da grade, Enter e espaço continuam acionando o próprio controle.
      const onControl = Boolean(target?.closest("button, a")) && !target?.closest("[data-crossword-grid]");
      if (arrows[event.key]) {
        moveSelection(...arrows[event.key]);
      } else if (event.key === "Backspace" || event.key === "Delete") {
        erase();
      } else if (event.key === "Enter" && !onControl) {
        stepEntry(event.shiftKey ? -1 : 1);
      } else if (event.key === " " && !onControl) {
        toggleDirection();
      } else if (event.key.length === 1 && /^[A-ZÑ]$/.test(normalizeAnswer(event.key, language))) {
        inputLetter(event.key);
      } else {
        return;
      }
      event.preventDefault();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [erase, inputLetter, language, moveSelection, screen, stepEntry, toggleDirection]);

  const shareText = useCallback(async (text: string) => {
    const url = window.location.href.split(/[?#]/)[0];
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setStatus({ kind: "copied" });
      }
    } catch {
      // Compartilhamento cancelado ou sem permissão: nada a avisar.
    }
  }, []);

  const errors = useMemo(
    () => (settings.showErrors ? new Set(wrongCells(letters)) : flagged),
    [flagged, letters, settings.showErrors, wrongCells],
  );

  return {
    settings, screen, puzzle, letters, revealed, errors, selected, activeIndex, activeEntry, elapsedSeconds, records,
    lastResult, status, generating, hasSave, dailySolved,
    startGame, startDaily, continueGame, goToMenu, openSettings, closeSettings, updateSettingsField,
    selectCell, selectEntry, stepEntry, inputLetter, erase, check, revealLetter, revealWord, shareText,
  };
}
