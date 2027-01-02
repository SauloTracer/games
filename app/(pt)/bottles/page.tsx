import { BottlesBody } from "@/components/pages/bottles";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("bottles", "pt");

export default function BottlesPage() {
  return <BottlesBody language="pt" />;
}
