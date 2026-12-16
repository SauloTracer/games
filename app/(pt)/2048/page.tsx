import { Game2048Body } from "@/components/pages/2048";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("2048", "pt");

export default function Game2048Page() {
  return <Game2048Body language="pt" />;
}
