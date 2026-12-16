import type { Metadata } from "next";
import { SolitaireBody } from "@/components/pages/solitaire";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("solitaire", lang) : {};
}

export default async function SolitairePage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <SolitaireBody language={lang} /> : null;
}
