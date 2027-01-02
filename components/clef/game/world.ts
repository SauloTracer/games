import { makeNote, type Clef, type Note, type SongId } from "@/components/clef/game/music";

export type RegionId = "village" | "forest" | "mine" | "peaks" | "tower" | "hall";
export type EnemyKind = "blot" | "echo" | "creak" | "silence";
export type SpellId = "lumen" | "lullaby" | "shield" | "thunder";
export type LevelId = "1-1" | "1-2" | "2-1" | "2-2" | "3-1" | "3-2" | "4-1" | "4-2" | "5-1" | "5-2" | "6-1";

/**
 * Mapa de cada fase:
 * # parede · . caminho · S início · E saída · F fogueira · N conversa · P página perdida
 * D porta (canção) · B ponte (sequência) · M relógio (ritmo) · C criatura · X o Silêncio
 */
export type Level = {
  id: LevelId;
  region: RegionId;
  map: string[];
  /** Notas apresentadas antes de a fase começar. */
  lesson: Note[];
  /** Notas que aparecem na fase. */
  pool: Note[];
  /** Canções das portas, na ordem em que são abertas. */
  songs: SongId[];
  rhythms: number[][];
  enemies: EnemyKind[];
  spells: SpellId[];
  bridge: number;
  attack: number;
  /** Segundos para responder cada nota do contra-ataque. */
  seconds: number;
};

export type Region = { id: RegionId; low: number; high: number; levels: LevelId[] };

const list = (names: string, clef: Clef): Note[] => names.split(" ").map((name) => makeNote(name, clef));

export const REGIONS: Region[] = [
  { id: "village", low: 60, high: 72, levels: ["1-1", "1-2"] },
  { id: "forest", low: 60, high: 77, levels: ["2-1", "2-2"] },
  { id: "mine", low: 48, high: 60, levels: ["3-1", "3-2"] },
  { id: "peaks", low: 72, high: 84, levels: ["4-1", "4-2"] },
  { id: "tower", low: 60, high: 77, levels: ["5-1", "5-2"] },
  { id: "hall", low: 48, high: 76, levels: ["6-1"] },
];

export const LEVELS: Level[] = [
  {
    id: "1-1",
    region: "village",
    map: ["#########", "#P..#####", "###.#####", "#S.N..B.#", "#######.#", "###E.D..#", "#########"],
    lesson: list("G4 C4 D4 E4", "treble"),
    pool: list("C4 D4 E4 G4", "treble"),
    songs: ["mary"],
    rhythms: [],
    enemies: [],
    spells: ["lumen"],
    bridge: 4,
    attack: 1,
    seconds: 9,
  },
  {
    id: "1-2",
    region: "village",
    map: ["#########", "#S..N...#", "####.##.#", "#P...#F.#", "######.##", "#E.D.C.##", "#########"],
    lesson: list("F4", "treble"),
    pool: list("C4 D4 E4 F4 G4", "treble"),
    songs: ["ode"],
    rhythms: [],
    enemies: ["blot"],
    spells: ["lumen"],
    bridge: 5,
    attack: 1,
    seconds: 9,
  },
  {
    id: "2-1",
    region: "forest",
    map: ["#########", "#S.B..N.#", "####.##.#", "#P.C.##.#", "######F.#", "#E.M..D##", "#########"],
    lesson: list("A4 B4 C5", "treble"),
    pool: list("D4 E4 F4 G4 A4 B4 C5", "treble"),
    songs: ["twinkle"],
    rhythms: [
      [1, 1, 2, 1, 1, 2],
      [2, 2, 1, 1, 2],
    ],
    enemies: ["echo"],
    spells: ["lumen", "lullaby"],
    bridge: 5,
    attack: 1,
    seconds: 8,
  },
  {
    id: "2-2",
    region: "forest",
    map: ["#########", "#S.N.C..#", "###.###.#", "#P.B#..F#", "#####.###", "#.C.M.###", "#.#######", "#.D..E###", "#########"],
    lesson: list("D5 E5 F5", "treble"),
    pool: list("C4 E4 F4 G4 A4 B4 C5 D5 E5 F5", "treble"),
    songs: ["jacques"],
    rhythms: [
      [1, 0.5, 0.5, 1, 1, 0.5, 0.5, 1, 2],
      [0.5, 0.5, 1, 0.5, 0.5, 1, 1, 1, 2],
    ],
    enemies: ["blot", "echo"],
    spells: ["lumen", "lullaby"],
    bridge: 6,
    attack: 2,
    seconds: 8,
  },
  {
    id: "3-1",
    region: "mine",
    map: ["#########", "###S..N.#", "#######.#", "#P.C.B..#", "####.##.#", "#F...M..#", "#.#######", "#.D.E####", "#########"],
    lesson: list("F3 G3 A3 B3 C4", "bass"),
    pool: list("F3 G3 A3 B3 C4", "bass"),
    songs: ["jingle"],
    rhythms: [
      [2, 1, -1, 1, 1, 2],
      [1, -1, 1, -1, 1, 1, 2],
    ],
    enemies: ["creak"],
    spells: ["lumen", "lullaby", "shield"],
    bridge: 5,
    attack: 2,
    seconds: 8,
  },
  {
    id: "3-2",
    region: "mine",
    map: ["#########", "#S.C.N..#", "####.##B#", "#P...##.#", "######..#", "#.M.C.F##", "#.#######", "#..D..E##", "#########"],
    lesson: list("E3 D3 C3", "bass"),
    pool: list("C3 D3 E3 F3 G3 A3 B3 C4", "bass"),
    songs: ["susanna"],
    rhythms: [
      [1, 0.5, 0.5, 1, -1, 1, 0.5, 0.5, 2],
      [0.5, 0.5, 1, -1, 1, 2, 2],
    ],
    enemies: ["creak", "echo"],
    spells: ["lumen", "lullaby", "shield"],
    bridge: 6,
    attack: 2,
    seconds: 7,
  },
  {
    id: "4-1",
    region: "peaks",
    map: ["#########", "#E.D..###", "#####.###", "#P.B..C.#", "#######.#", "#F..M...#", "#.#######", "#.N..S###", "#########"],
    lesson: list("G5 A5", "treble"),
    pool: list("C5 D5 E5 F5 G5 A5", "treble"),
    songs: ["amazing"],
    rhythms: [
      [1.5, 0.5, 1, 1, 1.5, 0.5, 2],
      [3, 1, 1.5, 0.5, 2],
    ],
    enemies: ["echo"],
    spells: ["lumen", "lullaby", "thunder"],
    bridge: 6,
    attack: 2,
    seconds: 7,
  },
  {
    id: "4-2",
    region: "peaks",
    map: ["#########", "#P.C..DE#", "####.####", "##F..B..#", "#######.#", "##.C.M..#", "##.######", "##.N.S###", "#########"],
    lesson: list("B5 C6", "treble"),
    pool: list("C5 D5 E5 F5 G5 A5 B5 C6", "treble"),
    songs: ["joy"],
    rhythms: [
      [1.5, 0.5, 2, 3, 1],
      [1, 1.5, 0.5, 1, 1.5, 0.5, 2],
    ],
    enemies: ["creak", "blot"],
    spells: ["lumen", "lullaby", "thunder"],
    bridge: 6,
    attack: 3,
    seconds: 7,
  },
  {
    id: "5-1",
    region: "tower",
    map: ["#########", "#S.N.B..#", "###.###.#", "#P.C#F..#", "#####.###", "#..M..###", "#.#######", "#.C.D.E##", "#########"],
    lesson: list("F#4 G#4 D#5", "treble"),
    pool: list("E4 F4 F#4 G4 G#4 A4 B4 C5 C#5 D5 D#5 E5", "treble"),
    songs: ["elise"],
    rhythms: [
      [0.5, 0.5, 1, -1, 1, 1.5, 0.5, 2],
      [1, -0.5, 0.5, 1, 1, 0.5, 0.5, 1, 2],
    ],
    enemies: ["echo", "creak"],
    spells: ["lumen", "shield", "thunder"],
    bridge: 6,
    attack: 3,
    seconds: 7,
  },
  {
    id: "5-2",
    region: "tower",
    map: ["#########", "#E.D.C.##", "######.##", "#P..B..##", "######M##", "#F.C...##", "#.#######", "#..N.S###", "#########"],
    lesson: list("Bb4 Eb4 Ab4", "treble"),
    pool: list("D4 Eb4 E4 F4 F#4 G4 Ab4 A4 Bb4 B4 C5 D5 Eb5 F5", "treble"),
    songs: ["minuet"],
    rhythms: [
      [1.5, 0.5, 1, -1, 0.5, 0.5, 1, 2],
      [-1, 1, 1.5, 0.5, 1, 0.5, 0.5, 2],
    ],
    enemies: ["creak", "echo"],
    spells: ["lumen", "shield", "thunder"],
    bridge: 7,
    attack: 3,
    seconds: 6,
  },
  {
    id: "6-1",
    region: "hall",
    map: ["###########", "#S.N.C.B..#", "#########.#", "#P.C..D.F.#", "#####.#####", "#F.M..#####", "#.#########", "#.D..X.E###", "###########"],
    lesson: [],
    pool: [...list("C3 D3 E3 F3 G3 A3 B3 F#3 Bb3", "bass"), ...list("C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F#4 Bb4", "treble")],
    songs: ["canonBass", "canon"],
    rhythms: [
      [1, -1, 1.5, 0.5, -1, 1, 0.5, 0.5, 1],
      [-1, 1, -1, 1, 0.5, 0.5, 1, -1, 1],
    ],
    enemies: ["echo", "creak"],
    spells: ["lumen", "lullaby", "thunder"],
    bridge: 7,
    attack: 3,
    seconds: 6,
  },
];

export const LEVEL_IDS = LEVELS.map((level) => level.id);

export function getLevel(id: LevelId) {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}

export function getRegion(id: RegionId) {
  return REGIONS.find((region) => region.id === id) ?? REGIONS[0];
}

export const ENEMY_HP: Record<EnemyKind, number> = { blot: 2, echo: 3, creak: 4, silence: 7 };
export const SPELL_LENGTH: Record<SpellId, number> = { lumen: 3, lullaby: 3, shield: 3, thunder: 5 };
export const SPELL_DAMAGE: Record<SpellId, number> = { lumen: 1, lullaby: 0, shield: 0, thunder: 3 };
