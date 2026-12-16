import { MinesweeperBody } from "@/components/pages/minesweeper";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("minesweeper", "pt");

export default function MinesweeperPage() {
  return <MinesweeperBody language="pt" />;
}
