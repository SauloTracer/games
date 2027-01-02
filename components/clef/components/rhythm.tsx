"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useLanguage } from "@/components/language-provider";
import { Staff, type NoteMark } from "@/components/clef/components/staff";
import { makeNote, type Phrase } from "@/components/clef/game/music";
import type { Rhythm } from "@/components/clef/game/engine";
import type { ClefAudio } from "@/components/clef/services/audio";

const BEAT = 60 / 76;
const COUNT_IN = 4;
/** Folga para valer, em segundos. */
const TOLERANCE = 0.2;
const PASS = 0.8;

/**
 * Compara os toques com o começo de cada nota. O atraso médio (fone sem fio, aparelho lento)
 * é descontado antes, até 0,15 s: o que conta é a regularidade.
 */
export function judge(onsets: number[], taps: number[], tolerance = TOLERANCE) {
  const nearest = onsets.map((onset) => taps.reduce((best, tap) => (Math.abs(tap - onset) < Math.abs(best) ? tap - onset : best), Infinity));
  const close = nearest.filter((offset) => Math.abs(offset) < 0.35).sort((a, b) => a - b);
  const median = close.length ? close[Math.floor(close.length / 2)] : 0;
  const shift = Math.max(-0.15, Math.min(0.15, median));
  const free = taps.map((tap) => tap - shift);
  const hits = onsets.map((onset) => {
    let best = -1;
    free.forEach((tap, i) => {
      if (Math.abs(tap - onset) <= tolerance && (best < 0 || Math.abs(tap - onset) < Math.abs(free[best] - onset))) best = i;
    });
    if (best < 0) return false;
    free.splice(best, 1);
    return true;
  });
  const count = hits.filter(Boolean).length;
  const extra = free.length;
  return { hits, count, extra, passed: count / onsets.length >= PASS && extra <= 2 };
}

export function RhythmChallenge({
  rhythm,
  calm,
  audio,
  sink,
  maxWidth,
  onDone,
  onBack,
}: {
  rhythm: Rhythm;
  calm: boolean;
  audio: ClefAudio;
  sink: RefObject<((midi: number) => boolean) | null>;
  maxWidth: number;
  onDone: (passed: boolean) => void;
  onBack: () => void;
}) {
  const { t } = useLanguage();
  const [phase, setPhase] = useState<"ready" | "count" | "play" | "result">("ready");
  const [beat, setBeat] = useState(0);
  const [marks, setMarks] = useState<NoteMark[]>([]);
  const [result, setResult] = useState<ReturnType<typeof judge> | null>(null);
  const startedAt = useRef(0);
  const taps = useRef<number[]>([]);
  const timers = useRef<number[]>([]);

  const { phrase, onsets, total } = useMemo(() => {
    const notes = rhythm.pattern.map((dur) => makeNote(dur < 0 ? "R" : "B4", "treble", Math.abs(dur)));
    let at = 0;
    const starts: number[] = [];
    for (const note of notes) {
      if (!note.rest) starts.push(at * BEAT);
      at += note.dur;
    }
    return { phrase: { notes, beats: 4 } satisfies Phrase, onsets: starts, total: at };
  }, [rhythm.pattern]);

  const stop = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);
  useEffect(() => stop, [stop]);

  const tap = useCallback(() => {
    taps.current.push(performance.now() / 1000 - startedAt.current);
    return true;
  }, []);

  useEffect(() => {
    sink.current = () => {
      if (phase === "count" || phase === "play") tap();
      return true;
    };
    return () => {
      sink.current = null;
    };
  }, [phase, sink, tap]);

  useEffect(() => {
    if (phase !== "count" && phase !== "play") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;
      event.preventDefault();
      tap();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, tap]);

  const start = () => {
    stop();
    audio.unlock();
    setMarks([]);
    setResult(null);
    setPhase("count");
    setBeat(0);
    taps.current = [];
    const lead = 0.35;
    startedAt.current = performance.now() / 1000 + lead + COUNT_IN * BEAT;
    for (let i = 0; i < COUNT_IN + total; i++) {
      audio.click(i % 4 === 0, lead + i * BEAT);
      timers.current.push(
        window.setTimeout(
          () => {
            setBeat((i % 4) + 1);
            if (i === COUNT_IN) setPhase("play");
          },
          (lead + i * BEAT) * 1000,
        ),
      );
    }
    timers.current.push(
      window.setTimeout(
        () => {
          // Toques durante a contagem servem para pegar o pulso e não contam.
          const verdict = judge(
            onsets,
            taps.current.filter((at) => at > -TOLERANCE * 1.5),
            calm ? TOLERANCE * 1.3 : TOLERANCE,
          );
          let i = 0;
          setMarks(phrase.notes.map((note) => (note.rest ? "idle" : verdict.hits[i++] ? "done" : "bad")));
          setResult(verdict);
          setPhase("result");
          if (verdict.passed) audio.arpeggio([60, 64, 67, 72], 0.07, 0.24, 0);
          else onDone(false);
        },
        (lead + (COUNT_IN + total) * BEAT + 0.15) * 1000,
      ),
    );
  };

  const running = phase === "count" || phase === "play";
  const secondary = "min-h-12 rounded-xl border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink hover:bg-chip";

  return (
    <div className="flex w-full flex-col items-center gap-3 text-center">
      <p className="max-w-[46ch] text-[15px] leading-snug text-muted">{t("clef.rhythm.hint")}</p>
      <div className="w-full rounded-2xl bg-white px-2 py-1">
        <Staff
          phrase={phrase}
          marks={phrase.notes.map((_, i) => marks[i] ?? "idle")}
          maxWidth={maxWidth}
          label={t("clef.staffLabel").replace("{count}", String(phrase.notes.length))}
        />
      </div>
      <p className="text-xs font-semibold text-subtle">{t("clef.rhythm.legend")}</p>
      <div className="flex items-center gap-2" aria-hidden="true">
        {[1, 2, 3, 4].map((value) => (
          <span
            key={value}
            className={`flex h-11 w-11 items-center justify-center rounded-full font-display text-xl font-extrabold ${
              running && beat === value ? (phase === "play" ? "bg-[#F5B83D] text-ink" : "bg-ink text-white") : "bg-chip text-subtle"
            }`}
          >
            {value}
          </span>
        ))}
      </div>
      <p role="status" className="min-h-6 text-[15px] font-bold text-ink">
        {phase === "count" ? t("clef.rhythm.counting") : phase === "play" ? t("clef.rhythm.playing") : null}
        {result
          ? result.passed
            ? t("clef.rhythm.passed")
            : result.count / onsets.length >= PASS
              ? t("clef.rhythm.extra")
              : t("clef.rhythm.failed").replace("{hits}", String(result.count)).replace("{total}", String(onsets.length))
          : null}
      </p>
      {running ? (
        <button
          type="button"
          onPointerDown={(event) => {
            event.preventDefault();
            tap();
          }}
          className="h-20 w-full max-w-[420px] touch-none select-none rounded-2xl bg-ink text-lg font-extrabold text-white active:bg-ink-soft"
        >
          {t("clef.rhythm.tap")}
        </button>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          {result?.passed ? (
            <button
              type="button"
              autoFocus
              onClick={() => onDone(true)}
              className="min-h-12 rounded-xl bg-ink px-6 text-[15px] font-bold text-white hover:bg-ink-soft"
            >
              {t("clef.rhythm.done")}
            </button>
          ) : (
            <>
              <button type="button" onClick={start} className="min-h-12 rounded-xl bg-ink px-6 text-[15px] font-bold text-white hover:bg-ink-soft">
                {t(result ? "clef.rhythm.again" : "clef.rhythm.start")}
              </button>
              <button type="button" onClick={onBack} className={secondary}>
                {t("clef.challenge.back")}
              </button>
              {rhythm.fails >= 3 ? (
                <button type="button" onClick={() => onDone(true)} className={secondary}>
                  {t("clef.rhythm.skip")}
                </button>
              ) : null}
            </>
          )}
        </div>
      )}
    </div>
  );
}
