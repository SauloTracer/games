"use client";

import { LocalizedLink as Link } from "@/components/localized-link";
import { ArrowRight, CircleHelp, Maximize, Minimize, Settings } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AdCard } from "@/components/ad-card";
import { useLanguage } from "@/components/language-provider";
import { PlaygamaSlot } from "@/components/playgama-slot";
import { useFullscreen, type Fullscreen } from "@/components/use-fullscreen";
import { pickRandomAds } from "@/lib/ads";
import { getArticle } from "@/lib/articles";
import type { AdItem } from "@/lib/types";

/**
 * Peças compartilhadas do layout das páginas de jogo (Sudoku, Snake, Quebra-cabeça deslizante, Blocos em queda, 2048).
 * Só cuidam de estrutura e estilo; a lógica de cada jogo continua no próprio componente.
 *
 * `ns` é o namespace de i18n do jogo ("sudoku", "snake", "slide", "tetris"); cada um tem
 * um objeto `layout` com os textos destas peças.
 */
export type GameNamespace = "sudoku" | "snake" | "slide" | "tetris" | "boxes" | "memory" | "2048" | "wordsearch" | "ligue4" | "minesweeper" | "paddle" | "senha" | "takuzu" | "lights" | "solitaire" | "nonogram" | "reversi" | "calcudoku" | "meteoros" | "flood" | "breakout" | "kakuro" | "mahjong" | "ludo" | "poker" | "buraco" | "blackjack" | "freecell" | "naval" | "bottles" | "secretWord" | "logicGrid" | "crossword" | "popcorn" | "jigsaw" | "killerSudoku" | "diagonalSudoku";

const accentTag: Record<GameNamespace, string> = {
  sudoku: "bg-sudoku text-ink",
  killerSudoku: "bg-killerSudoku text-ink",
  diagonalSudoku: "bg-diagonalSudoku text-ink",
  snake: "bg-snake text-ink",
  slide: "bg-slide text-ink",
  tetris: "bg-tetris text-ink",
  boxes: "bg-boxes text-ink",
  memory: "bg-memory text-ink",
  "2048": "bg-game2048 text-white",
  wordsearch: "bg-wordsearch text-white",
  ligue4: "bg-ligue4 text-white",
  minesweeper: "bg-minesweeper text-white",
  paddle: "bg-paddle text-ink",
  senha: "bg-senha text-ink",
  takuzu: "bg-takuzu text-ink",
  lights: "bg-lights text-ink",
  solitaire: "bg-solitaire text-ink",
  nonogram: "bg-nonogram text-ink",
  reversi: "bg-reversi text-white",
  calcudoku: "bg-calcudoku text-ink",
  meteoros: "bg-meteoros text-ink",
  flood: "bg-flood text-ink",
  breakout: "bg-breakout text-ink",
  kakuro: "bg-kakuro text-ink",
  mahjong: "bg-mahjong text-ink",
  ludo: "bg-ludo text-ink",
  poker: "bg-poker text-white",
  buraco: "bg-buraco text-white",
  blackjack: "bg-blackjack text-white",
  freecell: "bg-freecell text-white",
  naval: "bg-naval text-white",
  bottles: "bg-bottles text-white",
  secretWord: "bg-secretWord text-white",
  logicGrid: "bg-logicGrid text-ink",
  crossword: "bg-crossword text-ink",
  popcorn: "bg-popcorn text-white",
  jigsaw: "bg-jigsaw text-ink",
};

const FullscreenContext = createContext<Fullscreen>({ active: false, enter: () => {}, exit: () => {} });

/** Estado do modo tela cheia da página de jogo (ligado pelo botão do GameHeader, desenhado pelo GameBody). */
export function useGameFullscreen() {
  return useContext(FullscreenContext);
}

export function GamePage({ children }: { children: ReactNode }) {
  const fullscreen = useFullscreen();
  return (
    <FullscreenContext.Provider value={fullscreen}>
      <div className="flex w-full flex-col gap-4 pb-16 pt-1 min-[900px]:gap-7 min-[900px]:pt-2">{children}</div>
    </FullscreenContext.Provider>
  );
}

/**
 * Renderiza modais/overlays de tela cheia direto no <body>, para que nenhum ancestral
 * (transform, filter, overflow...) os prenda dentro do contêiner do jogo.
 */
export function BodyPortal({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted ? createPortal(children, document.body) : null;
}

export function GameHeader({ ns, title, children }: { ns: GameNamespace; title: string; children?: ReactNode }) {
  const { t } = useLanguage();
  const { enter } = useGameFullscreen();

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="flex flex-col gap-1">
        <nav aria-label={t(`${ns}.layout.breadcrumb`)} className="text-[13px] text-subtle max-[899px]:hidden">
          <Link href="/#jogos" className="text-subtle underline-offset-2 hover:text-ink-soft hover:underline">
            {t(`${ns}.layout.games`)}
          </Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{title}</span>
        </nav>
        <h1 className="font-display text-[32px] font-extrabold leading-tight tracking-[-0.01em] text-ink md:text-[40px]">
          {title}
        </h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {/* Só em telas de toque, onde deslizar o dedo no jogo pode rolar a página. */}
        <button
          type="button"
          onClick={enter}
          className="hidden h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-[13px] font-semibold text-ink [@media(pointer:coarse)]:inline-flex"
        >
          <Maximize size={18} aria-hidden="true" />
          {t("chrome.fullscreen")}
        </button>
      </div>
    </div>
  );
}

/** Seletor segmentado (ex.: Resposta/Candidatos no Sudoku). */
export function Segmented({
  label,
  options,
}: {
  label: string;
  options: { key: string; label: string; active: boolean; onClick: () => void }[];
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-xl border border-line bg-surface p-1">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={option.active}
          onClick={option.onClick}
          className={`h-11 rounded-[9px] px-4 text-sm font-semibold transition ${
            option.active ? "bg-ink text-white" : "bg-transparent text-ink hover:bg-chip"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Etiqueta informativa na cor do jogo. */
export function GameTag({ ns, children, muted = false }: { ns: GameNamespace; children: ReactNode; muted?: boolean }) {
  const tone: Record<GameNamespace, string> = {
    sudoku: "bg-sudoku-soft text-sudoku-ink",
    killerSudoku: "bg-killerSudoku-soft text-killerSudoku-ink",
    diagonalSudoku: "bg-diagonalSudoku-soft text-diagonalSudoku-ink",
    snake: "bg-snake-soft text-snake-ink",
    slide: "bg-slide-soft text-slide-ink",
    tetris: "bg-tetris-soft text-tetris-ink",
    boxes: "bg-boxes-soft text-boxes-ink",
    memory: "bg-memory-soft text-memory-ink",
    "2048": "bg-game2048-soft text-game2048-ink",
    wordsearch: "bg-wordsearch-soft text-wordsearch-ink",
    ligue4: "bg-ligue4-soft text-ligue4-ink",
    minesweeper: "bg-minesweeper-soft text-minesweeper-ink",
    paddle: "bg-paddle-soft text-paddle-ink",
    senha: "bg-senha-soft text-senha-ink",
    takuzu: "bg-takuzu-soft text-takuzu-ink",
    lights: "bg-lights-soft text-lights-ink",
    solitaire: "bg-solitaire-soft text-solitaire-ink",
    nonogram: "bg-nonogram-soft text-nonogram-ink",
    reversi: "bg-reversi-soft text-reversi-ink",
    calcudoku: "bg-calcudoku-soft text-calcudoku-ink",
    meteoros: "bg-meteoros-soft text-meteoros-ink",
    flood: "bg-flood-soft text-flood-ink",
    breakout: "bg-breakout-soft text-breakout-ink",
    kakuro: "bg-kakuro-soft text-kakuro-ink",
    mahjong: "bg-mahjong-soft text-mahjong-ink",
    ludo: "bg-ludo-soft text-ludo-ink",
    poker: "bg-poker-soft text-poker-ink",
    buraco: "bg-buraco-soft text-buraco-ink",
    blackjack: "bg-blackjack-soft text-blackjack-ink",
    freecell: "bg-freecell-soft text-freecell-ink",
    naval: "bg-naval-soft text-naval-ink",
    bottles: "bg-bottles-soft text-bottles-ink",
    secretWord: "bg-secretWord-soft text-secretWord-ink",
    logicGrid: "bg-logicGrid-soft text-logicGrid-ink",
    crossword: "bg-crossword-soft text-crossword-ink",
    popcorn: "bg-popcorn-soft text-popcorn-ink",
    jigsaw: "bg-jigsaw-soft text-jigsaw-ink",
  };
  return (
    <span
      className={`inline-flex h-9 items-center rounded-lg px-3 text-[13px] font-semibold ${
        muted ? "border border-line bg-surface text-muted" : tone[ns]
      }`}
    >
      {children}
    </span>
  );
}

/** Largura a partir da qual tabuleiro e painel ficam lado a lado (precisa bater com `min-[900px]:` abaixo). */
const SIDE_BY_SIDE_QUERY = "(min-width: 900px)";
const MAX_FILLER_ADS = 10;

/** Altura do AdCard (imagem 72px + padding + borda); usada para reservar o espaço do 1º cartão. */
const AD_CARD_HEIGHT = 98;
/** Tempo em que a contagem acompanha o layout se acomodando (fontes, tabuleiro carregado). */
const AD_SETTLE_MS = 2500;

// Em pé: tabuleiro em cima e painel embaixo. Deitado: lado a lado, com a largura do tabuleiro
// limitada à altura da tela para os tabuleiros quadrados caberem inteiros.
const FULL_GRID =
  "fixed inset-0 z-[45] flex flex-col bg-ground pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] landscape:flex-row";
const FULL_BOARD =
  "relative flex min-w-0 max-h-[calc(100%-130px)] shrink-0 justify-center overflow-y-auto overflow-x-hidden overscroll-contain border-b border-line bg-surface p-2 landscape:max-h-none landscape:px-[max(8px,calc((100vw-300px-100dvh)/2))] landscape:flex-1 landscape:border-b-0 landscape:border-r";
const FULL_PANEL =
  "flex min-h-0 min-w-0 flex-1 flex-col gap-2 pt-2 landscape:w-[300px] landscape:flex-none";

/** O toque começou num controle deslizante ou dentro de algo que tem o que rolar? */
function canScrollFrom(target: EventTarget | null, root: HTMLElement) {
  for (let el = target instanceof Element ? target : null; el; el = el.parentElement) {
    if (el instanceof HTMLInputElement) return true;
    const { overflowX, overflowY } = window.getComputedStyle(el);
    if (/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight) return true;
    if (/auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth) return true;
    if (el === root) return false;
  }
  return false;
}

/**
 * Corpo da página de jogo.
 * - Lado a lado (≥900px): à esquerda o tabuleiro e, embaixo dele, `below` (instruções etc.);
 *   à direita o painel. Se o painel ficar mais curto que a coluna da esquerda, completa com
 *   recomendações (afiliados) até chegar perto da mesma altura.
 * - Empilhado (celular): tabuleiro, painel, uma recomendação e depois `below`.
 *
 * A quantidade de recomendações só é recalculada enquanto a página se acomoda e quando a
 * janela muda de tamanho — nunca por mudanças do jogo — para os cartões não aparecerem ou
 * sumirem no meio de uma partida. O espaço do primeiro cartão é reservado desde o SSR.
 *
 * Em tela cheia o mesmo bloco cobre a página inteira, sem anúncios nem `below`: o tabuleiro
 * fica parado e só o painel rola, dentro do próprio espaço. Os elementos são os mesmos nos
 * dois modos, para o jogo não perder o estado ao entrar ou sair.
 */
export function GameBody({ board, panel, below }: { board: ReactNode; panel: ReactNode; below?: ReactNode }) {
  const { t } = useLanguage();
  const { active: full, exit } = useGameFullscreen();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const exitRef = useRef<HTMLButtonElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const belowRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [adPool, setAdPool] = useState<AdItem[]>([]);
  const [adCount, setAdCount] = useState(1);

  // Sorteio no cliente, depois do mount, para não divergir da hidratação.
  useEffect(() => {
    setAdPool(pickRandomAds(1 + MAX_FILLER_ADS));
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    const boardEl = boardRef.current;
    const panelEl = panelRef.current;
    if (!grid || !boardEl || !panelEl || !adPool.length) {
      return;
    }
    const media = window.matchMedia(SIDE_BY_SIDE_QUERY);

    const update = () => {
      if (!media.matches) {
        setAdCount(1);
        return;
      }
      const styles = window.getComputedStyle(grid);
      const rowGap = Number.parseFloat(styles.rowGap) || 0;
      const asideGap = 16;
      const belowEl = belowRef.current;
      const mainHeight = boardEl.offsetHeight + (belowEl ? rowGap + belowEl.offsetHeight : 0);
      const free = mainHeight - panelEl.offsetHeight;
      // Cada recomendação ocupa a própria altura mais o espaçamento que vem antes dela.
      const fits = Math.max(1, Math.floor(free / (AD_CARD_HEIGHT + asideGap)));
      setAdCount(Math.min(fits, adPool.length));
    };

    update();

    // Enquanto a página se acomoda, acompanha as mudanças de altura; depois para.
    const observer = new ResizeObserver(update);
    observer.observe(boardEl);
    observer.observe(panelEl);
    if (belowRef.current) {
      observer.observe(belowRef.current);
    }
    const settleTimer = window.setTimeout(() => observer.disconnect(), AD_SETTLE_MS);

    // Depois disso, só a janela (com debounce) ou a troca de breakpoint recalculam.
    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(update, 200);
    };
    window.addEventListener("resize", onResize);
    media.addEventListener("change", update);

    return () => {
      observer.disconnect();
      window.clearTimeout(settleTimer);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      media.removeEventListener("change", update);
    };
  }, [adPool]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!full || !grid) return;
    exitRef.current?.focus({ preventScroll: true });
    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 1 && event.cancelable && !canScrollFrom(event.target, grid)) {
        event.preventDefault();
      }
    };
    grid.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => grid.removeEventListener("touchmove", onTouchMove);
  }, [full]);

  return (
    // Ordem no DOM (e no celular): tabuleiro, painel, below. Lado a lado, o painel ocupa as
    // duas linhas da coluna direita e a segunda linha (1fr) absorve a sobra, então `below`
    // fica colado embaixo do tabuleiro.
    <div
      ref={gridRef}
      data-fullscreen={full ? "" : undefined}
      className={full ? FULL_GRID : "grid grid-cols-1 items-start gap-4 min-[900px]:grid-cols-[minmax(0,1fr)_300px] min-[900px]:grid-rows-[auto_1fr] min-[900px]:gap-7"}
    >
      <div
        ref={boardRef}
        className={full ? FULL_BOARD : "relative flex min-w-0 justify-center rounded-[20px] border border-line bg-surface p-3 sm:p-6 min-[900px]:col-start-1 min-[900px]:row-start-1"}
      >
        {board}
      </div>

      <aside className={full ? FULL_PANEL : "flex min-w-0 flex-col gap-4 min-[900px]:col-start-2 min-[900px]:row-span-2 min-[900px]:row-start-1"}>
        {full ? (
          <button
            ref={exitRef}
            type="button"
            onClick={exit}
            className="mx-3 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-sm font-semibold text-ink"
          >
            <Minimize size={18} aria-hidden="true" />
            {t("chrome.exitFullscreen")}
          </button>
        ) : null}
        <div ref={panelRef} className={`flex min-w-0 flex-col gap-4 ${full ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-3 [&>*]:shrink-0" : ""}`}>
          {panel}
          {full ? null : <PlaygamaSlot placement="game" />}
        </div>
        {full ? null : adPool.length ? (
          adPool.slice(0, adCount).map((ad) => <AdCard key={ad.id} ad={ad} />)
        ) : (
          // Reserva o espaço do primeiro cartão até o sorteio, para nada pular de lugar.
          <div aria-hidden="true" className="rounded-2xl border border-line bg-surface" style={{ height: AD_CARD_HEIGHT }} />
        )}
      </aside>

      {below && !full ? (
        <div ref={belowRef} className="flex min-w-0 flex-col gap-7 min-[900px]:col-start-1 min-[900px]:row-start-2">
          {below}
        </div>
      ) : null}
    </div>
  );
}

export function PanelCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-[18px] rounded-[20px] border border-line bg-surface p-5 ${className}`}>{children}</div>
  );
}

export function PanelTitle({ children }: { children: ReactNode }) {
  return <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{children}</p>;
}

export function Stat({ label, value, align = "start" }: { label: string; value: ReactNode; align?: "start" | "end" }) {
  return (
    <div className={`flex min-w-0 flex-col gap-0.5 ${align === "end" ? "items-end text-right" : ""}`}>
      <span className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{label}</span>
      <span className="font-display text-[30px] font-extrabold leading-tight tabular-nums text-ink">{value}</span>
    </div>
  );
}

export function StatRow({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-between gap-4">{children}</div>;
}

export function ActionGrid({ children, cols = 4 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const colClass = cols === 4 ? "grid-cols-4" : cols === 3 ? "grid-cols-3" : "grid-cols-2";
  return <div className={`grid ${colClass} gap-2`}>{children}</div>;
}

const VOWELS = "aeiouáàâãéêíóôõúü";
const UNSPLIT = ["lh", "nh", "ch", "qu", "gu"];

/**
 * Põe um hífen opcional (U+00AD) numa fronteira de sílaba perto do meio de palavras longas
 * ("Compar·tilhar"), para o rótulo quebrar em duas linhas só se não couber.
 */
function softHyphenate(word: string) {
  if (word.includes(" ")) return word;
  const lower = word.toLowerCase();
  const isVowel = (ch: string | undefined) => ch !== undefined && VOWELS.includes(ch);
  const ok = (i: number) => {
    const a = lower[i - 1];
    const b = lower[i];
    if (UNSPLIT.includes(a + b)) return false;
    // consoante|consoante ("r|t"), ou vogal|consoante+vogal ("a|ra")
    if (!isVowel(a) && !isVowel(b)) return !"lr".includes(b) || "rlsn".includes(a);
    return isVowel(a) && !isVowel(b) && isVowel(lower[i + 1]);
  };
  const mid = Math.floor(word.length / 2);
  for (let d = 0; d <= mid - 3; d++) {
    for (const i of [mid + d, mid - d]) {
      if (i >= 3 && i <= word.length - 3 && ok(i)) return `${word.slice(0, i)}\u00AD${word.slice(i)}`;
    }
  }
  return word;
}

/** Botão de ação com ícone em cima e rótulo embaixo. */
export function ActionButton({
  icon,
  label,
  onClick,
  pressed,
  disabled = false,
  title,
  className = "",
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  title?: string;
  className?: string;
}) {
  const active = pressed === true;
  // Rótulos longos ("Embaralhar", "Compartilhar") não cabem a 12px numa grade de 4 colunas:
  // a fonte diminui um pouco e, a partir de 11 letras, a palavra pode quebrar com hífen.
  const long = label.length >= 11;
  const labelSize = label.length >= 9 ? "text-[10px] tracking-tighter" : label.length >= 8 ? "text-[11px]" : "text-xs";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      disabled={disabled}
      title={title}
      className={`flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-0.5 py-2 text-center ${labelSize} font-semibold leading-tight transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-ink bg-ink text-white"
          : "border-line-strong bg-surface text-ink hover:border-ink/40 hover:bg-chip"
      } ${className}`}
    >
      <span aria-hidden="true" className="flex h-5 items-center">
        {icon}
      </span>
      <span className={long ? "max-w-full" : "whitespace-nowrap"}>{long ? softHyphenate(label) : label}</span>
    </button>
  );
}

/** Botão de ferramenta em linha (ícone + rótulo), para listas de ações secundárias. */
export function ToolButton({
  icon,
  label,
  onClick,
  pressed,
  disabled = false,
  title,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  title?: string;
}) {
  const active = pressed === true;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      disabled={disabled}
      title={title}
      className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border px-2 py-2 text-left text-[13px] font-semibold leading-tight transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-ink bg-ink text-white"
          : "border-line-strong bg-surface text-ink hover:border-ink/40 hover:bg-chip"
      }`}
    >
      <span aria-hidden="true" className="shrink-0">
        {icon}
      </span>
      <span className="min-w-0 break-words">{label}</span>
    </button>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-12 w-full rounded-xl bg-ink px-4 text-[15px] font-bold text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  disabled = false,
  className = "",
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink transition hover:bg-chip disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Última linha do menu de fim de jogo: atalho para os ajustes ao lado da volta ao menu.
 * Sem `onSettings` (partida só pausada, por exemplo) sobra apenas a volta ao menu.
 */
export function EndGameLinks({
  menuLabel,
  onMenu,
  onSettings,
}: {
  menuLabel: string;
  onMenu: () => void;
  onSettings?: () => void;
}) {
  const { t } = useLanguage();
  const button = "min-h-12 rounded-xl bg-chip px-2 py-3 text-[15px] font-semibold text-ink";
  return (
    <div className={`grid gap-2 ${onSettings ? "grid-cols-2" : ""}`}>
      {onSettings ? (
        <button type="button" onClick={onSettings} className={`${button} inline-flex items-center justify-center gap-2`}>
          <Settings size={18} aria-hidden="true" className="shrink-0" />
          {t("chrome.settings")}
        </button>
      ) : null}
      <button type="button" onClick={onMenu} className={button}>
        {menuLabel}
      </button>
    </div>
  );
}

/**
 * Ícone "?" com uma explicação curta: aparece ao passar o mouse ou ao tocar/clicar.
 * O balão é posicionado em relação ao ancestral posicionado mais próximo (ex.: a linha de
 * opções com `relative`), para ocupar a largura da linha e não sair da tela no celular.
 */
export function InfoTip({ label, text }: { label: string; text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="group flex shrink-0 pr-1.5">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        onBlur={() => setOpen(false)}
        className="flex h-8 w-8 items-center justify-center rounded-full text-ink/60 transition hover:bg-white/70 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
      >
        <CircleHelp size={16} aria-hidden="true" />
      </button>
      <span
        role="tooltip"
        className={`pointer-events-none absolute inset-x-0 top-full z-10 mt-2 rounded-xl bg-ink px-3.5 py-2.5 text-left text-[13px] font-medium leading-5 text-white shadow-card ${
          open ? "block" : "hidden group-hover:block"
        }`}
      >
        {text}
      </span>
    </span>
  );
}

export function KeyChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-chip px-2.5 py-1 text-[13px] font-bold text-ink">
      {children}
    </span>
  );
}

/**
 * Linha de "Como jogar": chips de teclas + texto explicativo.
 * `device` mostra a linha só onde ela faz sentido: "pointer" (mouse/teclado) some em telas de
 * toque e "touch" (gestos) some quando há mouse. `keysDevice` faz o mesmo só com os chips.
 */
export function HowToRow({
  keys,
  text,
  device,
  keysDevice,
}: {
  keys?: ReactNode;
  text: string;
  device?: "pointer" | "touch";
  keysDevice?: "pointer" | "touch";
}) {
  const only = (target?: "pointer" | "touch") =>
    target === "pointer" ? "[@media(pointer:coarse)]:hidden" : target === "touch" ? "[@media(pointer:fine)]:hidden" : "";
  return (
    <div className={`flex flex-col gap-2 ${only(device)}`}>
      {keys ? <div className={`flex flex-wrap items-center gap-1.5 ${only(keysDevice)}`}>{keys}</div> : null}
      <p className="text-[15px] leading-relaxed text-muted">{text}</p>
    </div>
  );
}

export function GameFooter({
  ns,
  articleSlug,
  children,
}: {
  ns: GameNamespace;
  articleSlug: string;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const article = getArticle(articleSlug);
  const minutes = article?.readingMinutes;

  return (
    <section className="flex flex-col gap-5">
      <div className="flex min-w-0 flex-col gap-4 rounded-[20px] border border-line bg-surface p-6">
        <h2 className="font-display text-[22px] font-extrabold text-ink">{t(`${ns}.layout.howToPlay`)}</h2>
        {children}
      </div>
      <Link
        href={`/articles/${articleSlug}`}
        className="group flex min-w-0 flex-col justify-between gap-3 rounded-[20px] bg-ink p-6 text-white transition hover:bg-[#1c2c4f]"
      >
        <span className={`self-start rounded-md px-2.5 py-1 text-xs font-bold ${accentTag[ns]}`}>
          {t(`${ns}.layout.nextStep`)}
          {minutes ? ` · ${t(`${ns}.layout.minutes`).replace("{count}", String(minutes))}` : ""}
        </span>
        <span className="font-display text-[22px] font-extrabold leading-tight">{t(`${ns}.layout.nextStepTitle`)}</span>
        <span className="inline-flex items-center gap-1.5 font-bold">
          {t(`${ns}.layout.readArticle`)}
          <ArrowRight size={18} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
        </span>
      </Link>
    </section>
  );
}
