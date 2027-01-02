"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ARTWORKS, ARTWORK_IDS, getArtwork, imageUrl } from "@/components/jigsaw/game/artworks";
import { buildPalette, type PaletteColor } from "@/components/jigsaw/game/colors";
import {
  addBox,
  collectLoose,
  createGame,
  dropGroup,
  isComplete,
  lockedCount,
  moveToBox,
  placePiece,
  removeBox,
  renameBox,
  spreadPieces,
  type DropResult,
} from "@/components/jigsaw/game/engine";
import { buildSprites, type PieceSprites } from "@/components/jigsaw/game/shapes";
import type { JigsawRecords, JigsawScreen, JigsawSettings, JigsawState } from "@/components/jigsaw/game/types";
import { JigsawAudioController } from "@/components/jigsaw/services/audio";
import {
  defaultJigsawSettings,
  loadJigsawGame,
  loadJigsawRecords,
  loadJigsawSettings,
  recordKey,
  saveJigsawGame,
  saveJigsawRecords,
  saveJigsawSettings,
} from "@/components/jigsaw/services/storage";

export type JigsawAssets = { image: HTMLImageElement; pieces: PieceSprites; palette: PaletteColor[] };
export type JigsawSaves = Record<string, { percent: number; pieces: number }>;

function readSaves(): JigsawSaves {
  return Object.fromEntries(
    ARTWORKS.flatMap(({ id }) => {
      const saved = loadJigsawGame(id);
      if (!saved) return [];
      const pieces = saved.state.pieces.length;
      return [[id, { pieces, percent: Math.floor((lockedCount(saved.state) / pieces) * 100) }]];
    }),
  );
}

export function useJigsawGame() {
  const [settings, setSettings] = useState<JigsawSettings>(defaultJigsawSettings);
  const [screen, setScreen] = useState<JigsawScreen>("menu");
  const [artId, setArtId] = useState(ARTWORKS[0].id);
  const [game, setGame] = useState<JigsawState | null>(null);
  const [assets, setAssets] = useState<JigsawAssets | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<"loadError" | "copied" | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [records, setRecords] = useState<JigsawRecords>({});
  const [newRecord, setNewRecord] = useState(false);
  const [saves, setSaves] = useState<JigsawSaves>({});
  const gameRef = useRef(game);
  const elapsedRef = useRef(elapsedSeconds);
  const settingsRef = useRef(settings);
  const returnRef = useRef<JigsawScreen>("menu");
  const loadRef = useRef(0);
  const audioRef = useRef<JigsawAudioController | null>(null);
  elapsedRef.current = elapsedSeconds;
  settingsRef.current = settings;

  useEffect(() => {
    audioRef.current = new JigsawAudioController();
    setSettings(loadJigsawSettings());
    setRecords(loadJigsawRecords());
    setSaves(readSaves());
    // Um link compartilhado (?obra=mona-lisa) já chega com a obra escolhida.
    const shared = new URLSearchParams(window.location.search).get("obra");
    if (shared && ARTWORK_IDS.includes(shared)) setArtId(shared);
    return () => {
      loadRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (screen !== "playing") return;
    const interval = window.setInterval(() => {
      if (!document.hidden) setElapsedSeconds((current) => current + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [screen]);

  const save = useCallback(() => {
    const current = gameRef.current;
    if (current && !isComplete(current)) saveJigsawGame(current.artId, { state: current, elapsedSeconds: elapsedRef.current });
  }, []);

  // O tempo sozinho não muda a partida: guarda a cada 10 s e ao sair da página.
  useEffect(() => {
    if (screen !== "playing") return;
    const interval = window.setInterval(save, 10000);
    const onHide = () => {
      if (document.hidden) save();
    };
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onHide);
      save();
    };
  }, [save, screen]);

  const commit = useCallback(
    (next: JigsawState) => {
      gameRef.current = next;
      setGame(next);
      save();
    },
    [save],
  );

  const open = useCallback(
    async (next: JigsawState, seconds: number) => {
      const request = ++loadRef.current;
      setLoading(true);
      setNotice(null);
      try {
        const image = new Image();
        image.src = imageUrl(next.artId);
        await image.decode();
        if (request !== loadRef.current) return;
        const art = getArtwork(next.artId);
        setAssets({
          image,
          pieces: buildSprites(image, next.cols, next.rows, art.width, art.height, next.seed),
          palette: buildPalette(image, next.cols, next.rows),
        });
        setElapsedSeconds(seconds);
        elapsedRef.current = seconds;
        commit(next);
        setNewRecord(false);
        setScreen("playing");
      } catch {
        if (request === loadRef.current) setNotice("loadError");
      } finally {
        if (request === loadRef.current) setLoading(false);
      }
    },
    [commit],
  );

  const startGame = useCallback(
    (id: string, target: number) => open(createGame(id, target, Math.floor(Math.random() * 2 ** 31)), 0),
    [open],
  );

  const continueGame = useCallback(
    async (id: string) => {
      const saved = loadJigsawGame(id);
      if (saved) await open(saved.state, saved.elapsedSeconds);
    },
    [open],
  );

  const settle = useCallback(
    ({ state, snapped }: DropResult) => {
      commit(state);
      const audio = settingsRef.current.soundEnabled ? audioRef.current : null;
      if (!isComplete(state)) {
        if (snapped) audio?.playSnap();
        else audio?.playPlace();
        return;
      }
      audio?.playVictory();
      saveJigsawGame(state.artId, null);
      const key = recordKey(state.artId, state.pieces.length);
      const best = loadJigsawRecords();
      const time = elapsedRef.current;
      if (best[key] === undefined || time < best[key]) {
        const next = { ...best, [key]: time };
        saveJigsawRecords(next);
        setRecords(next);
        setNewRecord(true);
      }
      setScreen("victory");
    },
    [commit],
  );

  const update = useCallback(
    (change: (state: JigsawState) => JigsawState) => {
      if (gameRef.current) commit(change(gameRef.current));
    },
    [commit],
  );

  const dropFromTray = useCallback(
    (piece: number, dx: number, dy: number) => {
      if (gameRef.current) settle(placePiece(gameRef.current, piece, dx, dy));
    },
    [settle],
  );
  const dropOnTable = useCallback(
    (group: number, dx: number, dy: number) => {
      if (gameRef.current) settle(dropGroup(gameRef.current, group, dx, dy));
    },
    [settle],
  );
  const store = useCallback((pieces: number[], box: string) => update((state) => moveToBox(state, pieces, box)), [update]);
  const spread = useCallback((pieces: number[]) => update((state) => spreadPieces(state, pieces)), [update]);
  const collect = useCallback(() => update(collectLoose), [update]);
  const createBox = useCallback(
    (name: string, pieces: number[]) => {
      const result = gameRef.current ? addBox(gameRef.current, name, pieces) : null;
      if (result) commit(result.state);
      return result?.id ?? null;
    },
    [commit],
  );
  const renameBoxTo = useCallback((id: string, name: string) => update((state) => renameBox(state, id, name)), [update]);
  const deleteBox = useCallback((id: string) => update((state) => removeBox(state, id)), [update]);

  const goToMenu = useCallback(() => {
    save();
    loadRef.current += 1;
    setLoading(false);
    setSaves(readSaves());
    setNotice(null);
    if (gameRef.current) setArtId(gameRef.current.artId);
    setScreen("menu");
  }, [save]);

  const openSettings = useCallback(() => {
    setScreen((current) => {
      if (current !== "settings") returnRef.current = current === "playing" ? "playing" : "menu";
      return "settings";
    });
    setSaves(readSaves());
  }, []);

  const closeSettings = useCallback(() => setScreen(returnRef.current), []);

  const updateSettings = useCallback((field: keyof JigsawSettings, value: boolean) => {
    setSettings((current) => {
      const next = { ...current, [field]: value };
      saveJigsawSettings(next);
      return next;
    });
  }, []);

  const shareResult = useCallback(async (text: string, id: string) => {
    const url = `${window.location.href.split(/[?#]/)[0]}?obra=${id}`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setNotice("copied");
      }
    } catch {
      // A pessoa fechou o menu de compartilhar ou o navegador não deixou copiar.
    }
  }, []);

  return {
    settings,
    screen,
    artId,
    setArtId,
    game,
    assets,
    loading,
    notice,
    elapsedSeconds,
    records,
    newRecord,
    saves,
    startGame,
    continueGame,
    dropFromTray,
    dropOnTable,
    store,
    spread,
    collect,
    createBox,
    renameBox: renameBoxTo,
    deleteBox,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettings,
    shareResult,
  };
}
