import type { Metadata } from "next";
import { LogicGridBody } from "@/components/pages/logic-grid";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("logic-grid", lang) : {};
}

export default async function LogicGridPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <LogicGridBody language={lang} /> : null;
}
