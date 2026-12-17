import { FloodBody } from "@/components/pages/flood";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("flood", "pt");

export default function FloodPage() {
  return <FloodBody language="pt" />;
}
