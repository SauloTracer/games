import type { Metadata } from "next";
import { Ligue4Body } from "@/components/pages/ligue4";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("ligue4", lang) : {};
}

export default async function Ligue4Page({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <Ligue4Body language={lang} /> : null;
}
