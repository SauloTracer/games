import type { Metadata } from "next";
import { LightsBody } from "@/components/pages/lights";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("lights", lang) : {};
}

export default async function LightsPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <LightsBody language={lang} /> : null;
}
