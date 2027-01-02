import { PopcornBody } from "@/components/pages/popcorn";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("popcorn", "pt");

export default function PopcornPage() {
  return <PopcornBody language="pt" />;
}
