import type { Metadata } from "next";
import { MahjongBody } from "@/components/pages/mahjong";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("mahjong", lang) : {};
}

export default async function MahjongPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <MahjongBody language={lang} /> : null;
}
