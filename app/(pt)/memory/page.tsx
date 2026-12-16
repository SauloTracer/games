import { MemoryBody } from "@/components/pages/memory";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("memory", "pt");

export default function MemoryPage() {
  return <MemoryBody language="pt" />;
}
