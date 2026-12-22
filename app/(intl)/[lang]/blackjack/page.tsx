import type { Metadata } from "next";
import { BlackjackBody } from "@/components/pages/blackjack";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("blackjack", lang) : {};
}

export default async function BlackjackPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <BlackjackBody language={lang} /> : null;
}
