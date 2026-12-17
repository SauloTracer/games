import type { Metadata } from "next";
import { BreakoutBody } from "@/components/pages/breakout";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("breakout", lang) : {};
}

export default async function BreakoutPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <BreakoutBody language={lang} /> : null;
}
