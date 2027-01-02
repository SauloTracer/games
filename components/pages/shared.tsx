import { absoluteUrl, htmlLang, SITE_URL, type Language } from "@/lib/i18n";
import { allPagePaths, getPageText } from "@/lib/page-meta";

/**
 * Peças compartilhadas pelas páginas em components/pages/*. Cada página fica em um arquivo
 * próprio para o bundle de uma página não levar o código dos outros jogos junto.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

const gameNames: Record<"sudoku" | "snake" | "slide" | "tetris" | "boxes" | "memory" | "2048" | "wordsearch" | "ligue4" | "minesweeper" | "paddle" | "senha" | "takuzu" | "lights" | "solitaire" | "nonogram" | "reversi" | "calcudoku" | "meteoros" | "flood" | "breakout" | "kakuro" | "mahjong" | "ludo" | "poker" | "buraco" | "blackjack" | "freecell" | "naval" | "bottles" | "secretWord" | "logic-grid" | "crossword" | "popcorn" | "jigsaw" | "killer-sudoku" | "sudoku-diagonal", Record<Language, string>> = {
  sudoku: { pt: "Sudoku", en: "Sudoku", es: "Sudoku" },
  "killer-sudoku": { pt: "Killer Sudoku", en: "Killer Sudoku", es: "Killer Sudoku" },
  "sudoku-diagonal": { pt: "Sudoku Diagonal", en: "Diagonal Sudoku", es: "Sudoku Diagonal" },
  snake: { pt: "Snake", en: "Snake", es: "Snake" },
  slide: { pt: "Quebra-cabeça deslizante", en: "Sliding Puzzle", es: "Rompecabezas deslizante" },
  tetris: { pt: "Blocos em queda", en: "Falling Blocks", es: "Bloques en caída" },
  boxes: { pt: "Empurra Caixas", en: "Box Pusher", es: "Empuja Cajas" },
  memory: { pt: "Jogo da memória", en: "Memory Game", es: "Juego de memoria" },
  "2048": { pt: "2048", en: "2048", es: "2048" },
  wordsearch: { pt: "Caça-palavras", en: "Word Search", es: "Sopa de letras" },
  ligue4: { pt: "Quatro em linha", en: "Four in a Row", es: "Cuatro en raya" },
  minesweeper: { pt: "Campo minado", en: "Minesweeper", es: "Buscaminas" },
  paddle: { pt: "Rebatida", en: "Paddle Rally", es: "Rebote" },
  senha: { pt: "Senha", en: "Color Code", es: "Código de colores" },
  takuzu: { pt: "Binário (Takuzu)", en: "Binary Puzzle (Takuzu)", es: "Binario (Takuzu)" },
  lights: { pt: "Apague as luzes", en: "Turn Off the Lights", es: "Apaga las luces" },
  solitaire: { pt: "Paciência", en: "Solitaire (Klondike)", es: "Solitario (Klondike)" },
  nonogram: { pt: "Nonograma", en: "Nonogram", es: "Nonograma" },
  reversi: { pt: "Reversi", en: "Reversi", es: "Reversi" },
  calcudoku: { pt: "Calcudoku", en: "Calcudoku", es: "Calcudoku" },
  meteoros: { pt: "Meteoros", en: "Meteors", es: "Meteoros" },
  flood: { pt: "Maré de Cores", en: "Color Tide", es: "Marea de Colores" },
  breakout: { pt: "Quebra-blocos", en: "Brick Breaker", es: "Rompebloques" },
  kakuro: { pt: "Kakuro", en: "Kakuro", es: "Kakuro" },
  mahjong: { pt: "Mahjong Paciência", en: "Mahjong Solitaire", es: "Mahjong Solitario" },
  ludo: { pt: "Ludo", en: "Ludo", es: "Ludo" },
  poker: { pt: "Poker Texas Hold'em", en: "Texas Hold'em Poker", es: "Póker Texas Hold'em" },
  buraco: { pt: "Buraco", en: "Buraco", es: "Buraco" },
  blackjack: { pt: "Blackjack", en: "Blackjack", es: "Blackjack" },
  bottles: { pt: "Garrafas Coloridas", en: "Color Bottles", es: "Botellas de Colores" },
  naval: { pt: "Batalha naval", en: "Sea Battle", es: "Batalla naval" },
  secretWord: { pt: "Palavra secreta", en: "Secret Word", es: "Palabra secreta" },
  "logic-grid": { pt: "Problema de lógica", en: "Logic Grid", es: "Problema de lógica" },
  crossword: { pt: "Palavras cruzadas", en: "Crossword", es: "Crucigrama" },
  popcorn: { pt: "Tatu Pipoca", en: "Popadillo", es: "Popadillo" },
  jigsaw: { pt: "Quebra-cabeça de Arte", en: "Art Jigsaw Puzzle", es: "Rompecabezas de Arte" },
  freecell: { pt: "FreeCell", en: "FreeCell", es: "FreeCell" },
};

export function GameJsonLd({ game, language }: { game: keyof typeof gameNames; language: Language }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Game",
        name: gameNames[game][language],
        description: getPageText(game, language).description,
        url: absoluteUrl(allPagePaths[game], language),
        inLanguage: htmlLang[language],
        applicationCategory: "Game",
        operatingSystem: "All",
      }}
    />
  );
}

export { SITE_URL };
