import type { Metadata } from "next";
import { CalcudokuBody } from "@/components/pages/calcudoku";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("calcudoku", lang) : {};
}

export default async function CalcudokuPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <CalcudokuBody language={lang} /> : null;
}
