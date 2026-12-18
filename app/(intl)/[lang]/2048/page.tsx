import type { Metadata } from "next";
import { Game2048Body } from "@/components/pages/2048";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("2048", lang) : {};
}

export default async function Game2048Page({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <Game2048Body language={lang} /> : null;
}
