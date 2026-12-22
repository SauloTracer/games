import { BlackjackBody } from "@/components/pages/blackjack";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("blackjack", "pt");

export default function BlackjackPage() {
  return <BlackjackBody language="pt" />;
}
