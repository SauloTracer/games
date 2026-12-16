import type { Metadata } from "next";
import { MemoryBody } from "@/components/pages/memory";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("memory", lang) : {};
}

export default async function MemoryPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <MemoryBody language={lang} /> : null;
}
