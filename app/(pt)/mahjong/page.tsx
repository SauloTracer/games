import { MahjongBody } from "@/components/pages/mahjong";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("mahjong", "pt");

export default function MahjongPage() {
  return <MahjongBody language="pt" />;
}
