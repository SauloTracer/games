import type { WordLength } from "@/components/secret-word/game/types";
import type { Language } from "@/lib/i18n";

export type Vocabulary = Record<WordLength, Set<string>>;

const TIMEOUT_MS = 6000;
const loading = new Map<Language, Promise<Vocabulary | null>>();

async function fetchVocabulary(language: Language): Promise<Vocabulary | null> {
  try {
    const response = await fetch(`/words/${language}.json`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) return null;
    const lists = (await response.json()) as Record<WordLength, string>;
    // As palavras vêm coladas; cada uma tem exatamente `length` letras.
    const split = (length: WordLength) => new Set(lists[length].match(new RegExp(`.{${length}}`, "gu")) ?? []);
    return { 4: split(4), 5: split(5), 6: split(6) };
  } catch {
    return null;
  }
}

/** Palavras aceitas como tentativa. null = não deu para baixar: o jogo aceita qualquer combinação. */
export function loadVocabulary(language: Language) {
  let request = loading.get(language);
  if (!request) {
    request = fetchVocabulary(language).then((words) => {
      if (!words) loading.delete(language);
      return words;
    });
    loading.set(language, request);
  }
  return request;
}
