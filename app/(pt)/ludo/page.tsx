import { LudoBody } from "@/components/pages/ludo";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("ludo", "pt");

export default function LudoPage() {
  return <LudoBody language="pt" />;
}
