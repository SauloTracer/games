import type { Metadata } from "next";
import { SecretWordBody } from "@/components/pages/secret-word";
import { isPrefixedLanguage } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? buildPageMetadata("secretWord", lang) : {};
}

export default async function SecretWordPage({ params }: Props) {
  const { lang } = await params;
  return isPrefixedLanguage(lang) ? <SecretWordBody language={lang} /> : null;
}
