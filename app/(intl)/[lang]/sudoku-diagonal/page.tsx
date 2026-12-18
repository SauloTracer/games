import type { Metadata } from "next";
import { DiagonalSudokuBody } from "@/components/pages/sudoku-diagonal";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("sudoku-diagonal", lang) : {};
}

export default async function DiagonalSudokuPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <DiagonalSudokuBody language={lang} /> : null;
}
