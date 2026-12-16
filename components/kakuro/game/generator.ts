import { buildPuzzle, findSolutions } from "./engine";
import type { KakuroCell, KakuroDifficulty, KakuroPuzzle } from "./types";

type Random = () => number;

type DifficultySpec = {
  /** Casas internas (sem contar a linha e a coluna de pistas). */
  size: number;
  /** Chance de cada casa interna começar preta. */
  blockChance: number;
  /** Maior sequência permitida. */
  maxRun: number;
  /**
   * Quanto o sorteio dos dígitos ignora a tendência de cada sequência (veja `fillDigits`).
   * Mais ruído = somas com mais combinações possíveis = puzzle mais difícil.
   */
  noise: number;
};

export const difficultySpecs: Record<KakuroDifficulty, DifficultySpec> = {
  easy: { size: 6, blockChance: 0.22, maxRun: 4, noise: 3 },
  medium: { size: 8, blockChance: 0.2, maxRun: 5, noise: 5 },
  hard: { size: 10, blockChance: 0.2, maxRun: 6, noise: 7 },
};

/**
 * Sorteia o desenho do tabuleiro (true = casa branca), com simetria de 180°: sem sequências de
 * uma casa só, sem sequências maiores que `maxRun` e com todas as casas brancas conectadas.
 */
function generateLayout(spec: DifficultySpec, random: Random): boolean[] | null {
  const size = spec.size + 1;
  const white = new Array<boolean>(size * size).fill(false);
  const at = (r: number, c: number) => r * size + c;
  const mirror = (r: number, c: number): [number, number] => [size - r, size - c];

  for (let r = 1; r < size; r += 1) {
    for (let c = 1; c < size; c += 1) {
      const [mr, mc] = mirror(r, c);
      if (at(r, c) > at(mr, mc)) {
        continue;
      }
      const isWhite = random() >= spec.blockChance;
      white[at(r, c)] = isWhite;
      white[at(mr, mc)] = isWhite;
    }
  }

  const setBlock = (r: number, c: number) => {
    const [mr, mc] = mirror(r, c);
    white[at(r, c)] = false;
    white[at(mr, mc)] = false;
  };

  const runLength = (r: number, c: number, dr: number, dc: number) => {
    let length = 1;
    for (let rr = r + dr, cc = c + dc; rr < size && cc < size && white[at(rr, cc)]; rr += dr, cc += dc) {
      length += 1;
    }
    for (let rr = r - dr, cc = c - dc; rr > 0 && cc > 0 && white[at(rr, cc)]; rr -= dr, cc -= dc) {
      length += 1;
    }
    return length;
  };

  // Corta sequências longas demais e apaga sequências de uma casa até o desenho estabilizar.
  for (let pass = 0; pass < 50; pass += 1) {
    let changed = false;
    for (let r = 1; r < size; r += 1) {
      for (let c = 1; c < size; c += 1) {
        if (!white[at(r, c)]) {
          continue;
        }
        const across = runLength(r, c, 0, 1);
        const down = runLength(r, c, 1, 0);
        if (across === 1 || down === 1) {
          setBlock(r, c);
          changed = true;
        } else if (across > spec.maxRun || down > spec.maxRun) {
          // Corta numa posição sorteada da sequência, a partir desta casa.
          const dr = across > spec.maxRun ? 0 : 1;
          const dc = across > spec.maxRun ? 1 : 0;
          const offset = 1 + Math.floor(random() * (spec.maxRun - 1));
          const rr = r + dr * offset;
          const cc = c + dc * offset;
          setBlock(rr < size ? rr : r, cc < size ? cc : c);
          changed = true;
        }
      }
    }
    if (!changed) {
      break;
    }
  }

  // Confere de novo (o laço pode ter parado sem estabilizar) e mede a conectividade.
  const whites: number[] = [];
  for (let r = 1; r < size; r += 1) {
    for (let c = 1; c < size; c += 1) {
      if (!white[at(r, c)]) {
        continue;
      }
      const across = runLength(r, c, 0, 1);
      const down = runLength(r, c, 1, 0);
      if (across < 2 || down < 2 || across > spec.maxRun || down > spec.maxRun) {
        return null;
      }
      whites.push(at(r, c));
    }
  }
  if (whites.length < spec.size * spec.size * 0.5) {
    return null;
  }

  const seen = new Set<number>([whites[0]]);
  const queue = [whites[0]];
  while (queue.length) {
    const current = queue.pop()!;
    const r = Math.floor(current / size);
    const c = current % size;
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      const next = at(nr, nc);
      if (nr > 0 && nc > 0 && nr < size && nc < size && white[next] && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen.size === whites.length ? white : null;
}

/**
 * Preenche com dígitos as casas brancas que estão com 0 em `start`, sem repetir dígito em
 * nenhuma sequência e mantendo as casas já preenchidas.
 */
function fillDigits(
  white: boolean[],
  size: number,
  noise: number,
  random: Random,
  start?: number[],
): number[] | null {
  const digits = start ? [...start] : new Array<number>(white.length).fill(0);
  const order: number[] = [];
  white.forEach((isWhite, index) => {
    if (isWhite && !digits[index]) {
      order.push(index);
    }
  });

  // Cada sequência ganha uma tendência (dígitos baixos, altos ou neutros). Somas feitas só de
  // dígitos baixos ou só de altos têm poucas combinações, o que deixa a solução única com muito
  // mais frequência; o ruído mantém a variedade.
  const bias = new Map<string, number>();
  const runBias = (key: string) => {
    let value = bias.get(key);
    if (value === undefined) {
      const roll = random();
      value = roll < 0.4 ? -1 : roll < 0.8 ? 1 : 0;
      bias.set(key, value);
    }
    return value;
  };
  const runStart = (index: number, step: number) => {
    let i = index;
    while (white[i - step] && (step !== 1 || i % size !== 1)) i -= step;
    return i;
  };
  const digitOrder = (index: number) => {
    const across = runBias(`a${runStart(index, 1)}`);
    const down = runBias(`d${runStart(index, size)}`);
    return [1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map((digit) => ({ digit, score: (across + down) * (digit - 5) + (random() - 0.5) * noise }))
      .sort((a, b) => a.score - b.score)
      .map((entry) => entry.digit);
  };

  const usedAcross = (index: number) => {
    let mask = 0;
    for (let i = index - 1; white[i] && i % size !== 0; i -= 1) mask |= 1 << digits[i];
    for (let i = index + 1; i % size !== 0 && white[i]; i += 1) mask |= 1 << digits[i];
    return mask;
  };
  const usedDown = (index: number) => {
    let mask = 0;
    for (let i = index - size; i >= 0 && white[i]; i -= size) mask |= 1 << digits[i];
    for (let i = index + size; i < white.length && white[i]; i += size) mask |= 1 << digits[i];
    return mask;
  };

  let steps = 0;
  const place = (position: number): boolean => {
    if (position === order.length) {
      return true;
    }
    steps += 1;
    if (steps > 20000) {
      return false;
    }
    const index = order[position];
    const used = usedAcross(index) | usedDown(index);
    for (const digit of digitOrder(index)) {
      if (used & (1 << digit)) {
        continue;
      }
      digits[index] = digit;
      if (place(position + 1)) {
        return true;
      }
    }
    digits[index] = 0;
    return false;
  };

  return place(0) ? digits : null;
}

function toPuzzle(white: boolean[], digits: number[], size: number): KakuroPuzzle {
  const cells: KakuroCell[] = white.map((isWhite, index) => {
    if (isWhite) {
      return { kind: "entry", solution: digits[index] };
    }
    let across: number | null = null;
    let down: number | null = null;
    if ((index + 1) % size !== 0 && white[index + 1]) {
      across = 0;
      for (let i = index + 1; i % size !== 0 && white[i]; i += 1) across += digits[i];
    }
    if (index + size < white.length && white[index + size]) {
      down = 0;
      for (let i = index + size; i < white.length && white[i]; i += size) down += digits[i];
    }
    return { kind: "block", across, down };
  });
  return buildPuzzle(size, size, cells);
}

/**
 * Gera um Kakuro com solução única: sorteia o desenho, preenche os dígitos, calcula as somas e
 * só aceita o resultado se o resolvedor encontrar exatamente uma solução.
 */
export function generatePuzzle(difficulty: KakuroDifficulty, random: Random = Math.random): KakuroPuzzle {
  const spec = difficultySpecs[difficulty];
  const size = spec.size + 1;
  for (;;) {
    const white = generateLayout(spec, random);
    if (!white) {
      continue;
    }
    let digits = fillDigits(white, size, spec.noise, random);
    // Enquanto houver mais de uma solução, sorteia de novo só as casas em que as duas soluções
    // encontradas discordam (e algumas vizinhas): as somas daquela região mudam e a ambiguidade
    // costuma sumir em poucas rodadas.
    for (let attempt = 0; digits && attempt < 60; attempt += 1) {
      const puzzle = toPuzzle(white, digits, size);
      const solutions = findSolutions(puzzle, 2, 20000);
      if (solutions && solutions.length === 1) {
        return puzzle;
      }
      const next = [...digits];
      if (solutions && solutions.length === 2) {
        const [first, second] = solutions;
        first.forEach((digit, index) => {
          if (digit !== second[index]) {
            next[index] = 0;
            for (const neighbor of [index - 1, index + 1, index - size, index + size]) {
              if (white[neighbor] && random() < 0.5) {
                next[neighbor] = 0;
              }
            }
          }
        });
      } else {
        next.fill(0);
      }
      digits = fillDigits(white, size, spec.noise, random, next) ?? fillDigits(white, size, spec.noise, random);
    }
  }
}
