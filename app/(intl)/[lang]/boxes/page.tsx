import type { Metadata } from "next";
import { BoxesBody } from "@/components/pages/boxes";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("boxes", lang) : {};
}

export default async function BoxesPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <BoxesBody language={lang} /> : null;
}
