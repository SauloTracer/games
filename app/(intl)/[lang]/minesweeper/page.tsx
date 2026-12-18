import type { Metadata } from "next";
import { MinesweeperBody } from "@/components/pages/minesweeper";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("minesweeper", lang) : {};
}

export default async function MinesweeperPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <MinesweeperBody language={lang} /> : null;
}
