import { KillerSudokuBody } from "@/components/pages/killer-sudoku";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("killer-sudoku", "pt");

export default function KillerSudokuPage() {
  return <KillerSudokuBody language="pt" />;
}
