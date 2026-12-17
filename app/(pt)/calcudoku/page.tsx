import { CalcudokuBody } from "@/components/pages/calcudoku";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("calcudoku", "pt");

export default function CalcudokuPage() {
  return <CalcudokuBody language="pt" />;
}
