import { BuracoBody } from "@/components/pages/buraco";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("buraco", "pt");

export default function BuracoPage() {
  return <BuracoBody language="pt" />;
}
