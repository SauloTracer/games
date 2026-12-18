"use client";

import { LocalizedLink as Link } from "@/components/localized-link";
import { useState, type ComponentType } from "react";
import { useLanguage } from "@/components/language-provider";
import { BoxesThumb, CalcudokuThumb, FloodThumb, LightsThumb, MahjongThumb, MinesweeperThumb, NonogramThumb, SlideThumb, SnakeThumb, SolitaireThumb, SudokuThumb, TetrisThumb, WordsearchThumb } from "@/components/home/game-thumbs";
import { MemoryThumb } from "@/components/memory/components/memory-thumb";
import { Game2048Thumb } from "@/components/2048/components/game-2048-thumb";
import { Ligue4Thumb } from "@/components/ligue4/components/ligue4-thumb";
import { PaddleThumb } from "@/components/paddle/components/paddle-thumb";
import { SenhaThumb } from "@/components/senha/components/senha-thumb";
import { TakuzuThumb } from "@/components/takuzu/components/takuzu-thumb";
import { ReversiThumb } from "@/components/reversi/components/reversi-thumb";
import { MeteorosThumb } from "@/components/meteoros/components/meteoros-thumb";
import { BreakoutThumb } from "@/components/breakout/components/breakout-thumb";
import { KakuroThumb } from "@/components/kakuro/components/kakuro-thumb";
import { DiagonalSudokuThumb, KillerSudokuThumb } from "@/components/sudoku-variants/components/thumbs";

// A game can carry several tags. The first one is the main category shown on its card.
type Tag = "logic" | "reflex" | "numbers" | "words" | "cards" | "board" | "arcade" | "visual" | "twoPlayers" | "daily" | "quick";
type Filter = "all" | Tag;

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

const GAMES: Game[] = [
  { id: "sudoku", href: "/sudoku", nameKey: "home.play", descriptionKey: "home.sudokuDescription", tags: ["numbers", "logic", "daily"], Thumb: SudokuThumb, thumbClass: "bg-sudoku", tagClass: "sm:bg-sudoku-soft sm:text-sudoku-ink" },
  { id: "killer-sudoku", href: "/killer-sudoku", nameKey: "killerSudoku.title", descriptionKey: "killerSudoku.homeDescription", tags: ["numbers", "logic"], Thumb: KillerSudokuThumb, thumbClass: "bg-killerSudoku", tagClass: "sm:bg-killerSudoku-soft sm:text-killerSudoku-ink" },
  { id: "sudoku-diagonal", href: "/sudoku-diagonal", nameKey: "diagonalSudoku.title", descriptionKey: "diagonalSudoku.homeDescription", tags: ["numbers", "logic"], Thumb: DiagonalSudokuThumb, thumbClass: "bg-diagonalSudoku", tagClass: "sm:bg-diagonalSudoku-soft sm:text-diagonalSudoku-ink" },
  { id: "snake", href: "/snake", nameKey: "home.playSnake", descriptionKey: "home.snakeDescription", tags: ["arcade", "reflex", "quick"], Thumb: SnakeThumb, thumbClass: "bg-snake", tagClass: "sm:bg-snake-soft sm:text-snake-ink" },
  { id: "slide", href: "/slide", nameKey: "home.playSlide", descriptionKey: "home.slideDescription", tags: ["visual", "logic", "quick"], Thumb: SlideThumb, thumbClass: "bg-slide", tagClass: "sm:bg-slide-soft sm:text-slide-ink" },
  { id: "tetris", href: "/tetris", nameKey: "home.playTetris", descriptionKey: "home.tetrisDescription", tags: ["arcade", "reflex"], Thumb: TetrisThumb, thumbClass: "bg-tetris", tagClass: "sm:bg-tetris-soft sm:text-tetris-ink" },
  { id: "boxes", href: "/boxes", nameKey: "home.playBoxes", descriptionKey: "home.boxesDescription", tags: ["visual", "logic"], Thumb: BoxesThumb, thumbClass: "bg-boxes", tagClass: "sm:bg-boxes-soft sm:text-boxes-ink" },
  { id: "memory", href: "/memory", nameKey: "memory.title", descriptionKey: "memory.card.description", tags: ["cards", "logic", "quick"], Thumb: MemoryThumb, thumbClass: "bg-memory", tagClass: "sm:bg-memory-soft sm:text-memory-ink" },
  { id: "2048", href: "/2048", nameKey: "home.play2048", descriptionKey: "home.game2048Description", tags: ["numbers", "logic"], Thumb: Game2048Thumb, thumbClass: "bg-game2048", tagClass: "sm:bg-game2048-soft sm:text-game2048-ink" },
  { id: "wordsearch", href: "/wordsearch", nameKey: "home.playWordsearch", descriptionKey: "home.wordsearchDescription", tags: ["words", "logic"], Thumb: WordsearchThumb, thumbClass: "bg-wordsearch", tagClass: "sm:bg-wordsearch-soft sm:text-wordsearch-ink" },
  { id: "ligue4", href: "/ligue4", nameKey: "ligue4.title", descriptionKey: "ligue4.card.description", tags: ["board", "logic", "twoPlayers", "quick"], Thumb: Ligue4Thumb, thumbClass: "bg-ligue4", tagClass: "sm:bg-ligue4-soft sm:text-ligue4-ink" },
  { id: "minesweeper", href: "/minesweeper", nameKey: "home.playMinesweeper", descriptionKey: "home.minesweeperDescription", tags: ["visual", "logic", "quick"], Thumb: MinesweeperThumb, thumbClass: "bg-minesweeper", tagClass: "sm:bg-minesweeper-soft sm:text-minesweeper-ink" },
  { id: "paddle", href: "/paddle", nameKey: "home.playPaddle", descriptionKey: "home.paddleDescription", tags: ["arcade", "reflex", "twoPlayers", "quick"], Thumb: PaddleThumb, thumbClass: "bg-paddle", tagClass: "sm:bg-paddle-soft sm:text-paddle-ink" },
  { id: "senha", href: "/senha", nameKey: "home.playSenha", descriptionKey: "home.senhaDescription", tags: ["visual", "logic", "quick"], Thumb: SenhaThumb, thumbClass: "bg-senha", tagClass: "sm:bg-senha-soft sm:text-senha-ink" },
  { id: "takuzu", href: "/takuzu", nameKey: "takuzu.home.name", descriptionKey: "takuzu.home.description", tags: ["numbers", "logic"], Thumb: TakuzuThumb, thumbClass: "bg-takuzu", tagClass: "sm:bg-takuzu-soft sm:text-takuzu-ink" },
  { id: "lights", href: "/lights", nameKey: "home.playLights", descriptionKey: "home.lightsDescription", tags: ["visual", "logic", "quick"], Thumb: LightsThumb, thumbClass: "bg-lights", tagClass: "sm:bg-lights-soft sm:text-lights-ink" },
  { id: "solitaire", href: "/solitaire", nameKey: "home.playSolitaire", descriptionKey: "home.solitaireDescription", tags: ["cards", "logic"], Thumb: SolitaireThumb, thumbClass: "bg-solitaire", tagClass: "sm:bg-solitaire-soft sm:text-solitaire-ink" },
  { id: "nonogram", href: "/nonogram", nameKey: "home.playNonogram", descriptionKey: "home.nonogramDescription", tags: ["visual", "logic", "daily"], Thumb: NonogramThumb, thumbClass: "bg-nonogram", tagClass: "sm:bg-nonogram-soft sm:text-nonogram-ink" },
  { id: "reversi", href: "/reversi", nameKey: "home.playReversi", descriptionKey: "home.reversiDescription", tags: ["board", "logic", "twoPlayers"], Thumb: ReversiThumb, thumbClass: "bg-reversi", tagClass: "sm:bg-reversi-soft sm:text-reversi-ink" },
  { id: "calcudoku", href: "/calcudoku", nameKey: "home.playCalcudoku", descriptionKey: "home.calcudokuDescription", tags: ["numbers", "logic"], Thumb: CalcudokuThumb, thumbClass: "bg-calcudoku", tagClass: "sm:bg-calcudoku-soft sm:text-calcudoku-ink" },
  { id: "meteoros", href: "/meteoros", nameKey: "meteoros.title", descriptionKey: "meteoros.homeDescription", tags: ["arcade", "reflex", "quick"], Thumb: MeteorosThumb, thumbClass: "bg-meteoros", tagClass: "sm:bg-meteoros-soft sm:text-meteoros-ink" },
  { id: "flood", href: "/flood", nameKey: "home.playFlood", descriptionKey: "home.floodDescription", tags: ["visual", "logic", "quick"], Thumb: FloodThumb, thumbClass: "bg-flood", tagClass: "sm:bg-flood-soft sm:text-flood-ink" },
  { id: "breakout", href: "/breakout", nameKey: "home.playBreakout", descriptionKey: "home.breakoutDescription", tags: ["arcade", "reflex"], Thumb: BreakoutThumb, thumbClass: "bg-breakout", tagClass: "sm:bg-breakout-soft sm:text-breakout-ink" },
  { id: "kakuro", href: "/kakuro", nameKey: "kakuro.title", descriptionKey: "kakuro.homeDescription", tags: ["numbers", "logic"], Thumb: KakuroThumb, thumbClass: "bg-kakuro", tagClass: "sm:bg-kakuro-soft sm:text-kakuro-ink" },
  { id: "mahjong", href: "/mahjong", nameKey: "mahjong.title", descriptionKey: "mahjong.homeDescription", tags: ["cards", "logic"], Thumb: MahjongThumb, thumbClass: "bg-mahjong", tagClass: "sm:bg-mahjong-soft sm:text-mahjong-ink" },
];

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

const FILTER_ORDER: Filter[] = ["all", "logic", "reflex", "numbers", "words", "cards", "board", "arcade", "visual", "twoPlayers", "daily", "quick"];

const countFor = (filter: Filter) => (filter === "all" ? GAMES.length : GAMES.filter((game) => game.tags.includes(filter)).length);

const FILTERS: Array<{ value: Filter; labelKey: string; count: number }> = FILTER_ORDER.map((value) => ({
  value,
  labelKey: value === "all" ? "home.filterAll" : TAG_LABEL[value],
  count: countFor(value),
})).filter((option) => option.count > 0);

export function GamesSection() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<Filter>("all");
  const visible = GAMES.filter((game) => filter === "all" || game.tags.includes(filter));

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
          {FILTERS.map((option) => {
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
          <li key={id} className="flex">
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
          </li>
        ))}
      </ul>
    </section>
  );
}
