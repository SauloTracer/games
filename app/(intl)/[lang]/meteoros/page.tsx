import type { Metadata } from "next";
import { MeteorosBody } from "@/components/pages/meteoros";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("meteoros", lang) : {};
}

export default async function MeteorosPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <MeteorosBody language={lang} /> : null;
}
