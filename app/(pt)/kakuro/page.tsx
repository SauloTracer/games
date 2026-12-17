import { KakuroBody } from "@/components/pages/kakuro";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("kakuro", "pt");

export default function KakuroPage() {
  return <KakuroBody language="pt" />;
}
