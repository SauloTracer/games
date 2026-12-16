import { Ligue4Body } from "@/components/pages/ligue4";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("ligue4", "pt");

export default function Ligue4Page() {
  return <Ligue4Body language="pt" />;
}
