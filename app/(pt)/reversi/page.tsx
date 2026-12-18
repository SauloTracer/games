import { ReversiBody } from "@/components/pages/reversi";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("reversi", "pt");

export default function ReversiPage() {
  return <ReversiBody language="pt" />;
}
