import type { Metadata } from "next";
import { WordsearchBody } from "@/components/pages/wordsearch";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("wordsearch", lang) : {};
}

export default async function WordsearchPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <WordsearchBody language={lang} /> : null;
}
