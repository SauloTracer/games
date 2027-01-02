import type { Metadata } from "next";
import { CrosswordBody } from "@/components/pages/crossword";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("crossword", lang) : {};
}

export default async function CrosswordPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <CrosswordBody language={lang} /> : null;
}
