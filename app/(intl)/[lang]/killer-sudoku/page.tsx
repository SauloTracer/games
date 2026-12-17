import type { Metadata } from "next";
import { KillerSudokuBody } from "@/components/pages/killer-sudoku";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("killer-sudoku", lang) : {};
}

export default async function KillerSudokuPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <KillerSudokuBody language={lang} /> : null;
}
