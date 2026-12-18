import type { Metadata } from "next";
import { SenhaBody } from "@/components/pages/senha";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("senha", lang) : {};
}

export default async function SenhaPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <SenhaBody language={lang} /> : null;
}
