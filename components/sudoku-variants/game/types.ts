import type { GameNamespace } from "@/components/game-layout";
import type { SudokuCage, SudokuRules } from "@/lib/sudoku";
import type { Difficulty } from "@/lib/types";

export type SudokuVariantId = "killer" | "diagonal";

/** Um puzzle de variante: pistas e solução em 81 caracteres ("." = vazio), mais as gaiolas do Killer. */
export type VariantPuzzle = {
  index: number;
  puzzle: string;
  solution: string;
  cages?: SudokuCage[];
};

/**
 * O que muda de uma variante para o Sudoku clássico. O componente SudokuGame recebe isto e
 * reaproveita todo o resto (seleção, candidatos, marcações, modos, impressão...).
 */
export type SudokuVariantConfig = {
  id: SudokuVariantId;
  /** Namespace de i18n e de cor no layout de jogo. */
  ns: GameNamespace;
  /** Caminho da página, usado no link de compartilhamento. */
  path: string;
  /** Chave da partida salva no localStorage. */
  storageKey: string;
  /** Artigo indicado no rodapé da página. */
  articleSlug: string;
  rulesFor: (puzzle: { cages?: SudokuCage[] }) => SudokuRules;
  loadPuzzle: (difficulty: Difficulty, index?: number) => Promise<VariantPuzzle | null>;
};
