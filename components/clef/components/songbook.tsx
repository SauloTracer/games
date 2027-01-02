"use client";

import { Play, RotateCcw, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { Piano } from "@/components/clef/components/piano";
import { Staff } from "@/components/clef/components/staff";
import { PanelHead } from "@/components/clef/components/menu";
import { skipRests } from "@/components/clef/game/engine";
import { SONGS, type SongId } from "@/components/clef/game/music";
import { useFit } from "@/components/clef/hooks/use-fit";
import type { ClefGameState } from "@/components/clef/hooks/use-clef-game";

/** Menor teclado que começa e termina em Dó (ou em Fá/Mi, nas telas) e cobre a canção. */
function rangeOf(id: SongId): [number, number] {
  const played = SONGS[id].notes.filter((note) => !note.rest).map((note) => note.midi);
  const low = Math.floor(Math.min(...played) / 12) * 12;
  const top = Math.max(...played);
  return [low, top <= low + 12 ? low + 12 : top <= low + 17 ? low + 17 : low + 28];
}

export function Songbook({ game, names, narrow, maxWidth }: { game: ClefGameState; names: readonly string[]; narrow: boolean; maxWidth: number }) {
  const { t, language } = useLanguage();
  const { progress, settings, audio, sink, setRange, press, flash } = game;
  const songs = settings.unlockAll ? (Object.keys(SONGS) as SongId[]) : progress.songs;
  const [song, setSong] = useState<SongId | null>(null);
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState(0);
  const [sounding, setSounding] = useState<number | null>(null);
  const indexRef = useRef(0);

  const fitRef = useFit(song ?? "", narrow);

  const restart = useCallback(() => {
    if (!song) return;
    audio.stop();
    setSounding(null);
    indexRef.current = skipRests(SONGS[song].notes, 0);
    setIndex(indexRef.current);
    setMisses(0);
  }, [audio, song]);

  useEffect(() => {
    if (!song) return;
    restart();
    setRange(...rangeOf(song));
    sink.current = (midi) => {
      setSounding(null);
      const note = SONGS[song].notes[indexRef.current];
      if (!note) return true;
      if (note.midi !== midi) {
        setMisses((value) => value + 1);
        return false;
      }
      indexRef.current = skipRests(SONGS[song].notes, indexRef.current + 1);
      setIndex(indexRef.current);
      setMisses(0);
      return true;
    };
    return () => {
      sink.current = null;
    };
  }, [restart, setRange, sink, song]);

  if (!song) {
    return (
      <section className="w-full py-2">
        <PanelHead title={t("clef.songbook.title")} back={t("clef.songbook.back")} onBack={game.goToMenu} />
        {songs.length ? (
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {songs.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setSong(id)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-line bg-ground px-4 py-3 text-left font-semibold text-ink hover:border-ink/40"
                >
                  <span>{t(`clef.songs.${id}`)}</span>
                  <span className="shrink-0 text-sm text-subtle">{t("clef.songbook.practice")}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 rounded-2xl bg-ground p-5 text-[15px] text-muted">{t("clef.songbook.empty")}</p>
        )}
      </section>
    );
  }

  const phrase = SONGS[song];
  const finished = index >= phrase.notes.length;
  const [low, high] = rangeOf(song);
  const button = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong px-4 text-sm font-semibold text-ink hover:bg-chip";

  return (
    <section ref={fitRef} className="flex w-full scroll-mt-[72px] flex-col gap-3 py-2 sm:scroll-mt-[88px] sm:gap-4">
      <PanelHead
        title={t(`clef.songs.${song}`)}
        back={t("clef.songbook.back")}
        onBack={() => {
          audio.stop();
          setSong(null);
        }}
      />
      <div className="rounded-2xl bg-white py-1">
        <Staff
          phrase={phrase}
          index={sounding ?? index}
          maxWidth={maxWidth}
          onlyCurrent={narrow}
          label={t("clef.staffLabel").replace("{count}", String(phrase.notes.length))}
        />
      </div>
      <p role="status" className="text-center text-[15px] font-semibold text-muted">
        {finished ? t("clef.songbook.finished") : t("clef.songbook.hint")}
      </p>
      <div className="flex justify-center gap-2">
        <button
          type="button"
          className={button}
          onClick={() => {
            if (sounding !== null) {
              audio.stop();
              setSounding(null);
            } else {
              audio.unlock();
              audio.song(phrase, 0.1, (at) => setSounding(at < 0 ? null : at));
            }
          }}
        >
          {sounding !== null ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {t(sounding !== null ? "clef.songbook.stop" : "clef.songbook.listen")}
        </button>
        <button type="button" className={button} onClick={restart}>
          <RotateCcw size={16} aria-hidden="true" />
          {t("clef.songbook.restart")}
        </button>
      </div>
      <Piano
        low={low}
        high={high}
        names={names}
        showNames={settings.keyNames}
        language={language}
        hint={misses >= 2 && !finished ? [phrase.notes[index].midi] : []}
        flash={flash}
        label={t("clef.panel.piano")}
        narrow={narrow}
        onPress={press}
      />
    </section>
  );
}
