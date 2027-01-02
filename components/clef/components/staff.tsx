"use client";

import { GLYPHS } from "@/components/clef/game/glyphs";
import { shownAccidentals, staffPosition, timeline, type Clef, type Note, type Phrase } from "@/components/clef/game/music";

const INK = "#16233F";
export type NoteMark = "done" | "bad" | "next" | "idle";

/** Pauta em unidades de 10 por espaço: a primeira linha (de baixo) fica em y = 40. */
const yOf = (note: Note) => 40 - staffPosition(note) * 5;

/** Altura do desenho: a da clave, mais o que as notas fora da pauta pedirem. */
function bounds(notes: Note[]) {
  const ys = notes.filter((note) => !note.rest).map(yOf);
  const beams = notes.some((note) => note.dur === 0.5);
  return { top: Math.min(beams ? -26 : -18, ...ys.map((y) => y - 16)), bottom: Math.max(beams ? 66 : 60, ...ys.map((y) => y + 14)) };
}

const MARK_COLOR: Record<NoteMark, string> = { done: "#0F8A5F", bad: "#C8323F", next: INK, idle: INK };

function Lines({ width }: { width: number }) {
  return <path d={[0, 10, 20, 30, 40].map((y) => `M0 ${y}H${width}`).join("")} stroke={INK} strokeOpacity="0.55" strokeWidth="1.1" fill="none" />;
}

export function ClefGlyph({ clef, x = 2 }: { clef: Clef; x?: number }) {
  // O desenho da clave de Sol parte da linha do Sol; o da clave de Fá, da linha do Fá.
  return <path d={clef === "treble" ? GLYPHS.gClef : GLYPHS.fClef} transform={`translate(${x} ${clef === "treble" ? 30 : 10})`} fill={INK} />;
}

function LedgerLines({ position, x }: { position: number; x: number }) {
  const lines: number[] = [];
  for (let p = -2; p >= position; p -= 2) lines.push(p);
  for (let p = 10; p <= position; p += 2) lines.push(p);
  return (
    <>
      {lines.map((p) => (
        <path key={p} d={`M${x - 10.5} ${40 - p * 5}h21`} stroke={INK} strokeWidth="1.3" />
      ))}
    </>
  );
}

type Placed = {
  note: Note;
  index: number;
  x: number;
  accidental: ReturnType<typeof shownAccidentals>[number];
  start: number;
  measure: number;
  beat: number;
};

function restGlyph(dur: number) {
  if (dur >= 4) return { d: GLYPHS.restW, y: 10 };
  if (dur >= 2) return { d: GLYPHS.restH, y: 20 };
  if (dur >= 1) return { d: GLYPHS.restQ, y: 20 };
  return { d: GLYPHS.rest8, y: 20 };
}

function Head({ note, x, color }: { note: Note; x: number; color: string }) {
  const y = yOf(note);
  const dotted = note.dur === 1.5 || note.dur === 3;
  return (
    <>
      <LedgerLines position={staffPosition(note)} x={x} />
      {note.dur >= 4 ? (
        <ellipse cx={x} cy={y} rx="7" ry="4.2" fill="none" stroke={color} strokeWidth="2.6" />
      ) : (
        <ellipse
          cx={x}
          cy={y}
          rx={note.dur >= 2 ? 5.4 : 6.4}
          ry={note.dur >= 2 ? 3.5 : 4.6}
          transform={`rotate(-22 ${x} ${y})`}
          fill={note.dur >= 2 ? "none" : color}
          stroke={color}
          strokeWidth={note.dur >= 2 ? 2.2 : 0}
        />
      )}
      {dotted ? <circle cx={x + 11} cy={staffPosition(note) % 2 === 0 ? y - 5 : y} r="1.9" fill={color} /> : null}
    </>
  );
}

/** Ponta da haste de uma nota solta. */
function stemUp(note: Note) {
  return staffPosition(note) < 4;
}

function Stem({ note, x, color, up, tip }: { note: Note; x: number; color: string; up: boolean; tip: number }) {
  const sx = up ? x + 5.7 : x - 5.7;
  return <path d={`M${sx} ${yOf(note) + (up ? -1.5 : 1.5)}V${tip}`} stroke={color} strokeWidth="1.5" />;
}

/** Colcheias vizinhas do mesmo tempo dividem uma barra. */
function beamGroups(items: Placed[]) {
  const groups: Placed[][] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    const tail = last?.[last.length - 1];
    const joins =
      tail &&
      !item.note.rest &&
      !tail.note.rest &&
      item.note.dur === 0.5 &&
      tail.note.dur === 0.5 &&
      item.measure === tail.measure &&
      Math.floor(item.beat + 1e-6) === Math.floor(tail.beat + 1e-6);
    if (joins) last.push(item);
    else groups.push([item]);
  }
  return groups;
}

function advance(note: Note) {
  const base = note.dur >= 4 ? 54 : note.dur >= 3 ? 46 : note.dur >= 2 ? 38 : note.dur >= 1.5 ? 34 : note.dur >= 1 ? 29 : 24;
  return base;
}

/** Quebra o trecho em sistemas: só entre compassos e sempre que a clave muda. */
function layout(phrase: Phrase, maxWidth: number) {
  const times = timeline(phrase);
  const accidentals = shownAccidentals(phrase);
  const measures: Placed[][] = [];
  phrase.notes.forEach((note, index) => {
    const item: Placed = { note, index, x: 0, accidental: accidentals[index], ...times[index] };
    const last = measures[measures.length - 1];
    if (last && last[0].measure === item.measure) last.push(item);
    else measures.push([item]);
  });
  const widthOf = (items: Placed[]) => items.reduce((sum, item) => sum + advance(item.note) + (item.accidental ? 11 : 0), 8);

  const systems: { clef: Clef; measures: Placed[][]; width: number; barlines: number[] }[] = [];
  for (const measure of measures) {
    const width = widthOf(measure);
    const last = systems[systems.length - 1];
    const clef = measure[0].note.clef;
    if (last && last.clef === clef && last.width + width <= maxWidth) {
      last.measures.push(measure);
      last.width += width;
    } else {
      systems.push({ clef, measures: [measure], width: 34 + width, barlines: [] });
    }
  }
  for (const system of systems) {
    let x = 44;
    for (const measure of system.measures) {
      for (const item of measure) {
        if (item.accidental) x += 11;
        item.x = x;
        x += advance(item.note);
      }
      x += 8;
      system.barlines.push(x - 17);
    }
    system.width = x - 17;
  }
  return systems;
}

function System({
  system,
  marks,
  color,
  hasBars,
  last,
}: {
  system: ReturnType<typeof layout>[number];
  marks: (index: number) => NoteMark;
  color: (mark: NoteMark) => string;
  hasBars: boolean;
  last: boolean;
}) {
  const items = system.measures.flat();
  const box = bounds(items.map((item) => item.note));
  return (
    <>
      <Lines width={system.width} />
      <ClefGlyph clef={system.clef} />
      {hasBars
        ? system.barlines.map((x, index) =>
            last && index === system.barlines.length - 1 ? (
              <path key={x} d={`M${x - 5} 0V40M${x - 1} 0V40`} stroke={INK} strokeWidth="1.3" />
            ) : (
              <path key={x} d={`M${x} 0V40`} stroke={INK} strokeWidth="1.3" strokeOpacity="0.8" />
            ),
          )
        : null}
      {items.map((item) =>
        marks(item.index) === "next" ? (
          <rect key={`n${item.index}`} x={item.x - 12} y={box.top + 2} width="24" height={box.bottom - box.top - 4} rx="8" fill="#F5B83D" fillOpacity="0.35" />
        ) : null,
      )}
      {beamGroups(items).map((group) => {
        const first = group[0];
        if (first.note.rest) {
          const glyph = restGlyph(first.note.dur);
          return <path key={first.index} d={glyph.d} transform={`translate(${first.x - 5} ${glyph.y})`} fill={INK} fillOpacity="0.8" />;
        }
        const beamed = group.length > 1;
        const mean = group.reduce((sum, item) => sum + staffPosition(item.note), 0) / group.length;
        const up = beamed ? mean < 4 : stemUp(first.note);
        const ys = group.map((item) => yOf(item.note));
        const beamY = up ? Math.min(...ys) - 29 : Math.max(...ys) + 29;
        return (
          <g key={first.index}>
            {group.map((item) => {
              const tint = color(marks(item.index));
              const y = yOf(item.note);
              // Notas fora da pauta têm a haste esticada até a linha do meio.
              const tip = beamed ? beamY : up ? Math.min(y - 33, 20) : Math.max(y + 33, 20);
              return (
                <g key={item.index}>
                  {item.accidental ? <path d={GLYPHS[item.accidental]} transform={`translate(${item.x - 19} ${y})`} fill={tint} /> : null}
                  <Head note={item.note} x={item.x} color={tint} />
                  {item.note.dur < 4 ? <Stem note={item.note} x={item.x} color={tint} up={up} tip={tip} /> : null}
                  {!beamed && item.note.dur === 0.5 ? (
                    <path d={up ? GLYPHS.flagUp : GLYPHS.flagDown} transform={`translate(${up ? item.x + 5 : item.x - 6.4} ${tip})`} fill={tint} />
                  ) : null}
                </g>
              );
            })}
            {beamed ? (
              <path d={`M${group[0].x + (up ? 5 : -6.4)} ${beamY}H${group[group.length - 1].x + (up ? 6.4 : -5)}`} stroke={INK} strokeWidth="5" />
            ) : null}
          </g>
        );
      })}
    </>
  );
}

/**
 * Trecho na pauta. `index` é a próxima nota a tocar; as anteriores ficam verdes.
 * `marks` substitui essa regra quando o acerto é por nota (contra-ataque e ritmo).
 */
export function Staff({
  phrase,
  index = -1,
  marks,
  maxWidth = 560,
  scale = 1.15,
  label,
  onlyCurrent = false,
}: {
  phrase: Phrase;
  index?: number;
  marks?: NoteMark[];
  maxWidth?: number;
  scale?: number;
  label: string;
  /** Mostra só o sistema da nota atual e o seguinte, para trechos longos. */
  onlyCurrent?: boolean;
}) {
  const systems = layout(phrase, maxWidth);
  const markOf = (i: number): NoteMark => marks?.[i] ?? (i < index ? "done" : i === index ? "next" : "idle");
  const current = Math.max(
    0,
    systems.findIndex((system) => system.measures.flat().some((item) => item.index === index)),
  );
  const from = onlyCurrent ? Math.min(current, Math.max(0, systems.length - 2)) : 0;
  const shown = onlyCurrent ? systems.slice(from, from + 2) : systems;

  return (
    <div role="img" aria-label={label} className="flex w-full flex-col items-center gap-1">
      {shown.map((system, i) => {
        const box = bounds(system.measures.flat().map((item) => item.note));
        return (
          <svg
            key={from + i}
            viewBox={`-2 ${box.top} ${system.width + 4} ${box.bottom - box.top}`}
            style={{ width: (system.width + 4) * scale }}
            className="block h-auto max-w-full"
          >
            <System system={system} marks={markOf} color={(mark) => MARK_COLOR[mark]} hasBars={Boolean(phrase.beats)} last={from + i === systems.length - 1} />
          </svg>
        );
      })}
    </div>
  );
}

/** Uma nota só, em um <g>, para as placas do mapa (96 × 92 unidades). */
export function NoteCard({ note, lit = false }: { note: Note; lit?: boolean }) {
  const y = yOf(note);
  const position = staffPosition(note);
  const up = stemUp(note);
  const x = note.acc ? 66 : 60;
  // Notas muito acima ou abaixo da pauta deslocam o desenho para caber na placa.
  const shift = position > 9 ? 35 : position < -1 ? 20 : 26;
  return (
    <g>
      <rect x="0" y="0" width="92" height="88" rx="12" fill={lit ? "#FFF1D1" : "#FFFFFF"} stroke={INK} strokeWidth="2.5" />
      <g transform={`translate(5 ${shift})`}>
        <path d="M0 0H82M0 10H82M0 20H82M0 30H82M0 40H82" stroke={INK} strokeOpacity="0.55" strokeWidth="1.1" />
        <ClefGlyph clef={note.clef} x={3} />
        {note.acc ? <path d={note.acc === 1 ? GLYPHS.sharp : GLYPHS.flat} transform={`translate(${x - 19} ${y})`} fill={INK} /> : null}
        <Head note={{ ...note, dur: 1 }} x={x} color={INK} />
        <Stem note={note} x={x} color={INK} up={up} tip={up ? Math.min(y - 30, 20) : Math.max(y + 30, 20)} />
      </g>
    </g>
  );
}
