import { NavalBody } from "@/components/pages/naval";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("naval", "pt");

export default function NavalPage() {
  return <NavalBody language="pt" />;
}
