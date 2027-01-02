"use client";

import { Flame, Play } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { EndGameLinks, PrimaryButton } from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { BattleView } from "@/components/clef/components/battle";
import { Diapa, Enemy, Mina } from "@/components/clef/components/figures";
import { Stars } from "@/components/clef/components/menu";
import { Piano } from "@/components/clef/components/piano";
import { RhythmChallenge } from "@/components/clef/components/rhythm";
import { Scene } from "@/components/clef/components/scene";
import { Staff } from "@/components/clef/components/staff";
import { cellKey, MAX_FLAME, starsFor, type Run } from "@/components/clef/game/engine";
import { keyName, noteName, staffPosition, type Note } from "@/components/clef/game/music";
import { LEVEL_IDS, type Level, type Region } from "@/components/clef/game/world";
import { useFit } from "@/components/clef/hooks/use-fit";
import type { ClefGameState } from "@/components/clef/hooks/use-clef-game";

type Story = { intro: string[][]; npc: string[][]; page: string };

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, String(value)), template);
}

/** Onde a nota fica na pauta, em palavras. */
function describe(note: Note, t: (key: string) => string) {
  const position = staffPosition(note);
  if (position < -1) return t("clef.lesson.ledgerBelow");
  if (position === -1) return t("clef.lesson.below");
  if (position === 9) return t("clef.lesson.above");
  if (position > 9) {
    const line = Math.floor((position - 8) / 2);
    return fill(t(position % 2 === 0 ? "clef.lesson.ledgerAbove" : "clef.lesson.ledgerOver"), { n: line });
  }
  return position % 2 === 0 ? fill(t("clef.lesson.line"), { n: position / 2 + 1 }) : fill(t("clef.lesson.space"), { n: (position + 1) / 2 });
}

function Talk({ who, text, onNext, onSkip }: { who: string; text: string; onNext: () => void; onSkip: () => void }) {
  const { t } = useLanguage();
  const known = ["diapa", "mina", "silence", "page"].includes(who);
  return (
    <div className="absolute inset-x-2 bottom-2 flex gap-3 rounded-2xl border-2 border-ink bg-white p-3.5 sm:inset-x-4 sm:bottom-4 sm:p-4">
      {known && who !== "page" ? (
        <svg
          viewBox={who === "diapa" ? "-20 -20 40 40" : who === "mina" ? "4 2 52 52" : "8 0 84 84"}
          aria-hidden="true"
          className="h-14 w-14 shrink-0 rounded-xl bg-chip"
        >
          {who === "diapa" ? <Diapa /> : who === "mina" ? <Mina /> : <Enemy kind="silence" />}
        </svg>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-[13px] font-bold text-ink-soft">{known ? t(`clef.talk.${who}`) : who}</p>
        <p aria-live="polite" className="text-[15px] leading-snug text-ink sm:text-base">
          {text}
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onSkip} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-chip">
            {t("clef.talk.skip")}
          </button>
          <button type="button" autoFocus onClick={onNext} className="min-h-11 rounded-xl bg-ink px-4 text-sm font-bold text-white hover:bg-ink-soft">
            {t("clef.talk.next")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-2 sm:min-h-[300px] sm:gap-3 rounded-2xl bg-ground p-3 text-center sm:p-5">
      <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">{title}</h2>
      {children}
    </div>
  );
}

export function PlayView({
  game,
  run,
  level,
  region,
  names,
  narrow,
  short,
  maxWidth,
}: {
  game: ClefGameState;
  run: Run;
  level: Level;
  region: Region;
  names: readonly string[];
  narrow: boolean;
  short: boolean;
  maxWidth: number;
}) {
  const { t, language, messages } = useLanguage();
  const { settings, audio, setRange } = game;
  const calm = settings.mode === "calm";
  const story = (messages.clef.stories as unknown as Record<string, Story>)[run.levelId];

  useEffect(() => {
    setRange(region.low, region.high);
  }, [region.high, region.low, setRange]);

  const rootRef = useFit(`${run.levelId} ${run.mode}`, narrow);

  const lessonNote = run.mode === "lesson" ? level.lesson[run.lessonIndex] : null;
  const staffLabel = (count: number) => t("clef.staffLabel").replace("{count}", String(count));

  const feedback = (() => {
    const value = run.feedback;
    if (!value) return run.mode === "walk" ? t("clef.walk.prompt") : "";
    if (value.ok) return fill(t("clef.feedback.right"), { note: noteName(value.note, names) });
    const expected = value.expected ? noteName(value.expected, names) : "";
    if (value.midi < 0) return fill(t("clef.feedback.late"), { expected });
    const played = keyName(value.midi, names);
    const targets = value.expected ? [value.expected] : run.steps.map((step) => step.note);
    if (targets.some((note) => note.midi !== value.midi && (note.midi - value.midi) % 12 === 0)) return fill(t("clef.feedback.octave"), { played });
    return fill(t(value.expected ? "clef.feedback.wrong" : "clef.feedback.wrongWalk"), { played, expected });
  })();

  const talk = run.talk;
  const line: [string, string] | null = !talk
    ? null
    : talk.kind === "page"
      ? ["page", story.page]
      : ((talk.kind === "ending" ? messages.clef.ending : story[talk.kind])[talk.index] as [string, string]);

  const paths = run.steps
    .map((step) => {
      const tile = level.map[step.to[1]][step.to[0]];
      const what = run.cleared[cellKey(step.to)] || !"DBMCXFNPE".includes(tile) ? "" : ` (${t(`clef.tiles.${tile}`)})`;
      return `${t(`clef.dirs.${step.dir}`)}${what}: ${noteName(step.note, names)}`;
    })
    .join(", ");
  const scene = <Scene run={run} narrow={narrow} short={short} label={fill(t("clef.sceneLabel"), { level: run.levelId, paths })} />;

  const next = LEVEL_IDS[LEVEL_IDS.indexOf(run.levelId) + 1];
  const stars = starsFor(run);
  const accuracy = Math.round((100 * run.right) / Math.max(1, run.right + run.wrong));

  let stage: ReactNode;
  if (lessonNote) {
    const name = noteName(lessonNote, names);
    const position = staffPosition(lessonNote);
    const anchor =
      lessonNote.acc === 1
        ? "sharp"
        : lessonNote.acc === -1
          ? "flat"
          : lessonNote.clef === "treble" && position === 2
            ? "gclef"
            : lessonNote.clef === "bass" && position === 6
              ? "fclef"
              : null;
    stage = (
      <Panel title={`${t("clef.lesson.title")}: ${name}`}>
        <div className="w-full max-w-[300px] rounded-2xl bg-white">
          <Staff phrase={{ notes: [lessonNote] }} index={0} scale={narrow ? 1.5 : 2} label={name} />
        </div>
        <p className="max-w-[42ch] text-base leading-snug text-ink">
          {describe(lessonNote, t)} {anchor ? t(`clef.lesson.${anchor}`) : null}
        </p>
        <p role="status" className={`text-base font-bold ${run.feedback && !run.feedback.ok ? "text-[#A3222E]" : "text-ink"}`}>
          {run.feedback && !run.feedback.ok ? feedback : fill(t("clef.lesson.play"), { note: name })}
        </p>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-subtle">
            {run.lessonIndex + 1}/{level.lesson.length}
          </span>
          <button
            type="button"
            onClick={game.skipLesson}
            className="min-h-11 rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-ink hover:bg-chip"
          >
            {t("clef.lesson.skip")}
          </button>
        </div>
      </Panel>
    );
  } else if (run.mode === "challenge" && run.challenge) {
    const { kind, phrase, index, song } = run.challenge;
    const sung = phrase.notes.filter((note) => !note.rest).length;
    const done = phrase.notes.slice(0, index).filter((note) => !note.rest).length;
    stage = (
      <Panel title={t(`clef.challenge.${kind}`)}>
        <p className="max-w-[46ch] text-[15px] leading-snug text-muted max-sm:[@media(max-height:740px)]:hidden">{t(`clef.challenge.${kind}Hint`)}</p>
        <div className="w-full rounded-2xl bg-white px-1 py-1">
          <Staff
            phrase={phrase}
            index={index}
            maxWidth={maxWidth}
            scale={kind === "bridge" ? 1.35 : 1.15}
            onlyCurrent={narrow || kind === "finale"}
            label={staffLabel(phrase.notes.length)}
          />
        </div>
        {kind === "bridge" ? (
          <div aria-hidden="true" className="flex w-full max-w-[420px] gap-1 rounded-lg bg-[#2F6FA8] p-1.5">
            {phrase.notes.map((_, i) => (
              <span key={i} className={`h-5 flex-1 rounded ${i < index ? "bg-[#C98B4E]" : "bg-white/20"}`} />
            ))}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="px-1 text-sm font-semibold text-subtle">{fill(t("clef.challenge.progress"), { done, total: sung })}</span>
          <button
            type="button"
            onClick={() => {
              audio.unlock();
              audio.song({ notes: phrase.notes, bpm: "bpm" in phrase ? Number(phrase.bpm) : 100 }, 0.05);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-ink hover:bg-chip"
          >
            <Play size={16} aria-hidden="true" />
            {t("clef.challenge.listen")}
          </button>
          <button
            type="button"
            onClick={game.stepBack}
            className="min-h-11 rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-ink hover:bg-chip"
          >
            {t("clef.challenge.back")}
          </button>
        </div>
        {song ? <span className="sr-only">{t(`clef.songs.${song}`)}</span> : null}
      </Panel>
    );
  } else if (run.mode === "rhythm" && run.rhythm) {
    stage = (
      <Panel title={t("clef.rhythm.title")}>
        <RhythmChallenge
          key={run.rhythm.key}
          rhythm={run.rhythm}
          calm={calm}
          audio={audio}
          sink={game.sink}
          maxWidth={maxWidth}
          onDone={game.finishRhythm}
          onBack={game.stepBack}
        />
      </Panel>
    );
  } else if (run.mode === "battle" && run.battle) {
    stage = (
      <BattleView
        battle={run.battle}
        region={level.region}
        flame={run.flame}
        seconds={game.attackSeconds}
        narrow={narrow}
        short={short}
        maxWidth={maxWidth}
        hint={run.hint}
        error={run.feedback && !run.feedback.ok ? feedback : null}
        onBack={game.stepBack}
      />
    );
  } else if (run.mode === "fainted") {
    stage = (
      <Panel title={t("clef.faint.title")}>
        <svg viewBox="0 0 60 82" aria-hidden="true" className="h-28 w-auto">
          <Mina flame={0} />
        </svg>
        <p className="max-w-[42ch] text-base leading-snug text-muted">{t("clef.faint.text")}</p>
        <div className="w-full max-w-[320px]">
          <PrimaryButton onClick={game.wakeUp}>{t("clef.faint.button")}</PrimaryButton>
          <button
            type="button"
            onClick={() => {
              game.updateSetting("mode", "calm");
              game.wakeUp();
            }}
            className="mt-2 min-h-12 w-full rounded-xl border border-line-strong bg-white px-4 text-[15px] font-semibold text-ink hover:bg-chip"
          >
            {t("clef.faint.calm")}
          </button>
        </div>
      </Panel>
    );
  } else if (run.mode === "won") {
    stage = (
      <Panel title={fill(t("clef.won.title"), { level: run.levelId })}>
        <Stars count={stars} size={40} />
        <span className="sr-only">{fill(t("clef.won.stars"), { count: stars })}</span>
        <p className="text-base text-muted">{t("clef.won.region")}</p>
        <dl className="grid w-full max-w-[420px] grid-cols-3 gap-2">
          {[
            [t("clef.won.accuracy"), `${accuracy}%`],
            [t("clef.won.streak"), run.bestStreak],
            [t("clef.won.page"), t(game.progress.pages.includes(run.levelId) ? "clef.won.pageFound" : "clef.won.pageMissing")],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col justify-between gap-1 rounded-xl bg-white p-2.5">
              <dt className="text-xs font-semibold text-subtle">{label}</dt>
              <dd className={`font-display font-extrabold text-ink ${typeof value === "string" && value.length > 5 ? "text-sm" : "text-2xl"}`}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid w-full max-w-[420px] gap-2">
          {next ? <PrimaryButton onClick={() => game.start(next)}>{t("clef.won.next")}</PrimaryButton> : null}
          <button
            type="button"
            onClick={() => game.start(run.levelId)}
            className="min-h-12 rounded-xl border border-line-strong bg-white px-4 text-[15px] font-semibold text-ink hover:bg-chip"
          >
            {t("clef.won.again")}
          </button>
          <EndGameLinks menuLabel={t("clef.won.menu")} onMenu={game.goToMenu} onSettings={game.openSettings} />
        </div>
      </Panel>
    );
  } else {
    stage = (
      <div className="relative">
        {scene}
        {line ? <Talk who={line[0]} text={line[1]} onNext={game.nextTalk} onSkip={game.skipTalk} /> : null}
      </div>
    );
  }

  const showPiano = run.mode !== "won" && run.mode !== "fainted" && run.mode !== "rhythm";

  return (
    <div ref={rootRef} className="flex w-full max-w-[720px] scroll-mt-[72px] flex-col gap-2 sm:scroll-mt-[88px] sm:gap-3">
      <style>{`@keyframes clef-hover { 0%, 100% { transform: translateY(-3px); } 50% { transform: translateY(4px); } } @keyframes clef-hit { 0% { transform: translateX(0); } 25% { transform: translateX(14px) rotate(6deg); } 60% { transform: translateX(-8px); } 100% { transform: none; } }`}</style>
      <div className="flex items-center justify-between gap-3">
        {calm ? (
          <span className="rounded-lg bg-clef-soft px-2.5 py-1 text-[13px] font-bold text-clef-ink">{t("clef.hud.calm")}</span>
        ) : (
          <span role="img" aria-label={fill(t("clef.hud.flame"), { value: run.flame, max: MAX_FLAME })} className="flex gap-0.5">
            {Array.from({ length: MAX_FLAME }, (_, i) => (
              <Flame key={i} size={22} aria-hidden="true" strokeWidth={2} className={i < run.flame ? "fill-[#F5B83D] text-[#C96A16]" : "text-line-strong"} />
            ))}
          </span>
        )}
        {run.streak >= 3 ? <span className="text-[13px] font-bold text-ink">{fill(t("clef.hud.streak"), { count: run.streak })}</span> : null}
      </div>
      {stage}
      {showPiano ? (
        <>
          {run.mode === "battle" || run.mode === "lesson" ? null : (
            <p
              role="status"
              className={`flex min-h-[42px] items-center justify-center rounded-xl px-3 text-center text-[15px] font-semibold leading-tight ${
                run.feedback ? (run.feedback.ok ? "bg-[#DDF5EA] text-[#0F5236]" : "bg-[#FDE2E2] text-[#7A1E24]") : "text-muted"
              }`}
            >
              {feedback}
            </p>
          )}
          <Piano
            low={region.low}
            high={region.high}
            names={names}
            showNames={settings.keyNames}
            language={language}
            hint={lessonNote ? [lessonNote.midi] : run.hint}
            flash={game.flash}
            label={t("clef.panel.piano")}
            disabled={run.mode === "talk"}
            narrow={narrow}
            onPress={game.press}
          />
        </>
      ) : null}
    </div>
  );
}
