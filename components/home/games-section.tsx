"use client";

import { LocalizedLink as Link } from "@/components/localized-link";
import { useEffect, useState, type ComponentType } from "react";
import { useLanguage } from "@/components/language-provider";
import { BoxesThumb, CalcudokuThumb, FloodThumb, LightsThumb, MahjongThumb, MinesweeperThumb, NonogramThumb, SlideThumb, SnakeThumb, SolitaireThumb, SudokuThumb, TetrisThumb, WordsearchThumb } from "@/components/home/game-thumbs";
import { BuracoThumb } from "@/components/buraco/components/buraco-thumb";
import { MemoryThumb } from "@/components/memory/components/memory-thumb";
import { Game2048Thumb } from "@/components/2048/components/game-2048-thumb";
import { Ligue4Thumb } from "@/components/ligue4/components/ligue4-thumb";
import { BlackjackThumb } from "@/components/blackjack/components/blackjack-thumb";
import { CrosswordThumb } from "@/components/crossword/components/crossword-thumb";
import { FreecellThumb } from "@/components/freecell/components/freecell-thumb";
import { LogicGridThumb } from "@/components/logic-grid/components/logic-grid-thumb";
import { JigsawThumb } from "@/components/jigsaw/components/jigsaw-thumb";
import { LudoThumb } from "@/components/ludo/components/ludo-thumb";
import { BottlesThumb } from "@/components/bottles/components/bottles-thumb";
import { NavalThumb } from "@/components/naval/components/naval-thumb";
import { PopcornThumb } from "@/components/popcorn/components/popcorn-thumb";
import { PokerThumb } from "@/components/poker/components/poker-thumb";
import { PaddleThumb } from "@/components/paddle/components/paddle-thumb";
import { SecretWordThumb } from "@/components/secret-word/components/secret-word-thumb";
import { SenhaThumb } from "@/components/senha/components/senha-thumb";
import { TakuzuThumb } from "@/components/takuzu/components/takuzu-thumb";
import { ReversiThumb } from "@/components/reversi/components/reversi-thumb";
import { MeteorosThumb } from "@/components/meteoros/components/meteoros-thumb";
import { BreakoutThumb } from "@/components/breakout/components/breakout-thumb";
import { KakuroThumb } from "@/components/kakuro/components/kakuro-thumb";
import { DiagonalSudokuThumb, KillerSudokuThumb } from "@/components/sudoku-variants/components/thumbs";
import { isHiddenGame } from "@/lib/hidden-games";

// A game can carry several tags. The first one is the main category shown on its card.
type Tag = "logic" | "reflex" | "numbers" | "words" | "cards" | "board" | "arcade" | "visual" | "twoPlayers" | "daily" | "quick";
type Filter = "all" | "favorites" | Tag;

const FAVORITES_KEY = "puzzled-favorite-games";

type Game = {
  id: string;
  href: string;
  nameKey: string;
  descriptionKey: string;
  tags: Tag[];
  Thumb: ComponentType;
  thumbClass: string;
  tagClass: string;
};

const ALL_GAMES: Game[] = [
  { id: "sudoku", href: "/sudoku", nameKey: "home.play", descriptionKey: "home.sudokuDescription", tags: ["numbers", "logic", "daily"], Thumb: SudokuThumb, thumbClass: "bg-sudoku", tagClass: "sm:bg-sudoku-soft sm:text-sudoku-ink" },
  { id: "killer-sudoku", href: "/killer-sudoku", nameKey: "killerSudoku.title", descriptionKey: "killerSudoku.homeDescription", tags: ["numbers", "logic"], Thumb: KillerSudokuThumb, thumbClass: "bg-killerSudoku", tagClass: "sm:bg-killerSudoku-soft sm:text-killerSudoku-ink" },
  { id: "sudoku-diagonal", href: "/sudoku-diagonal", nameKey: "diagonalSudoku.title", descriptionKey: "diagonalSudoku.homeDescription", tags: ["numbers", "logic"], Thumb: DiagonalSudokuThumb, thumbClass: "bg-diagonalSudoku", tagClass: "sm:bg-diagonalSudoku-soft sm:text-diagonalSudoku-ink" },
  { id: "snake", href: "/snake", nameKey: "home.playSnake", descriptionKey: "home.snakeDescription", tags: ["arcade", "reflex", "quick"], Thumb: SnakeThumb, thumbClass: "bg-snake", tagClass: "sm:bg-snake-soft sm:text-snake-ink" },
  { id: "jigsaw", href: "/jigsaw", nameKey: "jigsaw.title", descriptionKey: "jigsaw.card.description", tags: ["visual"], Thumb: JigsawThumb, thumbClass: "bg-jigsaw", tagClass: "sm:bg-jigsaw-soft sm:text-jigsaw-ink" },
  { id: "slide", href: "/slide", nameKey: "home.playSlide", descriptionKey: "home.slideDescription", tags: ["visual", "logic", "quick"], Thumb: SlideThumb, thumbClass: "bg-slide", tagClass: "sm:bg-slide-soft sm:text-slide-ink" },
  { id: "tetris", href: "/falling-blocks", nameKey: "home.playTetris", descriptionKey: "home.tetrisDescription", tags: ["arcade", "reflex"], Thumb: TetrisThumb, thumbClass: "bg-tetris", tagClass: "sm:bg-tetris-soft sm:text-tetris-ink" },
  { id: "boxes", href: "/boxes", nameKey: "home.playBoxes", descriptionKey: "home.boxesDescription", tags: ["visual", "logic"], Thumb: BoxesThumb, thumbClass: "bg-boxes", tagClass: "sm:bg-boxes-soft sm:text-boxes-ink" },
  { id: "bottles", href: "/bottles", nameKey: "bottles.title", descriptionKey: "bottles.card.description", tags: ["visual", "logic", "quick"], Thumb: BottlesThumb, thumbClass: "bg-bottles", tagClass: "sm:bg-bottles-soft sm:text-bottles-ink" },
  { id: "memory", href: "/memory", nameKey: "memory.title", descriptionKey: "memory.card.description", tags: ["cards", "logic", "quick"], Thumb: MemoryThumb, thumbClass: "bg-memory", tagClass: "sm:bg-memory-soft sm:text-memory-ink" },
  { id: "2048", href: "/2048", nameKey: "home.play2048", descriptionKey: "home.game2048Description", tags: ["numbers", "logic"], Thumb: Game2048Thumb, thumbClass: "bg-game2048", tagClass: "sm:bg-game2048-soft sm:text-game2048-ink" },
  { id: "wordsearch", href: "/wordsearch", nameKey: "home.playWordsearch", descriptionKey: "home.wordsearchDescription", tags: ["words", "logic"], Thumb: WordsearchThumb, thumbClass: "bg-wordsearch", tagClass: "sm:bg-wordsearch-soft sm:text-wordsearch-ink" },
  { id: "secret-word", href: "/secret-word", nameKey: "secretWord.title", descriptionKey: "secretWord.card.description", tags: ["words", "logic", "daily", "quick"], Thumb: SecretWordThumb, thumbClass: "bg-secretWord", tagClass: "sm:bg-secretWord-soft sm:text-secretWord-ink" },
  { id: "crossword", href: "/crossword", nameKey: "crossword.title", descriptionKey: "crossword.card.description", tags: ["words", "logic", "daily"], Thumb: CrosswordThumb, thumbClass: "bg-crossword", tagClass: "sm:bg-crossword-soft sm:text-crossword-ink" },
  { id: "ligue4", href: "/four-in-a-row", nameKey: "ligue4.title", descriptionKey: "ligue4.card.description", tags: ["board", "logic", "twoPlayers", "quick"], Thumb: Ligue4Thumb, thumbClass: "bg-ligue4", tagClass: "sm:bg-ligue4-soft sm:text-ligue4-ink" },
  { id: "ludo", href: "/ludo", nameKey: "ludo.title", descriptionKey: "ludo.card.description", tags: ["board", "twoPlayers"], Thumb: LudoThumb, thumbClass: "bg-ludo", tagClass: "sm:bg-ludo-soft sm:text-ludo-ink" },
  { id: "naval", href: "/naval", nameKey: "naval.title", descriptionKey: "naval.card.description", tags: ["board", "logic", "quick"], Thumb: NavalThumb, thumbClass: "bg-naval", tagClass: "sm:bg-naval-soft sm:text-naval-ink" },
  { id: "poker", href: "/poker", nameKey: "poker.title", descriptionKey: "poker.card.description", tags: ["cards", "logic"], Thumb: PokerThumb, thumbClass: "bg-poker", tagClass: "sm:bg-poker-soft sm:text-poker-ink" },
  { id: "minesweeper", href: "/minesweeper", nameKey: "home.playMinesweeper", descriptionKey: "home.minesweeperDescription", tags: ["visual", "logic", "quick"], Thumb: MinesweeperThumb, thumbClass: "bg-minesweeper", tagClass: "sm:bg-minesweeper-soft sm:text-minesweeper-ink" },
  { id: "paddle", href: "/paddle", nameKey: "home.playPaddle", descriptionKey: "home.paddleDescription", tags: ["arcade", "reflex", "twoPlayers", "quick"], Thumb: PaddleThumb, thumbClass: "bg-paddle", tagClass: "sm:bg-paddle-soft sm:text-paddle-ink" },
  { id: "senha", href: "/senha", nameKey: "home.playSenha", descriptionKey: "home.senhaDescription", tags: ["visual", "logic", "quick"], Thumb: SenhaThumb, thumbClass: "bg-senha", tagClass: "sm:bg-senha-soft sm:text-senha-ink" },
  { id: "takuzu", href: "/takuzu", nameKey: "takuzu.home.name", descriptionKey: "takuzu.home.description", tags: ["numbers", "logic"], Thumb: TakuzuThumb, thumbClass: "bg-takuzu", tagClass: "sm:bg-takuzu-soft sm:text-takuzu-ink" },
  { id: "lights", href: "/lights", nameKey: "home.playLights", descriptionKey: "home.lightsDescription", tags: ["visual", "logic", "quick"], Thumb: LightsThumb, thumbClass: "bg-lights", tagClass: "sm:bg-lights-soft sm:text-lights-ink" },
  { id: "solitaire", href: "/solitaire", nameKey: "home.playSolitaire", descriptionKey: "home.solitaireDescription", tags: ["cards", "logic"], Thumb: SolitaireThumb, thumbClass: "bg-solitaire", tagClass: "sm:bg-solitaire-soft sm:text-solitaire-ink" },
  { id: "freecell", href: "/freecell", nameKey: "freecell.title", descriptionKey: "freecell.card.description", tags: ["cards", "logic"], Thumb: FreecellThumb, thumbClass: "bg-freecell", tagClass: "sm:bg-freecell-soft sm:text-freecell-ink" },
  { id: "buraco", href: "/buraco", nameKey: "buraco.title", descriptionKey: "buraco.card.description", tags: ["cards", "logic"], Thumb: BuracoThumb, thumbClass: "bg-buraco", tagClass: "sm:bg-buraco-soft sm:text-buraco-ink" },
  { id: "blackjack", href: "/blackjack", nameKey: "blackjack.title", descriptionKey: "blackjack.card.description", tags: ["cards", "logic", "quick"], Thumb: BlackjackThumb, thumbClass: "bg-blackjack", tagClass: "sm:bg-blackjack-soft sm:text-blackjack-ink" },
  { id: "nonogram", href: "/nonogram", nameKey: "home.playNonogram", descriptionKey: "home.nonogramDescription", tags: ["visual", "logic", "daily"], Thumb: NonogramThumb, thumbClass: "bg-nonogram", tagClass: "sm:bg-nonogram-soft sm:text-nonogram-ink" },
  { id: "logic-grid", href: "/logic-grid", nameKey: "logicGrid.title", descriptionKey: "logicGrid.card.description", tags: ["logic", "daily"], Thumb: LogicGridThumb, thumbClass: "bg-logicGrid", tagClass: "sm:bg-logicGrid-soft sm:text-logicGrid-ink" },
  { id: "reversi", href: "/reversi", nameKey: "home.playReversi", descriptionKey: "home.reversiDescription", tags: ["board", "logic", "twoPlayers"], Thumb: ReversiThumb, thumbClass: "bg-reversi", tagClass: "sm:bg-reversi-soft sm:text-reversi-ink" },
  { id: "calcudoku", href: "/calcudoku", nameKey: "home.playCalcudoku", descriptionKey: "home.calcudokuDescription", tags: ["numbers", "logic"], Thumb: CalcudokuThumb, thumbClass: "bg-calcudoku", tagClass: "sm:bg-calcudoku-soft sm:text-calcudoku-ink" },
  { id: "meteoros", href: "/meteoros", nameKey: "meteoros.title", descriptionKey: "meteoros.homeDescription", tags: ["arcade", "reflex", "quick"], Thumb: MeteorosThumb, thumbClass: "bg-meteoros", tagClass: "sm:bg-meteoros-soft sm:text-meteoros-ink" },
  { id: "popcorn", href: "/popcorn", nameKey: "popcorn.title", descriptionKey: "popcorn.card.description", tags: ["arcade", "reflex", "quick"], Thumb: PopcornThumb, thumbClass: "bg-popcorn-soft", tagClass: "sm:bg-popcorn-soft sm:text-popcorn-ink" },
  { id: "flood", href: "/flood", nameKey: "home.playFlood", descriptionKey: "home.floodDescription", tags: ["visual", "logic", "quick"], Thumb: FloodThumb, thumbClass: "bg-flood", tagClass: "sm:bg-flood-soft sm:text-flood-ink" },
  { id: "breakout", href: "/breakout", nameKey: "home.playBreakout", descriptionKey: "home.breakoutDescription", tags: ["arcade", "reflex"], Thumb: BreakoutThumb, thumbClass: "bg-breakout", tagClass: "sm:bg-breakout-soft sm:text-breakout-ink" },
  { id: "kakuro", href: "/kakuro", nameKey: "kakuro.title", descriptionKey: "kakuro.homeDescription", tags: ["numbers", "logic"], Thumb: KakuroThumb, thumbClass: "bg-kakuro", tagClass: "sm:bg-kakuro-soft sm:text-kakuro-ink" },
  { id: "mahjong", href: "/mahjong", nameKey: "mahjong.title", descriptionKey: "mahjong.homeDescription", tags: ["cards", "logic"], Thumb: MahjongThumb, thumbClass: "bg-mahjong", tagClass: "sm:bg-mahjong-soft sm:text-mahjong-ink" },
];

const GAMES = ALL_GAMES.filter((game) => !isHiddenGame(game.href));

const TAG_LABEL: Record<Tag, string> = {
  logic: "home.filterLogic",
  reflex: "home.filterReflex",
  numbers: "home.filterNumbers",
  words: "home.filterWords",
  cards: "home.filterCards",
  board: "home.filterBoard",
  arcade: "home.filterArcade",
  visual: "home.filterVisual",
  twoPlayers: "home.filterTwoPlayers",
  daily: "home.filterDaily",
  quick: "home.filterQuick",
};

const FILTER_ORDER: Filter[] = ["all", "favorites", "logic", "reflex", "numbers", "words", "cards", "board", "arcade", "visual", "twoPlayers", "daily", "quick"];

const FILTER_LABEL = (filter: Filter) =>
  filter === "all" ? "home.filterAll" : filter === "favorites" ? "home.filterFavorites" : TAG_LABEL[filter];

function readFavorites(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(FAVORITES_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M12 3.2l2.7 5.5 6 .9-4.35 4.25 1.03 6-5.38-2.83-5.38 2.83 1.03-6L3.3 9.6l6-.9L12 3.2z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GamesSection() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<Filter>("all");
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(readFavorites());
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Storage can be unavailable (private mode); favorites then last only for this visit.
      }
      return next;
    });
  };

  const matches = (game: Game, value: Filter) =>
    value === "all" || (value === "favorites" ? favorites.includes(game.id) : game.tags.includes(value));
  const filters = FILTER_ORDER.map((value) => ({ value, labelKey: FILTER_LABEL(value), count: GAMES.filter((game) => matches(game, value)).length }))
    .filter((option) => option.count > 0 || option.value === "favorites");
  const visible = GAMES.filter((game) => matches(game, filter));

  return (
    <section
      id="jogos"
      aria-labelledby="jogos-title"
      className="flex w-full scroll-mt-24 flex-col gap-4 pb-12 sm:gap-6 md:pb-16"
    >
      <div className="flex flex-col gap-3">
        <h2 id="jogos-title" className="font-display text-2xl font-extrabold tracking-[-0.01em] text-ink md:text-4xl">
          {t("home.gamesTitle")}
        </h2>
        <div
          role="group"
          aria-label={t("home.filterLabel")}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {filters.map((option) => {
            const active = option.value === filter;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option.value)}
                className={`inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition ${
                  active ? "bg-ink text-white" : "border border-line-strong bg-surface text-ink hover:border-ink"
                }`}
              >
                {t(option.labelKey)}
                <span className={`text-xs font-bold ${active ? "text-white/70" : "text-subtle"}`}>{option.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {visible.map(({ id, href, nameKey, descriptionKey, tags, Thumb, thumbClass, tagClass }) => (
          <li key={id} className="relative flex">
            <Link
              href={href}
              className="group flex w-full flex-col overflow-hidden rounded-[18px] border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-card sm:rounded-[20px]"
            >
              <span className={`flex h-24 items-center justify-center sm:h-[170px] ${thumbClass}`}>
                <Thumb />
              </span>
              <div className="flex flex-1 flex-col gap-0.5 px-3.5 pb-3.5 pt-3 sm:gap-2 sm:px-5 sm:pb-5 sm:pt-[18px]">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-2 sm:gap-y-1">
                  <h3 className="min-w-0 break-words font-display text-lg font-extrabold text-ink sm:text-[22px]">{t(nameKey)}</h3>
                  <span className={`shrink-0 self-start rounded-md text-[13px] text-subtle sm:self-auto sm:px-2 sm:py-1 sm:text-xs sm:font-bold ${tagClass}`}>
                    {t(TAG_LABEL[tags[0]])}
                  </span>
                </div>
                <span className="hidden text-[15px] leading-normal text-muted sm:block">{t(descriptionKey)}</span>
                <span className="mt-1.5 hidden text-[15px] font-bold text-ink group-hover:text-ink-soft sm:block">
                  {t("home.playCta")} <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
            <button
              type="button"
              aria-pressed={favorites.includes(id)}
              aria-label={t(favorites.includes(id) ? "home.removeFavorite" : "home.addFavorite").replace("{game}", t(nameKey))}
              title={t(favorites.includes(id) ? "home.removeFavorite" : "home.addFavorite").replace("{game}", t(nameKey))}
              onClick={() => toggleFavorite(id)}
              className={`absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-105 sm:right-3 sm:top-3 ${
                favorites.includes(id) ? "text-amber-500" : "text-ink/60 hover:text-ink"
              }`}
            >
              <StarIcon filled={favorites.includes(id)} />
            </button>
          </li>
        ))}
      </ul>
      {filter === "favorites" && visible.length === 0 ? (
        <p className="rounded-[18px] border border-dashed border-line-strong bg-surface px-5 py-8 text-center text-[15px] text-muted">
          {t("home.favoritesEmpty")}
        </p>
      ) : null}
    </section>
  );
}
