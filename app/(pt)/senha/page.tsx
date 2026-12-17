import { SenhaBody } from "@/components/pages/senha";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("senha", "pt");

export default function SenhaPage() {
  return <SenhaBody language="pt" />;
}
