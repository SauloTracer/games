import type { Metadata } from "next";
import { FreecellBody } from "@/components/pages/freecell";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("freecell", lang) : {};
}

export default async function FreecellPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <FreecellBody language={lang} /> : null;
}
