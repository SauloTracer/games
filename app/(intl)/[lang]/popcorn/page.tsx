import type { Metadata } from "next";
import { PopcornBody } from "@/components/pages/popcorn";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("popcorn", lang) : {};
}

export default async function PopcornPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <PopcornBody language={lang} /> : null;
}
