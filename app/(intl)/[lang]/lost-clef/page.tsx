import type { Metadata } from "next";
import { ClefBody } from "@/components/pages/clef";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("clef", lang) : {};
}

export default async function ClefPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <ClefBody language={lang} /> : null;
}
