import type { Metadata } from "next";
import { NonogramBody } from "@/components/pages/nonogram";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("nonogram", lang) : {};
}

export default async function NonogramPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <NonogramBody language={lang} /> : null;
}
