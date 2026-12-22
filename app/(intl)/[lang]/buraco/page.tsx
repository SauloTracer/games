import type { Metadata } from "next";
import { BuracoBody } from "@/components/pages/buraco";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("buraco", lang) : {};
}

export default async function BuracoPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <BuracoBody language={lang} /> : null;
}
