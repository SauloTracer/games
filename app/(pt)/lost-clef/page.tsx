import { ClefBody } from "@/components/pages/clef";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("clef", "pt");

export default function ClefPage() {
  return <ClefBody language="pt" />;
}
