import { LogicGridBody } from "@/components/pages/logic-grid";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("logic-grid", "pt");

export default function LogicGridPage() {
  return <LogicGridBody language="pt" />;
}
