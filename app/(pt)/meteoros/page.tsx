import { MeteorosBody } from "@/components/pages/meteoros";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("meteoros", "pt");

export default function MeteorosPage() {
  return <MeteorosBody language="pt" />;
}
