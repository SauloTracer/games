"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import en from "@/locales/en.json";
import es from "@/locales/es.json";
import pt from "@/locales/pt.json";
import memoryEn from "@/locales/memory/en.json";
import memoryEs from "@/locales/memory/es.json";
import memoryPt from "@/locales/memory/pt.json";
import ligue4En from "@/locales/ligue4/en.json";
import ligue4Es from "@/locales/ligue4/es.json";
import ligue4Pt from "@/locales/ligue4/pt.json";
import buracoEn from "@/locales/buraco/en.json";
import buracoEs from "@/locales/buraco/es.json";
import buracoPt from "@/locales/buraco/pt.json";
import blackjackEn from "@/locales/blackjack/en.json";
import blackjackEs from "@/locales/blackjack/es.json";
import blackjackPt from "@/locales/blackjack/pt.json";
import crosswordEn from "@/locales/crossword/en.json";
import crosswordEs from "@/locales/crossword/es.json";
import crosswordPt from "@/locales/crossword/pt.json";
import freecellEn from "@/locales/freecell/en.json";
import freecellEs from "@/locales/freecell/es.json";
import freecellPt from "@/locales/freecell/pt.json";
import jigsawEn from "@/locales/jigsaw/en.json";
import jigsawEs from "@/locales/jigsaw/es.json";
import jigsawPt from "@/locales/jigsaw/pt.json";
import ludoEn from "@/locales/ludo/en.json";
import ludoEs from "@/locales/ludo/es.json";
import ludoPt from "@/locales/ludo/pt.json";
import bottlesEn from "@/locales/bottles/en.json";
import bottlesEs from "@/locales/bottles/es.json";
import bottlesPt from "@/locales/bottles/pt.json";
import navalEn from "@/locales/naval/en.json";
import navalEs from "@/locales/naval/es.json";
import navalPt from "@/locales/naval/pt.json";
import logicGridEn from "@/locales/logicGrid/en.json";
import logicGridEs from "@/locales/logicGrid/es.json";
import logicGridPt from "@/locales/logicGrid/pt.json";
import popcornEn from "@/locales/popcorn/en.json";
import popcornEs from "@/locales/popcorn/es.json";
import popcornPt from "@/locales/popcorn/pt.json";
import pokerEn from "@/locales/poker/en.json";
import pokerEs from "@/locales/poker/es.json";
import pokerPt from "@/locales/poker/pt.json";
import secretWordEn from "@/locales/secret-word/en.json";
import secretWordEs from "@/locales/secret-word/es.json";
import secretWordPt from "@/locales/secret-word/pt.json";
import { localizePath, splitLocale, type Language } from "@/lib/i18n";

export type { Language } from "@/lib/i18n";

// Jogos com textos em arquivo próprio (locales/<jogo>/) entram como mais um namespace.
type Messages = typeof en & { memory: typeof memoryPt; ligue4: typeof ligue4En; ludo: typeof ludoEn; poker: typeof pokerEn; buraco: typeof buracoEn; blackjack: typeof blackjackEn; freecell: typeof freecellEn; naval: typeof navalEn; bottles: typeof bottlesEn; secretWord: typeof secretWordEn; logicGrid: typeof logicGridEn; crossword: typeof crosswordEn; popcorn: typeof popcornEn; jigsaw: typeof jigsawEn };

type LanguageContextValue = {
  language: Language;
  /** Troca de idioma = ir para a mesma página na URL do outro idioma. */
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  messages: Messages;
  /** Caminho atual sem o prefixo de idioma ("/en/sudoku" → "/sudoku"). */
  path: string;
};

const STORAGE_KEY = "puzzled-language";
const dictionaries: Record<Language, Messages> = {
  en: { ...en, memory: memoryEn, ligue4: ligue4En, ludo: ludoEn, poker: pokerEn, buraco: buracoEn, blackjack: blackjackEn, freecell: freecellEn, naval: navalEn, bottles: bottlesEn, secretWord: secretWordEn, logicGrid: logicGridEn, crossword: crosswordEn, popcorn: popcornEn, jigsaw: jigsawEn },
  pt: { ...pt, memory: memoryPt, ligue4: ligue4Pt, ludo: ludoPt, poker: pokerPt, buraco: buracoPt, blackjack: blackjackPt, freecell: freecellPt, naval: navalPt, bottles: bottlesPt, secretWord: secretWordPt, logicGrid: logicGridPt, crossword: crosswordPt, popcorn: popcornPt, jigsaw: jigsawPt },
  es: { ...es, memory: memoryEs, ligue4: ligue4Es, ludo: ludoEs, poker: pokerEs, buraco: buracoEs, blackjack: blackjackEs, freecell: freecellEs, naval: navalEs, bottles: bottlesEs, secretWord: secretWordEs, logicGrid: logicGridEs, crossword: crosswordEs, popcorn: popcornEs, jigsaw: jigsawEs },
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getMessage(messages: Messages, key: string) {
  const value = key.split(".").reduce<unknown>((current, part) => {
    if (!current || typeof current !== "object" || !(part in current)) {
      return undefined;
    }
    return (current as Record<string, unknown>)[part];
  }, messages);

  return typeof value === "string" ? value : key;
}

/**
 * O idioma vem da URL (o layout de cada idioma passa `language`), então o HTML já chega
 * traduzido do servidor. Trocar de idioma navega para a URL equivalente no outro idioma.
 */
export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const path = splitLocale(pathname).path;

  const setLanguage = useCallback(
    (next: Language) => {
      if (next === language) {
        return;
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Sem storage: a troca funciona igual, só não fica lembrada.
      }
      // Cada idioma tem seu próprio layout raiz (<html lang>), então é uma navegação completa.
      window.location.assign(`${localizePath(path, next)}${window.location.search}${window.location.hash}`);
    },
    [language, path],
  );

  const messages = dictionaries[language];
  const t = useMemo(() => (key: string) => getMessage(messages, key), [messages]);
  const value = useMemo(() => ({ language, setLanguage, t, messages, path }), [language, setLanguage, t, messages, path]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}

/**
 * Acrescenta textos ao dicionário do idioma atual só dentro de `children`. Serve para um jogo
 * trazer o próprio namespace de i18n (ex.: { nonogram: {...} }) sem mexer em locales/*.json.
 */
export function MessagesExtension({
  messages: extra,
  children,
}: {
  messages: Partial<Record<Language, Record<string, unknown>>>;
  children: ReactNode;
}) {
  const parent = useLanguage();
  const value = useMemo(() => {
    const messages = { ...parent.messages, ...(extra[parent.language] ?? {}) } as Messages;
    return { ...parent, messages, t: (key: string) => getMessage(messages, key) };
  }, [extra, parent]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
