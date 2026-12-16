import { isDiagonalCell, type SudokuRules } from "@/lib/sudoku";

/** Como desenhar uma casa nas variantes: faixa das diagonais e contorno/soma das gaiolas do Killer. */
export type CellDecor = {
  diagonal: boolean;
  cage: { top: boolean; right: boolean; bottom: boolean; left: boolean; sum: number | null } | null;
};

export const EMPTY_DECOR: CellDecor = { diagonal: false, cage: null };

/** Monta uma grade 9×9 de decorações. Sem regras de variante, todas ficam vazias. */
export function buildDecorGrid(rules: SudokuRules | undefined): CellDecor[][] {
  const cageIndex = Array.from({ length: 9 }, () => Array<number>(9).fill(-1));
  rules?.cages?.forEach((cage, index) => {
    for (const [row, col] of cage.cells) {
      cageIndex[row][col] = index;
    }
  });

  const sameCage = (row: number, col: number, otherRow: number, otherCol: number) =>
    otherRow >= 0 && otherRow < 9 && otherCol >= 0 && otherCol < 9 && cageIndex[otherRow][otherCol] === cageIndex[row][col];

  return Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 9 }, (_, col) => {
      const index = cageIndex[row][col];
      const cage = index >= 0 ? rules!.cages![index] : null;
      // A soma vai na casa de cima à esquerda da gaiola (a primeira em ordem de leitura).
      const first = cage
        ? cage.cells.reduce((best, cell) => (cell[0] * 9 + cell[1] < best[0] * 9 + best[1] ? cell : best))
        : null;
      return {
        diagonal: Boolean(rules?.diagonals) && isDiagonalCell(row, col),
        cage: cage
          ? {
              top: !sameCage(row, col, row - 1, col),
              right: !sameCage(row, col, row, col + 1),
              bottom: !sameCage(row, col, row + 1, col),
              left: !sameCage(row, col, row, col - 1),
              sum: first && first[0] === row && first[1] === col ? cage.sum : null,
            }
          : null,
      };
    }),
  );
}

const CAGE_LINE = "1.5px dashed rgba(22, 35, 63, 0.7)";

/** Contorno tracejado da gaiola, um pouco para dentro da casa (como nos jornais). */
export function cageBorderStyle(cage: NonNullable<CellDecor["cage"]>) {
  const inset = "3px";
  return {
    top: cage.top ? inset : "-1px",
    right: cage.right ? inset : "-1px",
    bottom: cage.bottom ? inset : "-1px",
    left: cage.left ? inset : "-1px",
    borderTop: cage.top ? CAGE_LINE : undefined,
    borderRight: cage.right ? CAGE_LINE : undefined,
    borderBottom: cage.bottom ? CAGE_LINE : undefined,
    borderLeft: cage.left ? CAGE_LINE : undefined,
  };
}

/** Mesmo desenho em HTML puro, para a página de impressão. */
export function decorPrintMarkup(decor: CellDecor) {
  let markup = "";
  if (decor.diagonal) {
    markup += `<span class="diag"></span>`;
  }
  if (decor.cage) {
    const style = Object.entries(cageBorderStyle(decor.cage))
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => `${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}:${value}`)
      .join(";");
    markup += `<span class="cage" style="${style}"></span>`;
    if (decor.cage.sum !== null) {
      markup += `<span class="sum">${decor.cage.sum}</span>`;
    }
  }
  return markup;
}
