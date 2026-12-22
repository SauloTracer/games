import { PokerBody } from "@/components/pages/poker";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("poker", "pt");

export default function PokerPage() {
  return <PokerBody language="pt" />;
}
