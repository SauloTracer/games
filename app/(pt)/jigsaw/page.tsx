import { JigsawBody } from "@/components/pages/jigsaw";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("jigsaw", "pt");

export default function JigsawPage() {
  return <JigsawBody language="pt" />;
}
