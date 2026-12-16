import type { Metadata } from "next";
import { KakuroBody } from "@/components/pages/kakuro";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("kakuro", lang) : {};
}

export default async function KakuroPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <KakuroBody language={lang} /> : null;
}
