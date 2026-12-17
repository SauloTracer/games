import { WordsearchBody } from "@/components/pages/wordsearch";
import { buildPageMetadata } from "@/lib/page-meta";

export const metadata = buildPageMetadata("wordsearch", "pt");

export default function WordsearchPage() {
  return <WordsearchBody language="pt" />;
}
