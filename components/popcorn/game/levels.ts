import type { PopcornStage } from "@/components/popcorn/game/types";

/**
 * Fases desenhadas à mão para este jogo.
 * T árvore · ~ lagoa · h feno · . chão · P tatu · O toca · a formiga · s caracol · c gralha
 */
export const STAGES: PopcornStage[] = [
  // 1. Primeira horta
  {
    gold: 2,
    map: [
      "...h...h...",
      ".P.h.T.h.a.",
      "...h...h...",
      "hh..hhh..hh",
      "....h~h....",
      ".T.h~~~h.T.",
      "....h~h....",
      "hh..hhh..hh",
      "...h...h...",
      ".a.h.T.h.O.",
      "...h...h...",
    ],
  },
  // 2. Duas lagoas
  {
    gold: 3,
    map: [
      "O..hh.hh...",
      ".T..h.h..T.",
      "h.~~...~~.h",
      "h.~~.h.~~.h",
      "..hh.h.hh..",
      "a...hTh...a",
      "..hh.h.hh..",
      "h.~~.h.~~.h",
      "h.~~...~~.h",
      ".T..h.h..T.",
      "...hh.hh..P",
    ],
  },
  // 3. Riacho com passagens
  {
    gold: 3,
    map: [
      ".P.h..hh.s.",
      "...h.T.h...",
      "hh...h...hh",
      ".hT..h..Th.",
      "~~~.~~~.~~~",
      ".h...h...h.",
      "~~~.~~~.~~~",
      ".hT..h..Th.",
      "hh...h...hh",
      "...h.T.h...",
      ".a.hh..h.O.",
    ],
  },
  // 4. Bosque em diagonal
  {
    gold: 3,
    map: [
      "P..h..hT..c",
      "..hT.h...h.",
      ".hT..h.Th..",
      "h...h.T..hh",
      "..hh.T.hh..",
      ".h..T~T..h.",
      "..hh.T.hh..",
      "hh..T.h...h",
      "..hT.h..Th.",
      ".h...h.Th..",
      "a..Th..h..O",
    ],
  },
  // 5. Caracol gigante
  {
    gold: 4,
    map: [
      "P.hh...hh..",
      ".TTTT.TTTT.",
      "..hh...h.T.",
      ".TTTT.TT.Th",
      ".T..h.hT.Th",
      "hT.TO..T.T.",
      "hT.TTTTT.T.",
      ".T..hh...T.",
      ".TTT.TTTTT.",
      "..h..sh....",
      "a..hh..hh.s",
    ],
  },
  // 6. Ilhas
  {
    gold: 4,
    map: [
      "..h.~~~.h..",
      ".P.h.~.h.a.",
      "h.hh...hh.h",
      ".h.~.h.~.h.",
      "~..~hhh~..~",
      "~~.hhOhh.~~",
      "~..~hhh~..~",
      ".h.~.h.~.h.",
      "h.hh...hh.h",
      ".a.h.~.h.s.",
      "..h.~~~.h..",
    ],
  },
  // 7. Fileiras do pomar
  {
    gold: 4,
    map: [
      "a.hh...hh.O",
      ".TT.TTT.TT.",
      "h..hh.hh..h",
      ".TTT.T.TTT.",
      "..hh...hh..",
      "TT.TThTT.TT",
      "..hh.c.hh..",
      ".TTT.T.TTT.",
      "h..hh.hh..h",
      ".TT.TTT.TT.",
      "P.hh...hh.a",
    ],
  },
  // 8. Cata-vento
  {
    gold: 4,
    map: [
      "P..h~~h..hs",
      "..hh~~h.T.h",
      "hh...h..TT.",
      "TTT.h.h..h.",
      ".T.h...h~~~",
      ".h..hOh..h.",
      "~~~h...h.T.",
      ".h..h.h.TTT",
      ".TT..h...hh",
      "h.T.h~~hh..",
      "ch..h~~h..a",
    ],
  },
  // 9. Estrada da roça
  {
    gold: 5,
    map: [
      "hh.T.a.T.hh",
      "h..h...h..h",
      ".T.hh.hh.T.",
      ".~~~h.h~~~.",
      "h..hh.hh..h",
      "P.....h...O",
      "h..hh.hh..h",
      ".~~~h.h~~~.",
      ".T.hh.hh.T.",
      "h..h...h..h",
      "hh.T.s.T.hc",
    ],
  },
  // 10. Olho-d'água
  {
    gold: 5,
    map: [
      "..hhh.hhh..",
      ".T..h.h..T.",
      "h..~~~~~..h",
      "hh~~h.h~~hh",
      "h.~h.a.h~.h",
      "....hOh....",
      "h.~h...h~.h",
      "hh~~h.h~~hh",
      "h..~~.~~..h",
      ".T..h.h..T.",
      "P.hhh.hhh.c",
    ],
  },
  // 11. Bando de gralhas
  {
    gold: 5,
    map: [
      "c.h.hhh.h.c",
      ".hT..h..Th.",
      "h..hT.Th..h",
      ".T.h.~.h.T.",
      "hh..~~~..hh",
      ".h.h~~~h.h.",
      "hh..~~~..hh",
      ".T.h.~.h.T.",
      "h..hT.Th..h",
      "..T..h..Th.",
      "P..hhhhh.hO",
    ],
  },
  // 12. A grande colheita
  {
    gold: 6,
    map: [
      "a.hh~O~hh.c",
      ".Th.~h~.hT.",
      "h..hh.hh..h",
      "hT~.hTh.~Th",
      ".h~h...h~h.",
      "..h..s..h..",
      ".h~h...h~h.",
      "hT~.hTh.~Th",
      "h..hh.hh..h",
      ".T..hhh.hT.",
      "..P.hTh.h.s",
    ],
  },
];
