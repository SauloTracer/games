import { SolitaireBody } from "@/components/pages/solitaire";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("solitaire", "pt");

export default function SolitairePage() {
  return <SolitaireBody language="pt" />;
}
