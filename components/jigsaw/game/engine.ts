import { getArtwork } from "@/components/jigsaw/game/artworks";
import type { Artwork, JigsawState } from "@/components/jigsaw/game/types";

/** Grupo das peças já no lugar certo do quadro. */
export const LOCKED = 0;
/** Caixa das peças ainda sem caixa. */
export const TRAY = "";
export const PIECE_TARGETS = [24, 48, 96, 150, 240] as const;
export const MAX_BOXES = 12;
export const MAX_BOX_NAME = 24;
/** Distância, em fração do lado menor da peça, em que o encaixe acontece sozinho. */
const SNAP = 0.24;
/** Sobra da mesa em volta do quadro, em fração do lado maior da obra. */
export const TABLE_MARGIN = 0.3;

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Divide a obra em peças quase quadradas, com total perto do pedido. */
export function gridFor(art: Artwork, target: number) {
  const cols = Math.max(2, Math.round(Math.sqrt((target * art.width) / art.height)));
  return { cols, rows: Math.max(2, Math.round(target / cols)) };
}

export function createGame(artId: string, target: number, seed: number): JigsawState {
  const { cols, rows } = gridFor(getArtwork(artId), target);
  return {
    artId,
    cols,
    rows,
    seed,
    pieces: Array.from({ length: cols * rows }, () => ({ group: null, box: TRAY })),
    groups: { [LOCKED]: { dx: 0, dy: 0, z: 0 } },
    boxes: [],
  };
}

/** Ordem embaralhada em que as peças aparecem na bandeja. Depende só da semente. */
export function trayOrder(state: Pick<JigsawState, "seed" | "pieces">) {
  const random = mulberry32(state.seed);
  const order = state.pieces.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

type Grid = Pick<JigsawState, "cols" | "rows">;

export function isBorder({ cols, rows }: Grid, piece: number) {
  const col = piece % cols;
  const row = Math.floor(piece / cols);
  return col === 0 || row === 0 || col === cols - 1 || row === rows - 1;
}

function neighbors({ cols, rows }: Grid, piece: number) {
  const col = piece % cols;
  const row = Math.floor(piece / cols);
  const found: number[] = [];
  if (col > 0) found.push(piece - 1);
  if (col < cols - 1) found.push(piece + 1);
  if (row > 0) found.push(piece - cols);
  if (row < rows - 1) found.push(piece + cols);
  return found;
}

export function cellSize(state: Pick<JigsawState, "artId" | "cols" | "rows">) {
  const art = getArtwork(state.artId);
  return { width: art.width / state.cols, height: art.height / state.rows };
}

export function piecesInGroup(state: JigsawState, group: number) {
  return state.pieces.flatMap((piece, index) => (piece.group === group ? [index] : []));
}

/** Peças de cada grupo da mesa, numa passada só. */
export function groupMembers(state: JigsawState) {
  const members = new Map<number, number[]>();
  state.pieces.forEach(({ group }, index) => {
    if (group === null) return;
    const list = members.get(group);
    if (list) list.push(index);
    else members.set(group, [index]);
  });
  return members;
}

export function lockedCount(state: JigsawState) {
  return state.pieces.filter((piece) => piece.group === LOCKED).length;
}

export function isComplete(state: JigsawState) {
  return state.pieces.every((piece) => piece.group === LOCKED);
}

function topZ(state: JigsawState) {
  return Math.max(...Object.values(state.groups).map((group) => group.z));
}

/** Não deixa o grupo sair da mesa: todas as peças ficam com o centro dentro dela. */
function clampToTable(state: JigsawState, members: number[], dx: number, dy: number) {
  const art = getArtwork(state.artId);
  const cell = cellSize(state);
  const margin = TABLE_MARGIN * Math.max(art.width, art.height);
  const xs = members.map((piece) => ((piece % state.cols) + 0.5) * cell.width);
  const ys = members.map((piece) => (Math.floor(piece / state.cols) + 0.5) * cell.height);
  const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);
  return {
    dx: clamp(dx, -margin - Math.min(...xs), art.width + margin - Math.max(...xs)),
    dy: clamp(dy, -margin - Math.min(...ys), art.height + margin - Math.max(...ys)),
  };
}

export type DropResult = { state: JigsawState; snapped: boolean };

/** Solta um grupo na mesa e junta tudo o que encaixar com ele, em cadeia. */
export function dropGroup(state: JigsawState, groupId: number, dx: number, dy: number): DropResult {
  if (groupId === LOCKED || !state.groups[groupId]) return { state, snapped: false };
  const cell = cellSize(state);
  const tolerance = SNAP * Math.min(cell.width, cell.height);
  const pieces = state.pieces.slice();
  const groups = { ...state.groups };
  let members = piecesInGroup(state, groupId);
  let current = groupId;
  let position = clampToTable(state, members, dx, dy);
  let snapped = false;

  const near = (other: { dx: number; dy: number }) => Math.hypot(other.dx - position.dx, other.dy - position.dy) <= tolerance;
  /** O grupo que está na mão assume a posição do outro. */
  const joinInto = (target: number) => {
    for (const piece of members) pieces[piece] = { ...pieces[piece], group: target };
    delete groups[current];
    current = target;
    position = { dx: groups[target].dx, dy: groups[target].dy };
    members = pieces.flatMap((piece, index) => (piece.group === target ? [index] : []));
    snapped = true;
  };

  if (near(groups[LOCKED])) joinInto(LOCKED);
  for (let joined = true; joined; ) {
    joined = false;
    for (const piece of members) {
      const other = neighbors(state, piece)
        .map((index) => pieces[index].group)
        .find((group): group is number => group !== null && group !== current && near(groups[group]));
      if (other === undefined) continue;
      if (current === LOCKED) {
        // O quadro não anda: quem encosta nele é que vai para o lugar.
        pieces.forEach((entry, index) => {
          if (entry.group === other) pieces[index] = { ...entry, group: LOCKED };
        });
        delete groups[other];
        members = pieces.flatMap((entry, index) => (entry.group === LOCKED ? [index] : []));
      } else {
        joinInto(other);
      }
      joined = true;
      break;
    }
  }
  if (current !== LOCKED) groups[current] = { ...position, z: topZ(state) + 1 };
  return { state: { ...state, pieces, groups }, snapped };
}

/** Tira a peça da bandeja e a solta na mesa. */
export function placePiece(state: JigsawState, piece: number, dx: number, dy: number): DropResult {
  if (state.pieces[piece].group !== null) return { state, snapped: false };
  const id = Math.max(...Object.keys(state.groups).map(Number)) + 1;
  const pieces = state.pieces.slice();
  pieces[piece] = { ...pieces[piece], group: id };
  return dropGroup({ ...state, pieces, groups: { ...state.groups, [id]: { dx, dy, z: 0 } } }, id, dx, dy);
}

/** Espalha peças da bandeja em lugares livres, em volta do quadro e, se faltar espaço, dentro dele. */
export function spreadPieces(state: JigsawState, selected: number[]): JigsawState {
  const art = getArtwork(state.artId);
  const cell = cellSize(state);
  const margin = TABLE_MARGIN * Math.max(art.width, art.height);
  const stepX = cell.width * 1.35;
  const stepY = cell.height * 1.35;
  const taken = state.pieces.flatMap((entry, index) => {
    if (entry.group === null) return [];
    const group = state.groups[entry.group];
    return [{ x: ((index % state.cols) + 0.5) * cell.width + group.dx, y: (Math.floor(index / state.cols) + 0.5) * cell.height + group.dy }];
  });
  const spots: { x: number; y: number; outside: number }[] = [];
  for (let y = -margin + stepY / 2; y <= art.height + margin - stepY / 2; y += stepY) {
    for (let x = -margin + stepX / 2; x <= art.width + margin - stepX / 2; x += stepX) {
      const outside = Math.max(-x, x - art.width, -y, y - art.height) + Math.min(cell.width, cell.height) * 0.4;
      if (taken.every((spot) => Math.abs(spot.x - x) > cell.width || Math.abs(spot.y - y) > cell.height)) {
        spots.push({ x, y, outside });
      }
    }
  }
  // Primeiro os lugares fora do quadro mais perto dele.
  spots.sort((a, b) => Number(b.outside > 0) - Number(a.outside > 0) || Math.abs(a.outside) - Math.abs(b.outside));
  const pieces = state.pieces.slice();
  const groups = { ...state.groups };
  let id = Math.max(...Object.keys(groups).map(Number));
  let z = topZ(state);
  selected.forEach((piece, index) => {
    const spot = spots[index];
    if (!spot || pieces[piece].group !== null) return;
    id += 1;
    z += 1;
    pieces[piece] = { ...pieces[piece], group: id };
    groups[id] = {
      dx: spot.x - ((piece % state.cols) + 0.5) * cell.width,
      dy: spot.y - (Math.floor(piece / state.cols) + 0.5) * cell.height,
      z,
    };
  });
  return { ...state, pieces, groups };
}

/** Guarda peças em uma caixa. As que estão soltas na mesa saem dela; as já encaixadas ficam. */
export function moveToBox(state: JigsawState, selected: number[], box: string): JigsawState {
  const members = groupMembers(state);
  const pieces = state.pieces.slice();
  const groups = { ...state.groups };
  for (const piece of selected) {
    const { group } = pieces[piece];
    if (group !== null) {
      if (group === LOCKED || (members.get(group)?.length ?? 0) > 1) continue;
      delete groups[group];
    }
    pieces[piece] = { group: null, box };
  }
  return { ...state, pieces, groups };
}

/** Devolve às caixas de origem todas as peças soltas da mesa que não encaixaram em nada. */
export function collectLoose(state: JigsawState): JigsawState {
  const members = groupMembers(state);
  const groups = { ...state.groups };
  const pieces = state.pieces.map((piece) => {
    if (piece.group === null || piece.group === LOCKED || members.get(piece.group)!.length > 1) return piece;
    delete groups[piece.group];
    return { ...piece, group: null };
  });
  return { ...state, pieces, groups };
}

export function looseCount(state: JigsawState) {
  return [...groupMembers(state)].filter(([group, list]) => group !== LOCKED && list.length === 1).length;
}

export function cleanBoxName(name: string) {
  return name.replace(/\s+/g, " ").trim().slice(0, MAX_BOX_NAME);
}

export function addBox(state: JigsawState, name: string, selected: number[] = []): { state: JigsawState; id: string } | null {
  const clean = cleanBoxName(name);
  if (!clean || state.boxes.length >= MAX_BOXES) return null;
  const id = String(1 + Math.max(0, ...state.boxes.map((box) => Number(box.id))));
  return { id, state: moveToBox({ ...state, boxes: [...state.boxes, { id, name: clean }] }, selected, id) };
}

export function renameBox(state: JigsawState, id: string, name: string): JigsawState {
  const clean = cleanBoxName(name);
  if (!clean) return state;
  return { ...state, boxes: state.boxes.map((box) => (box.id === id ? { ...box, name: clean } : box)) };
}

/** Desfaz a caixa; as peças dela voltam para a bandeja. */
export function removeBox(state: JigsawState, id: string): JigsawState {
  return {
    ...state,
    boxes: state.boxes.filter((box) => box.id !== id),
    pieces: state.pieces.map((piece) => (piece.box === id ? { ...piece, box: TRAY } : piece)),
  };
}

/** Confere uma partida vinda do armazenamento do navegador. */
export function isValidState(state: JigsawState | undefined, artIds: string[]): state is JigsawState {
  if (!state || !artIds.includes(state.artId)) return false;
  const { cols, rows, pieces, groups, boxes } = state;
  if (!Number.isInteger(cols) || !Number.isInteger(rows) || !Array.isArray(pieces) || !Array.isArray(boxes)) return false;
  if (pieces.length !== cols * rows || !groups?.[LOCKED] || !Number.isFinite(state.seed)) return false;
  const ids = new Set([TRAY, ...boxes.map((box) => box.id)]);
  return pieces.every((piece) => ids.has(piece.box) && (piece.group === null || Number.isFinite(groups[piece.group]?.dx)));
}
