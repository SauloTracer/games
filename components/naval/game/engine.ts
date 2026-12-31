import type { NavalRules, Sea, Ship, ShipId, ShotMark, ShotResult } from "@/components/naval/game/types";

export const BOARD_SIZE = 10;
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;

export const FLEET: ReadonlyArray<{ id: ShipId; size: number }> = [
  { id: "carrier", size: 5 },
  { id: "battleship", size: 4 },
  { id: "cruiser", size: 3 },
  { id: "submarine", size: 3 },
  { id: "destroyer", size: 2 },
];

export const FLEET_CELLS = FLEET.reduce((total, ship) => total + ship.size, 0);

/** "A1" a "J10": letra da coluna e número da linha. */
export function cellName(index: number) {
  return `${String.fromCharCode(65 + (index % BOARD_SIZE))}${Math.floor(index / BOARD_SIZE) + 1}`;
}

export function shipCells(ship: Pick<Ship, "row" | "col" | "size" | "horizontal">): number[] {
  return Array.from({ length: ship.size }, (_, i) =>
    ship.horizontal ? ship.row * BOARD_SIZE + ship.col + i : (ship.row + i) * BOARD_SIZE + ship.col,
  );
}

function isInside(ship: Ship) {
  const lastRow = ship.horizontal ? ship.row : ship.row + ship.size - 1;
  const lastCol = ship.horizontal ? ship.col + ship.size - 1 : ship.col;
  return ship.row >= 0 && ship.col >= 0 && lastRow < BOARD_SIZE && lastCol < BOARD_SIZE;
}

/** Casas vizinhas, incluindo as diagonais. */
export function neighbours(index: number): number[] {
  const row = Math.floor(index / BOARD_SIZE);
  const col = index % BOARD_SIZE;
  const result: number[] = [];
  for (let r = Math.max(0, row - 1); r <= Math.min(BOARD_SIZE - 1, row + 1); r += 1) {
    for (let c = Math.max(0, col - 1); c <= Math.min(BOARD_SIZE - 1, col + 1); c += 1) {
      if (r !== row || c !== col) {
        result.push(r * BOARD_SIZE + c);
      }
    }
  }
  return result;
}

/** Casas em volta de um navio (sem contar as dele). */
export function shipBorder(ship: Ship): number[] {
  const own = new Set(shipCells(ship));
  return [...new Set(shipCells(ship).flatMap(neighbours))].filter((index) => !own.has(index));
}

/** O navio cabe no tabuleiro e respeita os outros navios (de id diferente)? */
export function canPlace(ship: Ship, ships: Ship[], allowTouching: boolean) {
  if (!isInside(ship)) {
    return false;
  }
  const blocked = new Set<number>();
  for (const other of ships) {
    if (other.id === ship.id) continue;
    shipCells(other).forEach((index) => blocked.add(index));
    if (!allowTouching) {
      shipBorder(other).forEach((index) => blocked.add(index));
    }
  }
  return shipCells(ship).every((index) => !blocked.has(index));
}

export function isValidFleet(ships: Ship[], allowTouching: boolean) {
  return (
    ships.length === FLEET.length &&
    FLEET.every(({ id, size }) => ships.some((ship) => ship.id === id && ship.size === size)) &&
    ships.every((ship) => canPlace(ship, ships, allowTouching))
  );
}

export function randomFleet(allowTouching: boolean, random: () => number = Math.random): Ship[] {
  for (;;) {
    const ships: Ship[] = [];
    for (const { id, size } of FLEET) {
      const options: Ship[] = [];
      for (let index = 0; index < CELL_COUNT; index += 1) {
        for (const horizontal of [true, false]) {
          const ship: Ship = { id, size, row: Math.floor(index / BOARD_SIZE), col: index % BOARD_SIZE, horizontal };
          if (canPlace(ship, ships, allowTouching)) options.push(ship);
        }
      }
      if (options.length === 0) break;
      ships.push(options[Math.floor(random() * options.length)]);
    }
    if (ships.length === FLEET.length) {
      return ships;
    }
  }
}

/**
 * Gira o navio em torno de `pivot` (uma das casas dele). Se não couber ali, desliza ao longo
 * da nova direção até achar o lugar livre mais próximo que ainda passe pela mesma linha ou coluna.
 * Devolve null se não houver nenhum.
 */
export function rotateShip(ship: Ship, pivot: number, ships: Ship[], allowTouching: boolean): Ship | null {
  const row = Math.floor(pivot / BOARD_SIZE);
  const col = pivot % BOARD_SIZE;
  const offset = ship.horizontal ? col - ship.col : row - ship.row;
  const horizontal = !ship.horizontal;
  for (let distance = 0; distance < BOARD_SIZE; distance += 1) {
    for (const shift of distance === 0 ? [0] : [-distance, distance]) {
      const candidate: Ship = {
        ...ship,
        horizontal,
        row: horizontal ? row : row - offset + shift,
        col: horizontal ? col - offset + shift : col,
      };
      if (canPlace(candidate, ships, allowTouching)) return candidate;
    }
  }
  return null;
}

/** Encaixa o navio dentro do tabuleiro quando a posição pedida passa da borda. */
export function clampShip(ship: Ship): Ship {
  const maxRow = BOARD_SIZE - (ship.horizontal ? 1 : ship.size);
  const maxCol = BOARD_SIZE - (ship.horizontal ? ship.size : 1);
  return { ...ship, row: Math.min(Math.max(ship.row, 0), maxRow), col: Math.min(Math.max(ship.col, 0), maxCol) };
}

export function createSea(ships: Ship[]): Sea {
  return { ships, shots: Array.from({ length: CELL_COUNT }, (): ShotMark => "none") };
}

export function shipAt(ships: Ship[], index: number) {
  return ships.find((ship) => shipCells(ship).includes(index)) ?? null;
}

export function isSunk(ship: Ship, shots: ShotMark[]) {
  return shipCells(ship).every((index) => shots[index] === "hit");
}

export function isFleetSunk(sea: Sea) {
  return sea.ships.every((ship) => isSunk(ship, sea.shots));
}

/** Tiros dados de verdade (a água marcada sozinha não conta). */
export function countShots(sea: Sea) {
  const hits = sea.shots.filter((mark) => mark === "hit").length;
  return { hits, total: hits + sea.shots.filter((mark) => mark === "miss").length };
}

/** Atira em `index`; devolve null se a casa já foi atingida ou já se sabe que é água. */
export function shoot(sea: Sea, index: number, rules: Pick<NavalRules, "allowTouching">): ShotResult | null {
  if (sea.shots[index] !== "none") {
    return null;
  }
  const shots = [...sea.shots];
  const target = shipAt(sea.ships, index);
  if (!target) {
    shots[index] = "miss";
    return { sea: { ...sea, shots }, outcome: "miss", sunk: null };
  }
  shots[index] = "hit";
  if (!isSunk(target, shots)) {
    return { sea: { ...sea, shots }, outcome: "hit", sunk: null };
  }
  // Navios não se encostam: quando um afunda, tudo em volta dele é água.
  if (!rules.allowTouching) {
    for (const around of shipBorder(target)) {
      if (shots[around] === "none") shots[around] = "clear";
    }
  }
  return { sea: { ...sea, shots }, outcome: "sunk", sunk: target };
}
