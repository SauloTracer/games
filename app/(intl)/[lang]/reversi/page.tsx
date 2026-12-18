import type { Metadata } from "next";
import { ReversiBody } from "@/components/pages/reversi";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("reversi", lang) : {};
}

export default async function ReversiPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <ReversiBody language={lang} /> : null;
}
