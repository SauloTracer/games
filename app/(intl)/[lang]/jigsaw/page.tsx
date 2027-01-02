import type { Metadata } from "next";
import { JigsawBody } from "@/components/pages/jigsaw";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("jigsaw", lang) : {};
}

export default async function JigsawPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <JigsawBody language={lang} /> : null;
}
