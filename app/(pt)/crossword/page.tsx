import { CrosswordBody } from "@/components/pages/crossword";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("crossword", "pt");

export default function CrosswordPage() {
  return <CrosswordBody language="pt" />;
}
