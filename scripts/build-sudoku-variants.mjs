// Gera os puzzles do Sudoku Diagonal e do Killer Sudoku em
// components/sudoku-variants/data/<variante>-<dificuldade>.json.
// Os arquivos são estáticos e carregados sob demanda pelo navegador (um por dificuldade).
// Uso: node scripts/build-sudoku-variants.mjs [quantidade por dificuldade]
//
// Formato de cada entrada:
//   diagonal: [pistas, solução]               (81 caracteres cada, "." para casa vazia)
//   killer:   [pistas, solução, gaiolas]      gaiolas = "soma:i,j,k;soma:i,j;..." (índices 0–80)
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const COUNT = Number(process.argv[2] ?? 120);
const outDir = path.join(process.cwd(), "components/sudoku-variants/data");
mkdirSync(outDir, { recursive: true });

// ---------- aleatório determinístico ----------
let seed = 20261216;
function random() {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ---------- unidades ----------
const rowOf = (c) => Math.floor(c / 9);
const colOf = (c) => c % 9;
const boxOf = (c) => Math.floor(rowOf(c) / 3) * 3 + Math.floor(colOf(c) / 3);

function buildUnits(diagonals) {
  const units = [];
  for (let i = 0; i < 9; i += 1) {
    units.push(Array.from({ length: 9 }, (_, j) => i * 9 + j));
    units.push(Array.from({ length: 9 }, (_, j) => j * 9 + i));
    units.push(Array.from({ length: 9 }, (_, j) => (Math.floor(i / 3) * 3 + Math.floor(j / 3)) * 9 + (i % 3) * 3 + (j % 3)));
  }
  if (diagonals) {
    units.push(Array.from({ length: 9 }, (_, j) => j * 9 + j));
    units.push(Array.from({ length: 9 }, (_, j) => j * 9 + (8 - j)));
  }
  const cellUnits = Array.from({ length: 81 }, () => []);
  units.forEach((unit, index) => unit.forEach((cell) => cellUnits[cell].push(index)));
  const peers = Array.from({ length: 81 }, (_, cell) => {
    const set = new Set();
    for (const unit of cellUnits[cell]) for (const other of units[unit]) if (other !== cell) set.add(other);
    return [...set];
  });
  return { units, cellUnits, peers };
}

const bit = (d) => 1 << d; // dígitos 1..9 nos bits 1..9
const ALL = 0b1111111110;
function popcount(mask) {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count += 1;
  }
  return count;
}
function digitsOf(mask) {
  const list = [];
  for (let d = 1; d <= 9; d += 1) if (mask & bit(d)) list.push(d);
  return list;
}

// ---------- tabela de somas das gaiolas ----------
// allowed[mask][k][s] = dígitos d em mask tais que dá para completar soma s com k casas distintas usando mask.
const allowed = new Uint16Array(1024 * 10 * 46);
const idx = (mask, k, s) => (mask * 10 + k) * 46 + s;
for (let k = 1; k <= 9; k += 1) {
  for (let mask = 0; mask < 1024; mask += 2) {
    for (let s = 1; s <= 45; s += 1) {
      let result = 0;
      for (let d = 1; d <= 9 && d <= s; d += 1) {
        if (!(mask & bit(d))) continue;
        const rest = mask & ~bit(d);
        const ok = k === 1 ? s === d : s - d > 0 && allowed[idx(rest, k - 1, s - d)] !== 0;
        if (ok) result |= bit(d);
      }
      allowed[idx(mask, k, s)] = result;
    }
  }
}

// ---------- solucionador por busca (contagem de soluções) ----------
function countSolutions(givens, rules, limit = 2) {
  const { units, cellUnits } = rules.geometry;
  const cages = rules.cages ?? [];
  const cageOf = new Int16Array(81).fill(-1);
  cages.forEach((cage, index) => cage.cells.forEach((cell) => (cageOf[cell] = index)));
  const grid = new Int8Array(81);
  const unitUsed = new Int32Array(units.length);
  const cageUsed = new Int32Array(cages.length);
  const cageSum = cages.map((cage) => cage.sum);
  const cageLeft = cages.map((cage) => cage.cells.length);
  let nodes = 0;

  function place(cell, d) {
    grid[cell] = d;
    for (const u of cellUnits[cell]) unitUsed[u] |= bit(d);
    const cage = cageOf[cell];
    if (cage >= 0) {
      cageUsed[cage] |= bit(d);
      cageSum[cage] -= d;
      cageLeft[cage] -= 1;
    }
  }
  function unplace(cell, d) {
    grid[cell] = 0;
    for (const u of cellUnits[cell]) unitUsed[u] &= ~bit(d);
    const cage = cageOf[cell];
    if (cage >= 0) {
      cageUsed[cage] &= ~bit(d);
      cageSum[cage] += d;
      cageLeft[cage] += 1;
    }
  }
  function candidates(cell) {
    let used = 0;
    for (const u of cellUnits[cell]) used |= unitUsed[u];
    let mask = ALL & ~used;
    const cage = cageOf[cell];
    if (cage >= 0) {
      if (cageSum[cage] <= 0) return 0;
      mask &= allowed[idx(ALL & ~cageUsed[cage], cageLeft[cage], Math.min(45, cageSum[cage]))];
    }
    return mask;
  }

  for (let cell = 0; cell < 81; cell += 1) {
    const d = givens[cell];
    if (!d) continue;
    if (!(candidates(cell) & bit(d))) return { count: 0, nodes };
    place(cell, d);
  }

  let count = 0;
  let solution = null;
  function search() {
    nodes += 1;
    let best = -1;
    let bestMask = 0;
    let bestCount = 10;
    for (let cell = 0; cell < 81; cell += 1) {
      if (grid[cell]) continue;
      const mask = candidates(cell);
      const n = popcount(mask);
      if (n === 0) return;
      if (n < bestCount) {
        best = cell;
        bestMask = mask;
        bestCount = n;
        if (n === 1) break;
      }
    }
    if (best < 0) {
      count += 1;
      if (!solution) solution = Array.from(grid);
      return;
    }
    for (const d of rules.randomOrder ? shuffle(digitsOf(bestMask)) : digitsOf(bestMask)) {
      place(best, d);
      search();
      unplace(best, d);
      if (count >= limit) return;
    }
  }
  search();
  return { count, nodes, solution };
}

function randomSolution(geometry) {
  const { solution } = countSolutions(new Array(81).fill(0), { geometry, randomOrder: true }, 1);
  return solution;
}

// ---------- solucionador lógico (para graduar a dificuldade) ----------
// nível 1: singles; nível 2: + pares/trincas nus e candidatos travados.
// Para o Killer: combinações das gaiolas, dígitos obrigatórios da gaiola e a regra dos 45.
function cageAssignments(cells, sum, cand) {
  // Todas as atribuições válidas (dígitos distintos, soma certa) respeitando os candidatos.
  const results = [];
  const used = new Array(10).fill(false);
  const current = [];
  function go(i, remaining) {
    if (i === cells.length) {
      if (remaining === 0) results.push([...current]);
      return;
    }
    for (const d of digitsOf(cand[cells[i]])) {
      if (used[d] || d > remaining) continue;
      used[d] = true;
      current.push(d);
      go(i + 1, remaining - d);
      current.pop();
      used[d] = false;
    }
  }
  go(0, sum);
  return results;
}

function logicSolve(givens, rules, level) {
  const { units, peers } = rules.geometry;
  const cages = rules.cages ?? [];
  const cand = new Int32Array(81).fill(ALL);
  const value = new Int8Array(81);
  const cagePeers = Array.from({ length: 81 }, () => []);
  for (const cage of cages) for (const c of cage.cells) cagePeers[c] = cage.cells.filter((x) => x !== c);

  function assign(cell, d) {
    value[cell] = d;
    cand[cell] = bit(d);
    for (const p of peers[cell]) cand[p] &= ~bit(d);
    for (const p of cagePeers[cell]) cand[p] &= ~bit(d);
  }
  for (let c = 0; c < 81; c += 1) if (givens[c]) assign(c, givens[c]);

  // Somas conhecidas de regiões: para a regra dos 45 (linhas, colunas e blocos + gaiolas).
  const houseLists = units.slice(0, 27);

  function step() {
    let changed = false;
    // naked singles
    for (let c = 0; c < 81; c += 1) {
      if (value[c]) continue;
      if (cand[c] === 0) return "contradiction";
      if (popcount(cand[c]) === 1) {
        assign(c, Math.log2(cand[c]));
        changed = true;
      }
    }
    if (changed) return true;
    // hidden singles
    for (const unit of units) {
      for (let d = 1; d <= 9; d += 1) {
        const spots = unit.filter((c) => cand[c] & bit(d));
        if (spots.length === 1 && !value[spots[0]]) {
          assign(spots[0], d);
          return true;
        }
      }
    }
    // gaiolas: combinações possíveis
    for (const cage of cages) {
      const options = cageAssignments(cage.cells, cage.sum, cand);
      if (options.length === 0) return "contradiction";
      const possible = cage.cells.map(() => 0);
      let required = ALL;
      for (const option of options) {
        let set = 0;
        option.forEach((d, i) => {
          possible[i] |= bit(d);
          set |= bit(d);
        });
        required &= set;
      }
      cage.cells.forEach((c, i) => {
        if (cand[c] & ~possible[i]) {
          cand[c] &= possible[i];
          changed = true;
        }
      });
      // dígito obrigatório da gaiola: sai do resto da unidade que contém a gaiola inteira
      if (required) {
        for (const unit of units) {
          if (!cage.cells.every((c) => unit.includes(c))) continue;
          for (const c of unit) {
            if (cage.cells.includes(c)) continue;
            if (cand[c] & required) {
              cand[c] &= ~required;
              changed = true;
            }
          }
        }
      }
    }
    if (changed) return true;
    if (level < 2) return false;
    // regra dos 45: uma casa sobrando dentro (ou fora) de um conjunto de linhas/colunas/blocos
    if (cages.length) {
      const groups = [];
      for (const house of houseLists) groups.push(house);
      for (let i = 0; i < 9; i += 1) {
        for (let n = 2; n <= 3 && i + n <= 9; n += 1) {
          groups.push(Array.from({ length: 9 * n }, (_, k) => (i + Math.floor(k / 9)) * 9 + (k % 9)));
          groups.push(Array.from({ length: 9 * n }, (_, k) => (k % 9) * 9 + i + Math.floor(k / 9)));
        }
      }
      for (const group of groups) {
        const inGroup = new Set(group);
        let total = 45 * (group.length / 9);
        let outsideCells = [];
        let insideLeft = new Set(group);
        let outsideSum = 0;
        for (const cage of cages) {
          const inside = cage.cells.filter((c) => inGroup.has(c));
          if (inside.length === 0) continue;
          if (inside.length === cage.cells.length) {
            total -= cage.sum;
            inside.forEach((c) => insideLeft.delete(c));
          }
        }
        const innies = [...insideLeft];
        if (innies.length === 1 && !value[innies[0]]) {
          const d = total;
          if (d >= 1 && d <= 9 && cand[innies[0]] & bit(d)) {
            assign(innies[0], d);
            return true;
          }
        }
        // outies: gaiolas que saem do grupo, com uma única casa de fora
        let sum = 0;
        outsideCells = [];
        for (const cage of cages) {
          const inside = cage.cells.filter((c) => inGroup.has(c));
          if (inside.length === 0) continue;
          sum += cage.sum;
          outsideCells.push(...cage.cells.filter((c) => !inGroup.has(c)));
        }
        outsideSum = sum - 45 * (group.length / 9);
        if (outsideCells.length === 1 && !value[outsideCells[0]]) {
          const d = outsideSum;
          if (d >= 1 && d <= 9 && cand[outsideCells[0]] & bit(d)) {
            assign(outsideCells[0], d);
            return true;
          }
        }
      }
    }
    // candidatos travados (bloco ↔ linha/coluna/diagonal)
    for (const a of units) {
      for (const b of units) {
        if (a === b) continue;
        const shared = a.filter((c) => b.includes(c));
        if (shared.length < 2) continue;
        for (let d = 1; d <= 9; d += 1) {
          const inA = a.filter((c) => !value[c] && cand[c] & bit(d));
          if (inA.length === 0 || !inA.every((c) => shared.includes(c))) continue;
          for (const c of b) {
            if (!shared.includes(c) && !value[c] && cand[c] & bit(d)) {
              cand[c] &= ~bit(d);
              changed = true;
            }
          }
        }
      }
    }
    if (changed) return true;
    // pares e trincas nus
    for (const unit of units) {
      const open = unit.filter((c) => !value[c]);
      for (const size of [2, 3]) {
        const pick = (start, chosen, mask) => {
          if (chosen.length === size) {
            if (popcount(mask) !== size) return;
            for (const c of open) {
              if (chosen.includes(c)) continue;
              if (cand[c] & mask) {
                cand[c] &= ~mask;
                changed = true;
              }
            }
            return;
          }
          for (let i = start; i < open.length; i += 1) {
            const m = mask | cand[open[i]];
            if (popcount(m) > size) continue;
            pick(i + 1, [...chosen, open[i]], m);
          }
        };
        pick(0, [], 0);
      }
    }
    return changed;
  }

  for (let guard = 0; guard < 2000; guard += 1) {
    const result = step();
    if (result === "contradiction") return false;
    if (!result) break;
  }
  if (!value.every((v) => v !== 0)) return false;
  if (rules.expected && value.some((v, i) => v !== rules.expected[i])) throw new Error("solucionador lógico inconsistente");
  return true;
}

// ---------- Sudoku Diagonal ----------
const diagonalGeometry = buildUnits(true);
const standardGeometry = buildUnits(false);

function digPuzzle(solution, geometry, minClues) {
  const givens = [...solution];
  let clues = 81;
  for (const cell of shuffle(Array.from({ length: 81 }, (_, i) => i))) {
    if (clues <= minClues) break;
    const keep = givens[cell];
    givens[cell] = 0;
    if (countSolutions(givens, { geometry }).count !== 1) {
      givens[cell] = keep;
    } else {
      clues -= 1;
    }
  }
  return { givens, clues };
}

function gradeDiagonal(givens, solution) {
  const rules = { geometry: diagonalGeometry, expected: solution };
  if (logicSolve(givens, rules, 1)) return 1;
  if (logicSolve(givens, rules, 2)) return 2;
  return 3;
}

// Fácil e médio: resolvíveis só com singles; difícil: precisa de pares ou candidatos travados;
// especialista: puzzle mínimo (nenhuma pista pode sair sem perder a solução única).
const diagonalSettings = {
  easy: { clues: [36, 38], grades: [1] },
  medium: { clues: [28, 30], grades: [1] },
  hard: { clues: [23, 25], grades: [2] },
  expert: { clues: [0, 0], grades: [2, 3] },
};

function buildDiagonal() {
  for (const [difficulty, { clues: [min, max], grades }] of Object.entries(diagonalSettings)) {
    const list = [];
    let tries = 0;
    let totalClues = 0;
    while (list.length < COUNT && tries < COUNT * 100) {
      tries += 1;
      const solution = randomSolution(diagonalGeometry);
      const target = min + Math.floor(random() * (max - min + 1));
      const { givens, clues } = digPuzzle(solution, diagonalGeometry, target);
      if (!grades.includes(gradeDiagonal(givens, solution))) continue;
      totalClues += clues;
      list.push([givens.map((d) => d || ".").join(""), solution.join("")]);
    }
    writeFileSync(path.join(outDir, `diagonal-${difficulty}.json`), JSON.stringify(list));
    console.log(`diagonal ${difficulty}: ${list.length} (${tries} tentativas, média de ${(totalClues / Math.max(1, list.length)).toFixed(1)} pistas)`);
  }
}

// ---------- Killer Sudoku ----------
const neighbors = (c) => {
  const list = [];
  const r = rowOf(c);
  const k = colOf(c);
  if (r > 0) list.push(c - 9);
  if (r < 8) list.push(c + 9);
  if (k > 0) list.push(c - 1);
  if (k < 8) list.push(c + 1);
  return list;
};

function randomCages(solution, sizeWeights) {
  const cageOf = new Int16Array(81).fill(-1);
  const cages = [];
  for (const start of shuffle(Array.from({ length: 81 }, (_, i) => i))) {
    if (cageOf[start] >= 0) continue;
    const roll = random() * sizeWeights.reduce((a, b) => a + b, 0);
    let target = 1;
    for (let acc = 0, i = 0; i < sizeWeights.length; i += 1) {
      acc += sizeWeights[i];
      if (roll < acc) {
        target = i + 1;
        break;
      }
    }
    const cells = [start];
    const digits = new Set([solution[start]]);
    cageOf[start] = cages.length;
    while (cells.length < target) {
      const frontier = shuffle(cells.flatMap(neighbors)).filter((c) => cageOf[c] < 0 && !digits.has(solution[c]));
      if (!frontier.length) break;
      const next = frontier[0];
      cells.push(next);
      digits.add(solution[next]);
      cageOf[next] = cages.length;
    }
    cages.push({ cells: cells.sort((a, b) => a - b), sum: cells.reduce((sum, c) => sum + solution[c], 0) });
  }
  // casas soltas viram parte de uma gaiola vizinha quando possível (evita muitas gaiolas de 1)
  for (const cage of cages) {
    if (cage.cells.length !== 1 || random() < 0.35) continue;
    const c = cage.cells[0];
    for (const n of shuffle(neighbors(c))) {
      const other = cages[cageOf[n]];
      if (other === cage || other.cells.length >= sizeWeights.length) continue;
      if (other.cells.some((x) => solution[x] === solution[c])) continue;
      other.cells.push(c);
      other.cells.sort((a, b) => a - b);
      other.sum += solution[c];
      cageOf[c] = cageOf[n];
      cage.cells = [];
      break;
    }
  }
  return cages.filter((cage) => cage.cells.length > 0);
}

// Todo Killer gerado aqui é resolvido pelo solucionador lógico, então tem solução única e
// dispensa chute. Fácil: gaiolas pequenas e algumas pistas; médio: sem pistas, só combinações
// e singles; difícil e especialista: exigem a regra dos 45 ou candidatos travados, com gaiolas
// maiores no especialista.
function killerSettings(difficulty) {
  switch (difficulty) {
    case "easy":
      return { weights: [0.6, 5, 4], level: 1, givens: [4, 10] };
    case "medium":
      return { weights: [0.3, 4, 5, 2], level: 1, givens: [0, 0] };
    case "hard":
      return { weights: [0.2, 3, 5, 3], level: 2, givens: [0, 0] };
    default:
      return { weights: [0.1, 2, 4, 3.5, 1.5], level: 2, givens: [0, 0] };
  }
}

function buildKiller() {
  for (const difficulty of ["easy", "medium", "hard", "expert"]) {
    const { weights, level, givens: [minGivens, maxGivens] } = killerSettings(difficulty);
    const list = [];
    let tries = 0;
    while (list.length < COUNT && tries < COUNT * 400) {
      tries += 1;
      const solution = randomSolution(standardGeometry);
      const cages = randomCages(solution, weights);
      const rules = { geometry: standardGeometry, cages, expected: solution };
      const givens = new Array(81).fill(0);
      const order = shuffle(Array.from({ length: 81 }, (_, i) => i));
      for (const cell of order.slice(0, minGivens)) givens[cell] = solution[cell];
      let added = minGivens;
      let solved = logicSolve(givens, rules, level);
      while (!solved && added < maxGivens) {
        givens[order[added]] = solution[order[added]];
        added += 1;
        solved = logicSolve(givens, rules, level);
      }
      if (!solved) continue;
      // Difícil e especialista precisam mesmo das técnicas de nível 2.
      if (level === 2 && logicSolve(givens, rules, 1)) continue;
      list.push([
        givens.map((d) => d || ".").join(""),
        solution.join(""),
        cages.map((cage) => `${cage.sum}:${cage.cells.join(",")}`).join(";"),
      ]);
    }
    writeFileSync(path.join(outDir, `killer-${difficulty}.json`), JSON.stringify(list));
    console.log(`killer ${difficulty}: ${list.length} (${tries} tentativas)`);
  }
}

const which = process.argv[3] ?? "all";
if (which === "all" || which === "diagonal") buildDiagonal();
if (which === "all" || which === "killer") buildKiller();
