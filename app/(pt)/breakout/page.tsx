import { BreakoutBody } from "@/components/pages/breakout";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("breakout", "pt");

export default function BreakoutPage() {
  return <BreakoutBody language="pt" />;
}
