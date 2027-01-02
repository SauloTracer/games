import type { Metadata } from "next";
import { BottlesBody } from "@/components/pages/bottles";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("bottles", lang) : {};
}

export default async function BottlesPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <BottlesBody language={lang} /> : null;
}
