import type { Metadata } from "next";
import { NavalBody } from "@/components/pages/naval";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("naval", lang) : {};
}

export default async function NavalPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <NavalBody language={lang} /> : null;
}
