"use client";

import { Download } from "lucide-react";
import { LocalizedLink as Link } from "@/components/localized-link";
import { useInstallApp } from "@/components/install-app";
import { useLanguage } from "@/components/language-provider";
import { PuzzleLogo } from "@/components/puzzle-logo";
import { isHiddenGame } from "@/lib/hidden-games";

export function SiteFooter() {
  const { t } = useLanguage();
  const { mode: installMode, install } = useInstallApp();

  const columns = [
    {
      title: t("chrome.games"),
      links: [
        { href: "/sudoku", label: t("chrome.sudoku") },
        { href: "/snake", label: t("chrome.snake") },
        { href: "/slide", label: t("chrome.slide") },
        { href: "/falling-blocks", label: t("chrome.tetris") },
        { href: "/memory", label: t("memory.title") },
        { href: "/2048", label: t("chrome.2048") },
        { href: "/wordsearch", label: t("chrome.wordsearch") },
        { href: "/four-in-a-row", label: t("chrome.ligue4") },
        { href: "/minesweeper", label: t("chrome.minesweeper") },
        { href: "/lights", label: t("chrome.lights") },
        { href: "/solitaire", label: t("chrome.solitaire") },
        { href: "/nonogram", label: t("chrome.nonogram") },
        { href: "/reversi", label: t("chrome.reversi") },
        { href: "/flood", label: t("chrome.flood") },
        { href: "/kakuro", label: t("chrome.kakuro") },
        { href: "/ludo", label: t("ludo.title") },
        { href: "/poker", label: t("poker.title") },
        { href: "/buraco", label: t("buraco.title") },
        { href: "/blackjack", label: t("blackjack.title") },
        { href: "/freecell", label: t("freecell.title") },
        { href: "/crossword", label: t("crossword.title") },
        { href: "/naval", label: t("naval.title") },
        { href: "/bottles", label: t("bottles.title") },
        { href: "/secret-word", label: t("secretWord.title") },
        { href: "/logic-grid", label: t("logicGrid.title") },
        { href: "/popcorn", label: t("popcorn.title") },
        { href: "/jigsaw", label: t("jigsaw.title") },
      ],
    },
    {
      title: "Puzzled",
      links: [
        { href: "/articles", label: t("chrome.articles") },
        { href: "/about", label: t("chrome.about") },
        { href: "/contact", label: t("chrome.contact") },
        { href: "/privacy", label: t("chrome.privacy") },
      ],
    },
  ];

  return (
    <footer className="bg-ink text-[#C9D1E3]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-8 px-6 py-12">
        <div className="flex max-w-xs flex-col gap-3">
          <Link href="/" className="flex items-center gap-2.5 text-white" aria-label={t("chrome.homeLink")}>
            <PuzzleLogo size={26} />
            <span className="font-display text-2xl font-extrabold tracking-[0.02em]">PUZZLED</span>
          </Link>
          <p className="text-sm leading-relaxed">{t("chrome.tagline")}</p>
          {installMode !== "none" ? (
            <button
              type="button"
              onClick={() => void install()}
              className="inline-flex h-11 items-center gap-2 self-start rounded-[10px] border border-white/30 px-4 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <Download size={16} aria-hidden="true" />
              {t("install.action")}
            </button>
          ) : null}
        </div>

        <nav aria-label={t("chrome.footerNav")} className="flex flex-wrap gap-12 text-sm">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-1">
              <span className="mb-1 font-bold text-white">{column.title}</span>
              {column.links.filter((link) => !isHiddenGame(link.href)).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="-mx-1 rounded px-1 py-1.5 text-[#C9D1E3] transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
