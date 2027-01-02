import type { Language } from "@/lib/i18n";
import { enBank } from "@/components/crossword/game/banks/en";
import { esBank } from "@/components/crossword/game/banks/es";
import { ptBank } from "@/components/crossword/game/banks/pt";
import type { BankWord } from "@/components/crossword/game/types";

const sources: Record<Language, { easy: string; hard: string }> = { pt: ptBank, en: enBank, es: esBank };

/** "Maçã" → "MACA". Em espanhol o "ñ" é letra própria e continua na grade. */
export function normalizeAnswer(word: string, language: Language) {
  const upper = word.toUpperCase();
  const kept = language === "es" ? upper.replace(/Ñ/g, "#") : upper;
  return kept.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/#/g, "Ñ");
}

function parse(text: string, language: Language): BankWord[] {
  return text
    .trim()
    .split("\n")
    .map((line) => {
      const cut = line.indexOf("|");
      return { answer: normalizeAnswer(line.slice(0, cut), language), clue: line.slice(cut + 1) };
    });
}

const cache = new Map<Language, { easy: BankWord[]; hard: BankWord[] }>();

export function getBank(language: Language) {
  let bank = cache.get(language);
  if (!bank) {
    bank = { easy: parse(sources[language].easy, language), hard: parse(sources[language].hard, language) };
    cache.set(language, bank);
  }
  return bank;
}
