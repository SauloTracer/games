import type { Metadata } from "next";
import { TakuzuBody } from "@/components/pages/takuzu";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("takuzu", lang) : {};
}

export default async function TakuzuPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <TakuzuBody language={lang} /> : null;
}
