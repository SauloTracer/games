import { ALL_FACES } from "@/components/mahjong/game/faces";
import type { MahjongTile, TileSlot } from "@/components/mahjong/game/types";

export type Random = () => number;

/** Duas peças se sobrepõem quando as caixas 2x2 (em meias peças) se cruzam. */
function overlaps(a: TileSlot, b: TileSlot) {
  return Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
}

/**
 * Uma peça está livre quando nada está em cima dela e pelo menos um dos lados (esquerdo ou
 * direito) está desimpedido na mesma camada.
 */
export function isFree<T extends TileSlot>(tile: T, tiles: readonly T[]) {
  let leftBlocked = false;
  let rightBlocked = false;
  for (const other of tiles) {
    if (other === tile) {
      continue;
    }
    if (other.z > tile.z && overlaps(tile, other)) {
      return false;
    }
    if (other.z === tile.z && Math.abs(other.y - tile.y) < 2) {
      if (other.x === tile.x - 2) {
        leftBlocked = true;
      } else if (other.x === tile.x + 2) {
        rightBlocked = true;
      }
    }
  }
  return !(leftBlocked && rightBlocked);
}

function shuffleInPlace<T>(items: T[], random: Random) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [items[index], items[swap]] = [items[swap], items[index]];
  }
  return items;
}

/**
 * Sorteia uma ordem de retirada: a cada passo escolhe duas peças livres da montagem e as tira.
 * Se as peças receberem rostos iguais em cada par dessa ordem, a partida tem solução garantida,
 * porque basta repetir as retiradas na mesma ordem. Prefere peças de camadas altas, o que
 * deixa a montagem aberta e quase nunca chega a um beco com uma peça livre só.
 */
function pickRemovalOrder<T extends TileSlot>(slots: readonly T[], random: Random): Array<[T, T]> | null {
  const remaining = [...slots];
  const pairs: Array<[T, T]> = [];

  const pickWeighted = (candidates: T[]) => {
    const weights = candidates.map((slot) => 1 + slot.z * 2);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let roll = random() * total;
    for (let index = 0; index < candidates.length; index += 1) {
      roll -= weights[index];
      if (roll <= 0) {
        return index;
      }
    }
    return candidates.length - 1;
  };

  while (remaining.length > 0) {
    const free = remaining.filter((slot) => isFree(slot, remaining));
    if (free.length < 2) {
      return null;
    }
    const first = free.splice(pickWeighted(free), 1)[0];
    const second = free[pickWeighted(free)];
    pairs.push([first, second]);
    remaining.splice(remaining.indexOf(first), 1);
    remaining.splice(remaining.indexOf(second), 1);
  }

  return pairs;
}

const MAX_ATTEMPTS = 500;

/**
 * Distribui os rostos (um por par, em `pairFaces`) pelas posições de forma que exista ao menos
 * uma sequência de jogadas que limpa a mesa. Devolve null só se nenhuma tentativa der certo.
 */
export function dealSolvable<T extends TileSlot>(slots: readonly T[], pairFaces: number[], random: Random) {
  if (slots.length !== pairFaces.length * 2) {
    throw new Error("Cada par de posições precisa de um rosto.");
  }
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const order = pickRemovalOrder(slots, random);
    if (!order) {
      continue;
    }
    const faces = shuffleInPlace([...pairFaces], random);
    const assigned = new Map<T, number>();
    order.forEach(([first, second], index) => {
      assigned.set(first, faces[index]);
      assigned.set(second, faces[index]);
    });
    return slots.map((slot) => ({ slot, face: assigned.get(slot) as number }));
  }
  return null;
}

/**
 * Rostos de uma partida nova: cada desenho sorteado aparece em dois pares (quatro peças), como
 * no jogo tradicional. Montagens grandes repetem alguns desenhos para completar.
 */
export function pairFacesFor(slotCount: number, random: Random) {
  const pairCount = slotCount / 2;
  const kinds = Math.max(1, Math.min(ALL_FACES.length, Math.floor(pairCount / 2)));
  const chosen = shuffleInPlace(
    ALL_FACES.map((_, index) => index),
    random,
  ).slice(0, kinds);
  return Array.from({ length: pairCount }, (_, index) => chosen[index % kinds]);
}

export function createDeal(slots: readonly TileSlot[], random: Random = Math.random): MahjongTile[] {
  const dealt = dealSolvable(slots, pairFacesFor(slots.length, random), random);
  if (!dealt) {
    throw new Error("Não foi possível montar uma partida com solução.");
  }
  return dealt.map(({ slot, face }, id) => ({ id, x: slot.x, y: slot.y, z: slot.z, face }));
}

/**
 * Embaralha as peças que sobraram mantendo os mesmos rostos e as mesmas posições, de novo com
 * solução garantida a partir do estado atual. Devolve null quando nenhuma troca de rostos resolve
 * (peças empilhadas que não dá para separar).
 */
export function reshuffle(tiles: readonly MahjongTile[], random: Random = Math.random): MahjongTile[] | null {
  const counts = new Map<number, number>();
  for (const tile of tiles) {
    counts.set(tile.face, (counts.get(tile.face) ?? 0) + 1);
  }
  const pairFaces: number[] = [];
  for (const [face, count] of counts) {
    for (let index = 0; index < Math.floor(count / 2); index += 1) {
      pairFaces.push(face);
    }
  }
  const dealt = dealSolvable(tiles, pairFaces, random);
  if (!dealt) {
    return null;
  }
  return dealt.map(({ slot, face }) => ({ ...slot, face }));
}

export function freeTileIds(tiles: readonly MahjongTile[]) {
  return new Set(tiles.filter((tile) => isFree(tile, tiles)).map((tile) => tile.id));
}

/** Todos os pares que podem ser tirados agora. */
export function availablePairs(tiles: readonly MahjongTile[]): Array<[MahjongTile, MahjongTile]> {
  const free = tiles.filter((tile) => isFree(tile, tiles));
  const pairs: Array<[MahjongTile, MahjongTile]> = [];
  for (let first = 0; first < free.length; first += 1) {
    for (let second = first + 1; second < free.length; second += 1) {
      if (free[first].face === free[second].face) {
        pairs.push([free[first], free[second]]);
      }
    }
  }
  return pairs;
}

/**
 * Procura uma sequência que limpe a mesa a partir do estado atual (busca em profundidade com
 * limite de passos) e devolve o primeiro par dela. Antes de buscar, tira de graça os desenhos
 * cujas cópias restantes estão todas livres, porque esse lance nunca atrapalha.
 * Devolve `undefined` quando o limite acaba sem resposta e `null` quando não há solução.
 */
function solveFirstPair(tiles: readonly MahjongTile[], budget: number) {
  const dead = new Set<string>();
  let steps = 0;

  const search = (current: readonly MahjongTile[]): [MahjongTile, MahjongTile] | null | undefined => {
    if (current.length === 0) {
      return null;
    }
    steps += 1;
    if (steps > budget) {
      return undefined;
    }
    const key = current.map((tile) => tile.id).join(",");
    if (dead.has(key)) {
      return null;
    }
    const pairs = availablePairs(current);
    // Lance seguro: todas as cópias restantes de um desenho estão livres e formam pares.
    for (const pair of pairs) {
      const copies = current.filter((tile) => tile.face === pair[0].face);
      const free = pairs.filter(([first]) => first.face === pair[0].face);
      if (copies.length === 2 || (copies.length === 4 && free.length === 6)) {
        const rest = current.filter((tile) => tile !== pair[0] && tile !== pair[1]);
        const deeper = rest.length === 0 ? null : search(rest);
        if (deeper === undefined) {
          return undefined;
        }
        if (rest.length === 0 || deeper) {
          return pair;
        }
        dead.add(key);
        return null;
      }
    }
    const ordered = [...pairs].sort((a, b) => b[0].z + b[1].z - (a[0].z + a[1].z));
    for (const pair of ordered) {
      const rest = current.filter((tile) => tile !== pair[0] && tile !== pair[1]);
      if (rest.length === 0) {
        return pair;
      }
      const deeper = search(rest);
      if (deeper === undefined) {
        return undefined;
      }
      if (deeper) {
        return pair;
      }
    }
    dead.add(key);
    return null;
  };

  return search(tiles);
}

/**
 * Par sugerido pela dica: o primeiro lance de uma solução a partir do estado atual. Se a busca
 * não terminar a tempo (mesas grandes e embaralhadas), cai na regra prática do jogo de mesa:
 * o par que deixa mais peças livres depois de sair. Com `solvable` em false, nenhum par leva ao
 * fim (convém desfazer ou embaralhar).
 */
export function suggestPair(tiles: readonly MahjongTile[], budget = 4000) {
  const solved = solveFirstPair(tiles, budget);
  if (solved) {
    return { pair: solved, solvable: true };
  }
  let best: [MahjongTile, MahjongTile] | null = null;
  let bestScore = -Infinity;
  for (const pair of availablePairs(tiles)) {
    const rest = tiles.filter((tile) => tile !== pair[0] && tile !== pair[1]);
    const score = freeTileIds(rest).size * 10 + pair[0].z + pair[1].z;
    if (score > bestScore) {
      bestScore = score;
      best = pair;
    }
  }
  return { pair: best, solvable: solved === undefined };
}

/** Ordem de desenho: camadas de baixo primeiro e, dentro da camada, de cima para baixo e da esquerda para a direita. */
export function drawOrder(tiles: readonly MahjongTile[]) {
  return [...tiles].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
}

/** Gerador determinístico (mulberry32), usado nos testes e para repetir uma partida. */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
