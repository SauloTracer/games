import { PaddleBody } from "@/components/pages/paddle";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("paddle", "pt");

export default function PaddlePage() {
  return <PaddleBody language="pt" />;
}
