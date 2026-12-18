import { COLUMNS, CONNECT, ROWS, type Board, type Ligue4Difficulty, type Ligue4Outcome, type Player } from "@/components/ligue4/game/types";

export function createEmptyBoard(): Board {
  return Array.from({ length: ROWS * COLUMNS }, () => 0);
}

export function other(player: Player): Player {
  return player === 1 ? 2 : 1;
}

/** Linha onde uma peça cairia nessa coluna, ou -1 se a coluna estiver cheia. */
export function landingRow(board: Board, column: number) {
  for (let row = ROWS - 1; row >= 0; row -= 1) {
    if (board[row * COLUMNS + column] === 0) {
      return row;
    }
  }
  return -1;
}

export function validColumns(board: Board) {
  const columns: number[] = [];
  for (let column = 0; column < COLUMNS; column += 1) {
    if (board[column] === 0) {
      columns.push(column);
    }
  }
  return columns;
}

/** Solta uma peça; devolve o novo tabuleiro e o índice ocupado, ou null se a coluna estiver cheia. */
export function dropPiece(board: Board, column: number, player: Player) {
  const row = landingRow(board, column);
  if (row < 0) {
    return null;
  }
  const next = board.slice();
  const index = row * COLUMNS + column;
  next[index] = player;
  return { board: next, index, row };
}

/** Todas as janelas de 4 casas em linha (horizontais, verticais e diagonais). */
const WINDOWS: number[][] = (() => {
  const windows: number[][] = [];
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      for (const [dr, dc] of directions) {
        const endRow = row + dr * (CONNECT - 1);
        const endColumn = column + dc * (CONNECT - 1);
        if (endRow < 0 || endRow >= ROWS || endColumn < 0 || endColumn >= COLUMNS) {
          continue;
        }
        windows.push(Array.from({ length: CONNECT }, (_, step) => (row + dr * step) * COLUMNS + column + dc * step));
      }
    }
  }
  return windows;
})();

export function findOutcome(board: Board): Ligue4Outcome {
  const winning = new Set<number>();
  let winner: Player | null = null;
  for (const window of WINDOWS) {
    const first = board[window[0]];
    if (first !== 0 && window.every((index) => board[index] === first)) {
      winner = first;
      window.forEach((index) => winning.add(index));
    }
  }
  return { winner, line: [...winning].sort((a, b) => a - b) };
}

export function isBoardFull(board: Board) {
  return validColumns(board).length === 0;
}

/** Verifica só as linhas que passam pela peça recém-colocada (usado na busca da IA). */
function wins(board: Board, index: number) {
  const player = board[index];
  const row = Math.floor(index / COLUMNS);
  const column = index % COLUMNS;
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (const [dr, dc] of directions) {
    let count = 1;
    for (const sign of [1, -1]) {
      let r = row + dr * sign;
      let c = column + dc * sign;
      while (r >= 0 && r < ROWS && c >= 0 && c < COLUMNS && board[r * COLUMNS + c] === player) {
        count += 1;
        r += dr * sign;
        c += dc * sign;
      }
    }
    if (count >= CONNECT) {
      return true;
    }
  }
  return false;
}

/** Pontuação de posição do ponto de vista de `player`. */
function evaluate(board: Board, player: Player) {
  const opponent = other(player);
  let score = 0;
  for (let row = 0; row < ROWS; row += 1) {
    if (board[row * COLUMNS + 3] === player) score += 3;
    else if (board[row * COLUMNS + 3] === opponent) score -= 3;
  }
  for (const window of WINDOWS) {
    let mine = 0;
    let theirs = 0;
    for (const index of window) {
      if (board[index] === player) mine += 1;
      else if (board[index] === opponent) theirs += 1;
    }
    if (mine && theirs) continue;
    if (mine === 3) score += 5;
    else if (mine === 2) score += 2;
    if (theirs === 3) score -= 6;
    else if (theirs === 2) score -= 2;
  }
  return score;
}

/** Colunas do centro primeiro: melhora muito a poda alfa-beta. */
const ORDER = [3, 2, 4, 1, 5, 0, 6];
const WIN_SCORE = 1_000_000;

function negamax(board: Board, depth: number, alpha: number, beta: number, player: Player, ply: number): number {
  const columns = ORDER.filter((column) => board[column] === 0);
  if (!columns.length) {
    return 0;
  }
  // Vitória imediata.
  for (const column of columns) {
    const row = landingRow(board, column);
    const index = row * COLUMNS + column;
    board[index] = player;
    const won = wins(board, index);
    board[index] = 0;
    if (won) {
      return WIN_SCORE - ply;
    }
  }
  if (depth === 0) {
    return evaluate(board, player);
  }
  let best = -Infinity;
  for (const column of columns) {
    const row = landingRow(board, column);
    const index = row * COLUMNS + column;
    board[index] = player;
    const score = -negamax(board, depth - 1, -beta, -alpha, other(player), ply + 1);
    board[index] = 0;
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }
  return best;
}

const SEARCH_DEPTH: Record<Ligue4Difficulty, number> = { easy: 1, medium: 4, hard: 8 };
/** Nível fácil: joga uma coluna qualquer na maior parte das vezes... */
const EASY_RANDOMNESS = 0.7;
/** ...só enxerga a própria vitória às vezes... */
const EASY_SEES_WIN = 0.75;
/** ...e só bloqueia a sua vitória em metade das vezes. */
const EASY_SEES_BLOCK = 0.5;

function immediateWin(board: Board, player: Player, columns: number[]) {
  return columns.find((column) => {
    const drop = dropPiece(board, column, player);
    return drop ? wins(drop.board, drop.index) : false;
  });
}

/** Escolhe a coluna do computador. `random` pode ser trocado em testes. */
export function chooseCpuColumn(board: Board, player: Player, difficulty: Ligue4Difficulty, random = Math.random) {
  const columns = validColumns(board);
  if (columns.length === 1) {
    return columns[0];
  }

  const easy = difficulty === "easy";
  const winning = immediateWin(board, player, columns);
  if (winning !== undefined && (!easy || random() < EASY_SEES_WIN)) {
    return winning;
  }
  const blocking = immediateWin(board, other(player), columns);
  if (blocking !== undefined && (!easy || random() < EASY_SEES_BLOCK)) {
    return blocking;
  }
  if (difficulty === "easy" && random() < EASY_RANDOMNESS) {
    return columns[Math.floor(random() * columns.length)];
  }

  const depth = SEARCH_DEPTH[difficulty];
  const work = board.slice();
  let bestScore = -Infinity;
  let bestColumns: number[] = [];
  for (const column of ORDER) {
    if (work[column] !== 0) continue;
    const row = landingRow(work, column);
    const index = row * COLUMNS + column;
    work[index] = player;
    // No difícil basta a melhor coluna, então a busca pode podar a partir da melhor nota até aqui.
    const alpha = difficulty === "hard" && bestScore > -Infinity ? bestScore : -Infinity;
    const score = -negamax(work, depth - 1, -Infinity, -alpha, other(player), 1);
    work[index] = 0;
    if (score > bestScore) {
      bestScore = score;
      bestColumns = [column];
    } else if (score === bestScore) {
      bestColumns.push(column);
    }
  }
  // Empates de pontuação: no médio sorteia para variar as partidas; no difícil fica com o mais central.
  if (difficulty === "hard") {
    return bestColumns[0];
  }
  return bestColumns[Math.floor(random() * bestColumns.length)];
}
