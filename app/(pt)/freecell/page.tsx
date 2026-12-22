import { FreecellBody } from "@/components/pages/freecell";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("freecell", "pt");

export default function FreecellPage() {
  return <FreecellBody language="pt" />;
}
