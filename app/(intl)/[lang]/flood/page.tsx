import type { Metadata } from "next";
import { FloodBody } from "@/components/pages/flood";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("flood", lang) : {};
}

export default async function FloodPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <FloodBody language={lang} /> : null;
}
