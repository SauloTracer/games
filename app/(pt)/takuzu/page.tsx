import { TakuzuBody } from "@/components/pages/takuzu";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("takuzu", "pt");

export default function TakuzuPage() {
  return <TakuzuBody language="pt" />;
}
