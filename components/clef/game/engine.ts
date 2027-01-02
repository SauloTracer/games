import { noteId, SONGS, type Note, type Phrase, type SongId } from "@/components/clef/game/music";
import { ENEMY_HP, getLevel, SPELL_DAMAGE, SPELL_LENGTH, type EnemyKind, type Level, type LevelId, type SpellId } from "@/components/clef/game/world";

export const MAX_FLAME = 6;
/** Acertos seguidos que reacendem um pedaço da chama. */
export const STREAK_BONUS = 8;

export type Cell = [number, number];
export type Direction = "up" | "right" | "down" | "left";
export type Step = { dir: Direction; to: Cell; note: Note };
export type TalkKind = "intro" | "npc" | "page" | "ending";
export type Spell = { id: SpellId; notes: Note[] };

export type Battle = {
  key: string;
  kind: EnemyKind;
  hp: number;
  maxHp: number;
  phase: "cast" | "defend";
  spells: Spell[];
  active: SpellId | null;
  index: number;
  shield: boolean;
  attack: Note[];
  attackIndex: number;
  /** O que aconteceu com cada nota do contra-ataque. */
  blocked: boolean[];
  /** Muda a cada nota do contra-ataque, para o relógio recomeçar. */
  turn: number;
  last: "hit" | "thunder" | "heal" | "shield" | "fizzle" | "blocked" | "hurt" | "saved" | null;
};

export type Challenge = { key: string; kind: "door" | "bridge" | "finale"; phrase: Phrase; index: number; song?: SongId };
export type Rhythm = { key: string; pattern: number[]; fails: number };

export type Feedback = { ok: false; midi: number; expected: Note | null } | { ok: true; note: Note } | null;

export type Run = {
  levelId: LevelId;
  pos: Cell;
  checkpoint: Cell;
  visited: Record<string, 1>;
  cleared: Record<string, 1>;
  steps: Step[];
  flame: number;
  streak: number;
  bestStreak: number;
  right: number;
  wrong: number;
  /** Erros seguidos na mesma nota; no segundo, a tecla certa acende. */
  misses: number;
  hint: number[];
  feedback: Feedback;
  mode: "talk" | "lesson" | "walk" | "challenge" | "rhythm" | "battle" | "fainted" | "won";
  talk: { kind: TalkKind; index: number } | null;
  lessonIndex: number;
  challenge: Challenge | null;
  rhythm: Rhythm | null;
  battle: Battle | null;
};

/** Notas respondidas: alimentam o sorteio, que repete mais o que a pessoa mais erra. */
export type Mastery = Record<string, { ok: number; bad: number }>;

export type Effect =
  | { type: "right" }
  | { type: "wrong" }
  | { type: "step" }
  | { type: "open"; song?: SongId }
  | { type: "bridge" }
  | { type: "spell"; id: SpellId }
  | { type: "hurt" }
  | { type: "banish" }
  | { type: "page" }
  | { type: "flame" }
  | { type: "faint" }
  | { type: "win" }
  | { type: "answer"; id: string; ok: boolean };

export type Context = { rng: () => number; calm: boolean; mastery: Mastery; talkLength: (kind: TalkKind, level: LevelId) => number };
export type Result = { run: Run; effects: Effect[] };

const DIRECTIONS: [Direction, number, number][] = [
  ["up", 0, -1],
  ["right", 1, 0],
  ["down", 0, 1],
  ["left", -1, 0],
];

export const cellKey = ([x, y]: Cell) => `${x},${y}`;
export const tileAt = (level: Level, [x, y]: Cell) => level.map[y]?.[x] ?? "#";

function findTile(level: Level, tile: string): Cell {
  for (let y = 0; y < level.map.length; y++) {
    const x = level.map[y].indexOf(tile);
    if (x >= 0) return [x, y];
  }
  throw new Error(`Mapa ${level.id} sem ${tile}`);
}

function weight(note: Note, mastery: Mastery) {
  const record = mastery[noteId(note)];
  if (!record) return 1.6;
  const total = record.ok + record.bad;
  return 0.6 + 3 * ((record.bad + 0.5) / (total + 1));
}

function pick(pool: Note[], context: Context): Note {
  const weights = pool.map((note) => weight(note, context.mastery));
  let roll = context.rng() * weights.reduce((sum, value) => sum + value, 0);
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

/** Sequência em uma só clave, sem repetir nota seguida e sem saltos maiores que uma quinta. */
function sequence(level: Level, length: number, context: Context, avoidFirst: number[] = []): Note[] {
  const clefs = [...new Set(level.pool.map((note) => note.clef))];
  const clef = clefs[Math.floor(context.rng() * clefs.length)];
  const pool = level.pool.filter((note) => note.clef === clef);
  const notes: Note[] = [];
  for (let i = 0; i < length; i++) {
    const previous = notes[i - 1];
    const near = pool.filter((note) => (previous ? note.midi !== previous.midi && Math.abs(note.midi - previous.midi) <= 7 : !avoidFirst.includes(note.midi)));
    notes.push(pick(near.length ? near : pool, context));
  }
  return notes;
}

function rollSteps(run: Run, context: Context): Step[] {
  const level = getLevel(run.levelId);
  const used = new Set<number>();
  // Não repete a nota que a pessoa acabou de tocar, se houver outra.
  const previous = run.feedback?.ok ? run.feedback.note.midi : -1;
  const steps: Step[] = [];
  for (const [dir, dx, dy] of DIRECTIONS) {
    const to: Cell = [run.pos[0] + dx, run.pos[1] + dy];
    if (tileAt(level, to) === "#") continue;
    const free = level.pool.filter((note) => !used.has(note.midi));
    const fresh = free.filter((note) => note.midi !== previous);
    const note = pick(fresh.length >= 2 ? fresh : free, context);
    used.add(note.midi);
    steps.push({ dir, to, note });
  }
  return steps;
}

export function startRun(levelId: LevelId, context: Context): Run {
  const level = getLevel(levelId);
  const start = findTile(level, "S");
  const run: Run = {
    levelId,
    pos: start,
    checkpoint: start,
    visited: { [cellKey(start)]: 1 },
    cleared: {},
    steps: [],
    flame: MAX_FLAME,
    streak: 0,
    bestStreak: 0,
    right: 0,
    wrong: 0,
    misses: 0,
    hint: [],
    feedback: null,
    mode: "talk",
    talk: { kind: "intro", index: 0 },
    lessonIndex: 0,
    challenge: null,
    rhythm: null,
    battle: null,
  };
  run.steps = rollSteps(run, context);
  return run;
}

function good(run: Run, note: Note, effects: Effect[]): Run {
  const streak = run.streak + 1;
  const relight = streak % STREAK_BONUS === 0 && run.flame < MAX_FLAME;
  effects.push({ type: "right" }, { type: "answer", id: noteId(note), ok: true });
  if (relight) effects.push({ type: "flame" });
  return {
    ...run,
    right: run.right + 1,
    streak,
    bestStreak: Math.max(run.bestStreak, streak),
    flame: relight ? run.flame + 1 : run.flame,
    misses: 0,
    hint: [],
    feedback: { ok: true, note },
  };
}

function bad(run: Run, midi: number, expected: Note | null, targets: Note[], context: Context, effects: Effect[], cost = 1): Run {
  // Com vários caminhos possíveis, a nota confundida é a mais próxima da que foi tocada.
  const blamed = expected ?? [...targets].sort((a, b) => Math.abs(a.midi - midi) - Math.abs(b.midi - midi))[0];
  effects.push({ type: "wrong" });
  if (blamed) effects.push({ type: "answer", id: noteId(blamed), ok: false });
  const misses = run.misses + 1;
  const flame = context.calm ? run.flame : Math.max(0, run.flame - cost);
  const next: Run = {
    ...run,
    wrong: run.wrong + 1,
    streak: 0,
    misses,
    flame,
    hint: misses >= 2 ? targets.map((note) => note.midi) : run.hint,
    feedback: { ok: false, midi, expected },
  };
  return flame === 0 ? faint(next, effects) : next;
}

function faint(run: Run, effects: Effect[]): Run {
  effects.push({ type: "faint" });
  return { ...run, mode: "fainted", challenge: null, battle: null, rhythm: null, hint: [], misses: 0 };
}

/** Coloca a personagem na casa e dispara o que houver nela. */
function enter(run: Run, to: Cell, context: Context, effects: Effect[]): Run {
  const level = getLevel(run.levelId);
  const key = cellKey(to);
  const tile = tileAt(level, to);
  let next: Run = {
    ...run,
    pos: to,
    visited: { ...run.visited, [key]: 1 },
    mode: "walk",
    challenge: null,
    rhythm: null,
    battle: null,
    hint: [],
    misses: 0,
  };
  next.steps = rollSteps(next, context);
  effects.push({ type: "step" });

  if (tile === "F") {
    if (next.flame < MAX_FLAME) effects.push({ type: "flame" });
    next = { ...next, flame: MAX_FLAME, checkpoint: to };
  }
  if ((tile === "N" || tile === "P") && !run.cleared[key]) {
    if (tile === "P") effects.push({ type: "page" });
    next = { ...next, cleared: { ...next.cleared, [key]: 1 }, mode: "talk", talk: { kind: tile === "N" ? "npc" : "page", index: 0 } };
  }
  if (tile === "E") {
    effects.push({ type: "win" });
    next = { ...next, mode: "won" };
  }
  return next;
}

function countCleared(run: Run, level: Level, tile: string) {
  return Object.keys(run.cleared).filter((key) => {
    const [x, y] = key.split(",").map(Number);
    return tileAt(level, [x, y]) === tile;
  }).length;
}

function rollSpells(level: Level, context: Context): Spell[] {
  const firsts: number[] = [];
  return level.spells.map((id) => {
    const notes = sequence(level, SPELL_LENGTH[id], context, firsts);
    firsts.push(notes[0].midi);
    return { id, notes };
  });
}

/** Tenta andar: casas com obstáculo abrem o desafio antes. */
function approach(run: Run, to: Cell, context: Context, effects: Effect[]): Run {
  const level = getLevel(run.levelId);
  const key = cellKey(to);
  const tile = tileAt(level, to);
  if (run.cleared[key] || !"DBMCX".includes(tile)) return enter(run, to, context, effects);

  if (tile === "D") {
    const song = level.songs[countCleared(run, level, "D") % level.songs.length];
    return openSong({ ...run }, key, "door", song);
  }
  if (tile === "B") {
    return { ...run, mode: "challenge", challenge: { key, kind: "bridge", phrase: { notes: sequence(level, level.bridge, context) }, index: 0 } };
  }
  if (tile === "M") {
    const pattern = level.rhythms[Math.floor(context.rng() * level.rhythms.length)];
    return { ...run, mode: "rhythm", rhythm: { key, pattern, fails: 0 } };
  }
  const kind: EnemyKind = tile === "X" ? "silence" : level.enemies[countCleared(run, level, "C") % level.enemies.length];
  return {
    ...run,
    mode: "battle",
    battle: {
      key,
      kind,
      hp: ENEMY_HP[kind],
      maxHp: ENEMY_HP[kind],
      phase: "cast",
      spells: rollSpells(level, context),
      active: null,
      index: 0,
      shield: false,
      attack: [],
      attackIndex: 0,
      blocked: [],
      turn: 0,
      last: null,
    },
  };
}

/** Pausas não são tocadas: o índice pula por cima delas. */
export function skipRests(notes: Note[], index: number) {
  let next = index;
  while (notes[next]?.rest) next++;
  return next;
}

function openSong(run: Run, key: string, kind: "door" | "finale", song: SongId): Run {
  const phrase = SONGS[song];
  return { ...run, mode: "challenge", battle: null, challenge: { key, kind, phrase, index: skipRests(phrase.notes, 0), song } };
}

function keyToCell(key: string): Cell {
  const [x, y] = key.split(",").map(Number);
  return [x, y];
}

function solve(run: Run, key: string, context: Context, effects: Effect[]): Run {
  return enter({ ...run, cleared: { ...run.cleared, [key]: 1 } }, keyToCell(key), context, effects);
}

function startAttack(battle: Battle, level: Level, context: Context): Battle {
  return {
    ...battle,
    phase: "defend",
    active: null,
    index: 0,
    attack: sequence(level, level.attack, context),
    attackIndex: 0,
    blocked: [],
    turn: battle.turn + 1,
  };
}

function afterAttackNote(run: Run, blocked: boolean, context: Context): Run {
  const battle = run.battle;
  if (!battle || run.mode !== "battle") return run;
  const level = getLevel(run.levelId);
  const attackIndex = battle.attackIndex + 1;
  const base: Battle = { ...battle, attackIndex, blocked: [...battle.blocked, blocked], turn: battle.turn + 1 };
  if (attackIndex < battle.attack.length) return { ...run, battle: base };
  return { ...run, battle: { ...base, phase: "cast", spells: rollSpells(level, context), active: null, index: 0 } };
}

function battleKey(run: Run, midi: number, context: Context, effects: Effect[]): Run {
  const battle = run.battle;
  if (!battle) return run;
  const level = getLevel(run.levelId);

  if (battle.phase === "defend") {
    const note = battle.attack[battle.attackIndex];
    if (note.midi === midi) {
      const next = good(run, note, effects);
      return afterAttackNote({ ...next, battle: { ...battle, last: "blocked" } }, true, context);
    }
    return hurt(run, midi, context, effects);
  }

  const spell = battle.active ? battle.spells.find((item) => item.id === battle.active) : battle.spells.find((item) => item.notes[0].midi === midi);
  const expected = spell?.notes[battle.index] ?? null;

  if (!spell || !expected || expected.midi !== midi) {
    // Errar o feitiço não apaga a chama: o preço é dar a vez à criatura.
    const next = bad(run, midi, expected, expected ? [expected] : battle.spells.map((item) => item.notes[0]), context, effects, 0);
    return { ...next, hint: [], misses: 0, battle: { ...startAttack(battle, level, context), last: "fizzle" } };
  }

  const next = good(run, expected, effects);
  const index = battle.index + 1;
  if (index < spell.notes.length) return { ...next, battle: { ...battle, active: spell.id, index } };

  effects.push({ type: "spell", id: spell.id });
  const hp = Math.max(0, battle.hp - SPELL_DAMAGE[spell.id]);
  if (hp === 0) {
    effects.push({ type: "banish" });
    if (battle.kind === "silence") return openSong({ ...next, flame: MAX_FLAME }, battle.key, "finale", "finale");
    return solve(next, battle.key, context, effects);
  }
  const healed = spell.id === "lullaby" ? Math.min(MAX_FLAME, next.flame + 2) : next.flame;
  const struck: Battle = { ...battle, hp, shield: battle.shield || spell.id === "shield" };
  const last = spell.id === "lumen" ? "hit" : spell.id === "thunder" ? "thunder" : spell.id === "lullaby" ? "heal" : "shield";
  return { ...next, flame: healed, battle: { ...startAttack(struck, level, context), last } };
}

/** Nota errada ou fora do tempo no contra-ataque. O escudo absorve a primeira. */
function hurt(run: Run, midi: number, context: Context, effects: Effect[]): Run {
  const battle = run.battle;
  if (!battle || battle.phase !== "defend") return run;
  const note = battle.attack[battle.attackIndex];
  const next = bad(run, midi, note, [note], context, effects, battle.shield ? 0 : 1);
  if (next.mode !== "battle") return next;
  effects.push({ type: "hurt" });
  const marked: Run = { ...next, hint: [], misses: 0, battle: { ...battle, shield: false, last: battle.shield ? "saved" : "hurt" } };
  return afterAttackNote(marked, false, context);
}

export function pressKey(run: Run, midi: number, context: Context): Result {
  const effects: Effect[] = [];
  const level = getLevel(run.levelId);

  if (run.mode === "lesson") {
    const note = level.lesson[run.lessonIndex];
    if (!note) return { run: { ...run, mode: "walk" }, effects };
    if (note.midi !== midi) {
      effects.push({ type: "wrong" });
      return { run: { ...run, feedback: { ok: false, midi, expected: note } }, effects };
    }
    effects.push({ type: "right" });
    const lessonIndex = run.lessonIndex + 1;
    const done = lessonIndex >= level.lesson.length;
    return { run: { ...run, lessonIndex, feedback: done ? null : { ok: true, note }, mode: done ? "walk" : "lesson" }, effects };
  }

  if (run.mode === "walk") {
    const step = run.steps.find((item) => item.note.midi === midi);
    if (!step) {
      return {
        run: bad(
          run,
          midi,
          null,
          run.steps.map((item) => item.note),
          context,
          effects,
        ),
        effects,
      };
    }
    return { run: approach(good(run, step.note, effects), step.to, context, effects), effects };
  }

  if (run.mode === "challenge" && run.challenge) {
    const { phrase, index, key, kind, song } = run.challenge;
    const note = phrase.notes[index];
    if (note.midi !== midi) return { run: bad(run, midi, note, [note], context, effects), effects };
    const next = good(run, note, effects);
    const following = skipRests(phrase.notes, index + 1);
    if (following < phrase.notes.length) {
      return { run: { ...next, challenge: { ...run.challenge, index: following } }, effects };
    }
    effects.push(kind === "bridge" ? { type: "bridge" } : { type: "open", song });
    const solved = solve(next, key, context, effects);
    return { run: kind === "finale" ? { ...solved, mode: "talk", talk: { kind: "ending", index: 0 } } : solved, effects };
  }

  if (run.mode === "battle") return { run: battleKey(run, midi, context, effects), effects };
  return { run, effects };
}

/** Passa a fala. Depois da abertura vem a lição; depois do resto, o passeio continua. */
export function advanceTalk(run: Run, context: Context): Run {
  if (!run.talk) return run;
  const { kind, index } = run.talk;
  if (index + 1 < context.talkLength(kind, run.levelId)) return { ...run, talk: { kind, index: index + 1 } };
  const lesson = kind === "intro" && getLevel(run.levelId).lesson.length > 0;
  return { ...run, talk: null, mode: lesson ? "lesson" : "walk", feedback: null };
}

export function skipTalk(run: Run, context: Context): Run {
  let next = run;
  while (next.talk) next = advanceTalk(next, context);
  return next;
}

export function skipLesson(run: Run): Run {
  return run.mode === "lesson" ? { ...run, mode: "walk", feedback: null } : run;
}

export function attackTimeout(run: Run, context: Context): Result {
  const effects: Effect[] = [];
  return { run: hurt(run, -1, context, effects), effects };
}

/** Acende as teclas certas de agora. Custa a sequência de acertos, não a chama. */
export function askHint(run: Run): Run {
  let notes: Note[] = [];
  if (run.mode === "walk") notes = run.steps.map((step) => step.note);
  if (run.mode === "challenge" && run.challenge) notes = [run.challenge.phrase.notes[run.challenge.index]];
  if (run.mode === "battle" && run.battle) {
    const battle = run.battle;
    const active = battle.spells.find((spell) => spell.id === battle.active);
    notes =
      battle.phase === "defend" ? [battle.attack[battle.attackIndex]] : active ? [active.notes[battle.index]] : battle.spells.map((spell) => spell.notes[0]);
  }
  return notes.length ? { ...run, hint: notes.map((note) => note.midi), streak: 0 } : run;
}

/** Desiste do desafio e continua na casa de antes. */
export function stepBack(run: Run): Run {
  return { ...run, mode: "walk", challenge: null, rhythm: null, battle: null, hint: [], misses: 0, feedback: null };
}

export function finishRhythm(run: Run, passed: boolean, context: Context): Result {
  const effects: Effect[] = [];
  if (!run.rhythm) return { run, effects };
  if (!passed) return { run: { ...run, rhythm: { ...run.rhythm, fails: run.rhythm.fails + 1 } }, effects };
  effects.push({ type: "bridge" });
  return { run: solve(run, run.rhythm.key, context, effects), effects };
}

/** Volta à última fogueira com a chama cheia; o que já foi aberto continua aberto. */
export function wakeUp(run: Run, context: Context): Run {
  const next: Run = { ...run, pos: run.checkpoint, flame: MAX_FLAME, mode: "walk", feedback: null };
  return { ...next, steps: rollSteps(next, context) };
}

export function starsFor(run: Pick<Run, "right" | "wrong">) {
  const accuracy = run.right / Math.max(1, run.right + run.wrong);
  return accuracy >= 0.95 ? 3 : accuracy >= 0.85 ? 2 : 1;
}
