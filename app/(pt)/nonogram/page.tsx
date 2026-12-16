import { NonogramBody } from "@/components/pages/nonogram";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("nonogram", "pt");

export default function NonogramPage() {
  return <NonogramBody language="pt" />;
}
