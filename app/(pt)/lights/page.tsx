import { LightsBody } from "@/components/pages/lights";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("lights", "pt");

export default function LightsPage() {
  return <LightsBody language="pt" />;
}
