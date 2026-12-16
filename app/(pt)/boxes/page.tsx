import { BoxesBody } from "@/components/pages/boxes";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("boxes", "pt");

export default function BoxesPage() {
  return <BoxesBody language="pt" />;
}
