import { DiagonalSudokuBody } from "@/components/pages/sudoku-diagonal";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("sudoku-diagonal", "pt");

export default function DiagonalSudokuPage() {
  return <DiagonalSudokuBody language="pt" />;
}
