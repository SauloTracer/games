import type { Metadata } from "next";
import { LudoBody } from "@/components/pages/ludo";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("ludo", lang) : {};
}

export default async function LudoPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <LudoBody language={lang} /> : null;
}
