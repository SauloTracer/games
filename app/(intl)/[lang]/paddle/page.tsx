import type { Metadata } from "next";
import { PaddleBody } from "@/components/pages/paddle";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("paddle", lang) : {};
}

export default async function PaddlePage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <PaddleBody language={lang} /> : null;
}
