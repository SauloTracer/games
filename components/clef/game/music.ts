/** Notas, compassos e canções. Tudo puro: sem React e sem som. */

export type Clef = "treble" | "bass";

export type Note = {
  /** 0 = Dó ... 6 = Si */
  step: number;
  oct: number;
  acc: -1 | 0 | 1;
  midi: number;
  clef: Clef;
  /** Duração em tempos (semínima = 1). */
  dur: number;
  rest?: boolean;
};

/** Trecho pronto para desenhar e tocar. `beats` liga as barras de compasso; `pickup` é a anacruse. */
export type Phrase = { notes: Note[]; beats?: number; pickup?: number };

const LETTERS = "CDEFGAB";
const SEMITONES = [0, 2, 4, 5, 7, 9, 11];

export function makeNote(name: string, clef: Clef, dur = 1): Note {
  if (name === "R") {
    return { step: 6, oct: clef === "treble" ? 4 : 3, acc: 0, midi: -1, clef, dur, rest: true };
  }
  const step = LETTERS.indexOf(name[0]);
  const acc = name[1] === "#" ? 1 : name[1] === "b" ? -1 : 0;
  const oct = Number(name[name.length - 1]);
  return { step, oct, acc, midi: 12 * (oct + 1) + SEMITONES[step] + acc, clef, dur };
}

/** "E4 D4:0.5 R:1" → notas. Sem ":" a nota vale um tempo. */
export function parseNotes(text: string, clef: Clef): Note[] {
  return text
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [name, dur] = token.split(":");
      return makeNote(name, clef, dur ? Number(dur) : 1);
    });
}

/** Posição na pauta: 0 = primeira linha (de baixo), 1 = primeiro espaço... 8 = quinta linha. */
export function staffPosition(note: Note) {
  const bottom = note.clef === "treble" ? 4 * 7 + 2 : 2 * 7 + 4;
  return note.oct * 7 + note.step - bottom;
}

export function noteId(note: Note) {
  const acc = note.acc === 1 ? "#" : note.acc === -1 ? "b" : "";
  return `${note.clef}:${LETTERS[note.step]}${acc}${note.oct}`;
}

/** Nomes das sete notas na ordem de Dó a Si, já no idioma e no sistema escolhidos. */
export function noteName(note: Pick<Note, "step" | "acc">, names: readonly string[]) {
  return names[note.step] + (note.acc === 1 ? "♯" : note.acc === -1 ? "♭" : "");
}

/** Nome de uma tecla; as pretas usam sustenido. */
export function keyName(midi: number, names: readonly string[]) {
  const pc = ((midi % 12) + 12) % 12;
  const natural = SEMITONES.indexOf(pc);
  return natural >= 0 ? names[natural] : `${names[SEMITONES.indexOf(pc - 1)]}♯`;
}

export function isBlackKey(midi: number) {
  return !SEMITONES.includes(((midi % 12) + 12) % 12);
}

/** Em que compasso e em que tempo cada nota começa. */
export function timeline(phrase: Phrase) {
  const beats = phrase.beats;
  let at = beats && phrase.pickup ? beats - phrase.pickup : 0;
  return phrase.notes.map((note) => {
    const start = at;
    at += note.dur;
    return beats
      ? { start, measure: Math.floor(start / beats + 1e-6), beat: start - beats * Math.floor(start / beats + 1e-6) }
      : { start, measure: 0, beat: start };
  });
}

/** Acidente a desenhar antes de cada nota. Vale até o fim do compasso, por isso o bequadro. */
export function shownAccidentals(phrase: Phrase): (null | "sharp" | "flat" | "natural")[] {
  const times = timeline(phrase);
  let measure = -1;
  let active: Record<number, number> = {};
  return phrase.notes.map((note, index) => {
    if (times[index].measure !== measure) {
      measure = times[index].measure;
      active = {};
    }
    if (note.rest) return null;
    const place = note.oct * 7 + note.step;
    const before = active[place] ?? 0;
    active[place] = note.acc;
    if (before === note.acc) return null;
    return note.acc === 1 ? "sharp" : note.acc === -1 ? "flat" : "natural";
  });
}

export type Song = Phrase & { bpm: number };

function song(text: string, clef: Clef, beats: number, bpm: number, pickup = 0): Song {
  return { notes: parseNotes(text, clef), beats, bpm, pickup };
}

/** Só melodias em domínio público. */
export const SONGS = {
  mary: song("E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2", "treble", 4, 112),
  ode: song("E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2", "treble", 4, 112),
  twinkle: song("C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2", "treble", 4, 104),
  jacques: song("C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4", "treble", 4, 112),
  saints: song("R C4 E4 F4 G4:4 R C4 E4 F4 G4:4 R C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4", "treble", 4, 150),
  jingle: song("E3 E3 E3:2 E3 E3 E3:2 E3 G3 C3:1.5 D3:0.5 E3:4", "bass", 4, 144),
  susanna: song("C3:0.5 D3:0.5 E3 G3 G3:1.5 A3:0.5 G3 E3 C3:1.5 D3:0.5 E3 E3 D3 C3 D3:3", "bass", 4, 132, 1),
  amazing: song("C5 F5:2 A5:0.5 F5:0.5 A5:2 G5 F5:2 D5 C5:2", "treble", 3, 92, 1),
  joy: song("C6:2 B5:1.5 A5:0.5 G5:3 F5 E5:2 D5:2 C5:3 G5 A5:3 A5 B5:3 B5 C6:3", "treble", 4, 132),
  elise: song(
    "E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4 R:0.5 C4:0.5 E4:0.5 A4:0.5 B4 R:0.5 E4:0.5 G#4:0.5 B4:0.5 C5:2",
    "treble",
    3,
    126,
    1,
  ),
  minuet: song("C5 F4:0.5 G4:0.5 A4:0.5 Bb4:0.5 C5 F4 F4 D5 Bb4:0.5 C5:0.5 D5:0.5 E5:0.5 F5 F4 F4", "treble", 3, 116),
  canonBass: song("C4:2 G3:2 A3:2 E3:2 F3:2 C3:2 F3:2 G3:2", "bass", 4, 104),
  canon: song("E5:2 D5:2 C5:2 B4:2 A4:2 G4:2 A4:2 B4:2", "treble", 4, 104),
  finale: {
    notes: [
      ...parseNotes("E3 E3 F3 G3 G3 F3 E3 D3 C3 C3 D3 E3 E3:1.5 D3:0.5 D3:2", "bass"),
      ...parseNotes("E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4 R", "treble"),
    ],
    beats: 4,
    bpm: 116,
  } as Song,
};

export type SongId = keyof typeof SONGS;
export const SONG_IDS = Object.keys(SONGS) as SongId[];
