import type { Metadata } from "next";
import { PokerBody } from "@/components/pages/poker";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("poker", lang) : {};
}

export default async function PokerPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <PokerBody language={lang} /> : null;
}
