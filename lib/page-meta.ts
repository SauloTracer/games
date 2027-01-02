import type { Metadata, Viewport } from "next";
import { isHiddenGame } from "@/lib/hidden-games";
import { absoluteUrl, htmlLang, locales, ogLocale, SITE_URL, type Language } from "@/lib/i18n";

/** Páginas fixas do site e seus caminhos (sem prefixo de idioma), incluindo os jogos escondidos. */
export const allPagePaths = {
  home: "/",
  sudoku: "/sudoku",
  "killer-sudoku": "/killer-sudoku",
  "sudoku-diagonal": "/sudoku-diagonal",
  snake: "/snake",
  slide: "/slide",
  tetris: "/falling-blocks",
  boxes: "/boxes",
  memory: "/memory",
  "2048": "/2048",
  wordsearch: "/wordsearch",
  ligue4: "/four-in-a-row",
  minesweeper: "/minesweeper",
  paddle: "/paddle",
  senha: "/senha",
  takuzu: "/takuzu",
  lights: "/lights",
  solitaire: "/solitaire",
  nonogram: "/nonogram",
  reversi: "/reversi",
  calcudoku: "/calcudoku",
  meteoros: "/meteoros",
  flood: "/flood",
  breakout: "/breakout",
  kakuro: "/kakuro",
  mahjong: "/mahjong",
  ludo: "/ludo",
  poker: "/poker",
  buraco: "/buraco",
  blackjack: "/blackjack",
  freecell: "/freecell",
  naval: "/naval",
  bottles: "/bottles",
  secretWord: "/secret-word",
  "logic-grid": "/logic-grid",
  crossword: "/crossword",
  popcorn: "/popcorn",
  jigsaw: "/jigsaw",
  articles: "/articles",
  about: "/about",
  contact: "/contact",
  privacy: "/privacy",
} as const;
export type PageKey = keyof typeof allPagePaths;

/** Só as páginas no ar (sem os jogos de lib/hidden-games.ts): é a lista que alimenta o sitemap. */
export const pagePaths: Record<string, string> = Object.fromEntries(
  Object.entries(allPagePaths).filter(([, path]) => !isHiddenGame(path)),
);

type PageText = { title: string; description: string; ogTitle?: string; ogDescription?: string };

const pageText: Record<PageKey, Record<Language, PageText>> = {
  home: {
    pt: {
      title: "Puzzled | Jogos online de lógica, sudoku e clássicos",
      description:
        "Mais de 20 jogos online grátis: Sudoku, Paciência, Campo minado, Mahjong, Quebra-blocos, 2048 e outros. Leia guias de estratégia e a história dos jogos clássicos.",
      ogTitle: "Puzzled | Jogos online de lógica",
      ogDescription: "Jogos de lógica e de reflexo, com artigos para pensar melhor enquanto joga.",
    },
    en: {
      title: "Puzzled | Online logic games, sudoku and classics",
      description:
        "Over 20 free online games: Sudoku, Solitaire, Minesweeper, Mahjong, Brick Breaker, 2048 and more. Read strategy guides and the history of classic games.",
      ogTitle: "Puzzled | Online logic games",
      ogDescription: "Logic and reflex games, with articles to think better while you play.",
    },
    es: {
      title: "Puzzled | Juegos de lógica online, sudoku y clásicos",
      description:
        "Más de 20 juegos online gratis: Sudoku, Solitario, Buscaminas, Mahjong, Rompebloques, 2048 y más. Lee guías de estrategia y la historia de los juegos clásicos.",
      ogTitle: "Puzzled | Juegos de lógica online",
      ogDescription: "Juegos de lógica y de reflejos, con artículos para pensar mejor mientras juegas.",
    },
  },
  sudoku: {
    pt: {
      title: "Sudoku online grátis | Puzzled",
      description:
        "Jogue Sudoku online grátis com candidatos, marcações, impressão, compartilhamento e filtros para padrões como X-Wing e Swordfish.",
      ogDescription: "Um tabuleiro de Sudoku online com candidatos, marcações, impressão e ferramentas de estudo.",
    },
    en: {
      title: "Free online Sudoku | Puzzled",
      description:
        "Play Sudoku online for free with candidates, cell marks, printing, sharing and filters for patterns like X-Wing and Swordfish.",
      ogDescription: "An online Sudoku board with candidates, marks, printing and study tools.",
    },
    es: {
      title: "Sudoku online gratis | Puzzled",
      description:
        "Juega Sudoku online gratis con candidatos, marcas, impresión, opción de compartir y filtros para patrones como X-Wing y Swordfish.",
      ogDescription: "Un tablero de Sudoku online con candidatos, marcas, impresión y herramientas de estudio.",
    },
  },
  "killer-sudoku": {
    pt: {
      title: "Killer Sudoku online grátis | Puzzled",
      description:
        "Jogue Killer Sudoku online grátis: some as gaiolas, use a regra dos 45 e preencha o tabuleiro sem repetir números. Quatro níveis, candidatos e recorde de tempo.",
      ogDescription: "Sudoku com gaiolas de soma, candidatos automáticos, quatro dificuldades e recorde de tempo no navegador.",
    },
    en: {
      title: "Free online Killer Sudoku | Puzzled",
      description:
        "Play Killer Sudoku online for free: add up the cages, use the rule of 45 and fill the grid without repeating numbers. Four levels, candidates and a best-time record.",
      ogDescription: "Sudoku with sum cages, automatic candidates, four difficulty levels and a best-time record in your browser.",
    },
    es: {
      title: "Killer Sudoku online gratis | Puzzled",
      description:
        "Juega Killer Sudoku online gratis: suma las jaulas, usa la regla del 45 y completa el tablero sin repetir números. Cuatro niveles, candidatos y récord de tiempo.",
      ogDescription: "Sudoku con jaulas de suma, candidatos automáticos, cuatro dificultades y récord de tiempo en el navegador.",
    },
  },
  "sudoku-diagonal": {
    pt: {
      title: "Sudoku Diagonal online grátis | Sudoku X | Puzzled",
      description:
        "Jogue Sudoku Diagonal (Sudoku X) online grátis: além de linhas, colunas e blocos, as duas diagonais também têm os números de 1 a 9. Quatro níveis e recorde de tempo.",
      ogDescription: "O Sudoku com as duas diagonais como regra extra, com candidatos, marcações e recorde de tempo.",
    },
    en: {
      title: "Free online Diagonal Sudoku | Sudoku X | Puzzled",
      description:
        "Play Diagonal Sudoku (Sudoku X) online for free: besides rows, columns and boxes, both diagonals also hold the numbers 1 to 9. Four levels and a best-time record.",
      ogDescription: "Sudoku with both diagonals as an extra rule, with candidates, marks and a best-time record.",
    },
    es: {
      title: "Sudoku Diagonal online gratis | Sudoku X | Puzzled",
      description:
        "Juega Sudoku Diagonal (Sudoku X) online gratis: además de filas, columnas y bloques, las dos diagonales también tienen los números del 1 al 9. Cuatro niveles y récord de tiempo.",
      ogDescription: "El Sudoku con las dos diagonales como regla extra, con candidatos, marcas y récord de tiempo.",
    },
  },
  snake: {
    pt: {
      title: "Snake online grátis | Jogo da cobrinha | Puzzled",
      description:
        "Jogue Snake online grátis. Controle a cobra, colete comidas especiais, planeje rotas, bata seu recorde local e treine reflexos sem instalar nada.",
      ogDescription: "O clássico jogo da cobrinha no navegador, com pontuação, recorde local, boost e controles para desktop e mobile.",
    },
    en: {
      title: "Free online Snake | Classic snake game | Puzzled",
      description:
        "Play Snake online for free. Steer the snake, collect special food, plan your route, beat your local record and train your reflexes without installing anything.",
      ogDescription: "The classic snake game in your browser, with score, local record, boost and desktop and mobile controls.",
    },
    es: {
      title: "Snake online gratis | Juego de la serpiente | Puzzled",
      description:
        "Juega Snake online gratis. Controla la serpiente, recoge comida especial, planea rutas, supera tu récord local y entrena tus reflejos sin instalar nada.",
      ogDescription: "El clásico juego de la serpiente en el navegador, con puntuación, récord local, boost y controles para escritorio y móvil.",
    },
  },
  slide: {
    pt: {
      title: "Quebra-cabeça deslizante online | Jogo grátis | Puzzled",
      description:
        "Jogue Quebra-cabeça deslizante online grátis. Deslize peças numeradas, organize o tabuleiro em ordem crescente e tente concluir em menos movimentos.",
      ogDescription: "Um quebra-cabeça deslizante de números para treinar ordem, espaço, planejamento e tempo.",
    },
    en: {
      title: "Online sliding puzzle | Free 15 puzzle | Puzzled",
      description:
        "Play the sliding puzzle online for free. Slide the numbered tiles, put the board in ascending order and try to finish in fewer moves.",
      ogDescription: "A sliding number puzzle to train order, space, planning and timing.",
    },
    es: {
      title: "Rompecabezas deslizante online | Slide Puzzle gratis | Puzzled",
      description:
        "Juega al rompecabezas deslizante online gratis. Desliza las piezas numeradas, ordena el tablero de forma ascendente e intenta terminar en menos movimientos.",
      ogDescription: "Un rompecabezas deslizante de números para entrenar orden, espacio, planificación y tiempo.",
    },
  },
  tetris: {
    pt: {
      title: "Blocos em queda online | Puzzle de ação grátis | Puzzled",
      description:
        "Jogue Blocos em queda online no navegador. Gire as peças, limpe linhas, use hold, acompanhe as próximas peças e treine decisões sob pressão.",
      ogDescription: "Peças, linhas, hold, preview e pressão progressiva em um puzzle de ação online.",
    },
    en: {
      title: "Falling Blocks online | Free action puzzle | Puzzled",
      description:
        "Play Falling Blocks online in your browser. Rotate the pieces, clear lines, use hold, watch the next pieces and train decisions under pressure.",
      ogDescription: "Pieces, lines, hold, preview and rising pressure in an online action puzzle.",
    },
    es: {
      title: "Bloques en caída online | Puzzle de acción gratis | Puzzled",
      description:
        "Juega Bloques en caída online en el navegador. Gira las piezas, limpia líneas, usa hold, sigue las próximas piezas y entrena decisiones bajo presión.",
      ogDescription: "Piezas, líneas, hold, vista previa y presión creciente en un puzzle de acción online.",
    },
  },
  boxes: {
    pt: {
      title: "Empurra Caixas online | Jogo de Sokoban grátis | Puzzled",
      description:
        "Jogue Empurra Caixas online grátis: um jogo no estilo Sokoban com 53 fases, caixas de gelo, pedras, ímãs, botões e portas. Desfaça jogadas e bata seus recordes.",
      ogDescription: "Empurre as caixas até os alvos em 53 fases com gelo, pedras, ímãs e portas secretas.",
    },
    en: {
      title: "Box Pusher online | Free Sokoban-style game | Puzzled",
      description:
        "Play Box Pusher online for free: a Sokoban-style puzzle with 53 levels, ice boxes, rocks, magnets, buttons and doors. Undo moves and beat your records.",
      ogDescription: "Push the boxes onto the targets across 53 levels with ice, rocks, magnets and secret doors.",
    },
    es: {
      title: "Empuja Cajas online | Juego tipo Sokoban gratis | Puzzled",
      description:
        "Juega Empuja Cajas online gratis: un puzzle tipo Sokoban con 53 niveles, cajas de hielo, piedras, imanes, botones y puertas. Deshaz jugadas y supera tus récords.",
      ogDescription: "Empuja las cajas hasta los objetivos en 53 niveles con hielo, piedras, imanes y puertas secretas.",
    },
  },
  memory: {
    pt: {
      title: "Jogo da memória online grátis | Encontre os pares | Puzzled",
      description:
        "Jogue o Jogo da memória online grátis. Vire as cartas, encontre todos os pares em 4 níveis de tabuleiro e bata seus recordes de tempo e de jogadas.",
      ogDescription: "Vire as cartas, encontre os pares e bata seus recordes de tempo e jogadas em 4 tamanhos de tabuleiro.",
    },
    en: {
      title: "Free online Memory Game | Match the pairs | Puzzled",
      description:
        "Play the Memory Game online for free. Flip the cards, find every pair on 4 board sizes and beat your best time and fewest moves.",
      ogDescription: "Flip the cards, match the pairs and beat your best time and moves on 4 board sizes.",
    },
    es: {
      title: "Juego de memoria online gratis | Encuentra las parejas | Puzzled",
      description:
        "Juega al Juego de memoria online gratis. Voltea las cartas, encuentra todas las parejas en 4 tamaños de tablero y supera tus récords de tiempo y jugadas.",
      ogDescription: "Voltea las cartas, encuentra las parejas y supera tus récords de tiempo y jugadas en 4 tamaños de tablero.",
    },
  },
  "2048": {
    pt: {
      title: "2048 online grátis | Jogo de juntar números | Puzzled",
      description:
        "Jogue 2048 online grátis. Deslize as peças, junte números iguais, chegue ao bloco 2048 e bata seu recorde no teclado ou no toque do celular.",
      ogDescription: "O puzzle de deslizar e somar números no navegador, com recorde local, tabuleiros de 3x3 a 6x6 e controles por toque e teclado.",
    },
    en: {
      title: "Free online 2048 | Number merging puzzle | Puzzled",
      description:
        "Play 2048 online for free. Slide the tiles, merge equal numbers, reach the 2048 tile and beat your record with the keyboard or by swiping on your phone.",
      ogDescription: "The slide-and-merge number puzzle in your browser, with a local record, 3x3 to 6x6 boards and touch and keyboard controls.",
    },
    es: {
      title: "2048 online gratis | Juego de unir números | Puzzled",
      description:
        "Juega 2048 online gratis. Desliza las fichas, une números iguales, llega a la ficha 2048 y supera tu récord con el teclado o deslizando en el móvil.",
      ogDescription: "El puzzle de deslizar y sumar números en el navegador, con récord local, tableros de 3x3 a 6x6 y controles táctiles y de teclado.",
    },
  },
  wordsearch: {
    pt: {
      title: "Caça-palavras online grátis | Puzzled",
      description:
        "Jogue caça-palavras online grátis com temas como animais, frutas, países e esportes. Três níveis de dificuldade, dicas, recorde de tempo e controle por toque.",
      ogDescription: "Encontre as palavras escondidas na grade, em linhas, colunas e diagonais, e bata seu melhor tempo.",
    },
    en: {
      title: "Free online Word Search | Puzzled",
      description:
        "Play word search online for free with themes like animals, fruits, countries and sports. Three difficulty levels, hints, best-time records and touch controls.",
      ogDescription: "Find the words hidden in the grid, across rows, columns and diagonals, and beat your best time.",
    },
    es: {
      title: "Sopa de letras online gratis | Puzzled",
      description:
        "Juega a la sopa de letras online gratis con temas como animales, frutas, países y deportes. Tres niveles de dificultad, pistas, récord de tiempo y control táctil.",
      ogDescription: "Encuentra las palabras escondidas en la cuadrícula, en filas, columnas y diagonales, y supera tu mejor tiempo.",
    },
  },
  ligue4: {
    pt: {
      title: "Quatro em linha online grátis | Contra o computador ou 2 jogadores | Puzzled",
      description:
        "Jogue Quatro em linha online grátis. Alinhe quatro peças contra o computador em três níveis de dificuldade ou desafie um amigo no mesmo aparelho.",
      ogDescription: "O clássico de alinhar quatro peças no navegador, com computador em três níveis, modo 2 jogadores e recordes.",
    },
    en: {
      title: "Free online Four in a Row | Vs computer or 2 players | Puzzled",
      description:
        "Play Four in a Row online for free. Line up four pieces against the computer at three difficulty levels or challenge a friend on the same device.",
      ogDescription: "The classic four-in-a-line game in your browser, with a three-level computer, 2-player mode and records.",
    },
    es: {
      title: "Cuatro en raya online gratis | Contra la computadora o 2 jugadores | Puzzled",
      description:
        "Juega Cuatro en raya online gratis. Alinea cuatro fichas contra la computadora en tres niveles de dificultad o reta a un amigo en el mismo dispositivo.",
      ogDescription: "El clásico de alinear cuatro fichas en el navegador, con computadora en tres niveles, modo 2 jugadores y récords.",
    },
  },
  minesweeper: {
    pt: {
      title: "Campo minado online | Jogo de lógica grátis | Puzzled",
      description:
        "Jogue Campo minado online grátis, nos níveis Fácil, Médio e Difícil. Use os números para deduzir onde estão as minas, marque bandeiras e bata seu recorde de tempo.",
      ogDescription: "O clássico Campo minado no navegador e no celular: deduza as minas pelos números e limpe o campo.",
    },
    en: {
      title: "Minesweeper online | Free logic game | Puzzled",
      description:
        "Play Minesweeper online for free on Easy, Medium and Hard. Use the numbers to deduce where the mines are, place flags and beat your best time.",
      ogDescription: "Classic Minesweeper in your browser and on your phone: read the numbers, find the mines, clear the field.",
    },
    es: {
      title: "Buscaminas online | Juego de lógica gratis | Puzzled",
      description:
        "Juega Buscaminas online gratis en Fácil, Medio y Difícil. Usa los números para deducir dónde están las minas, coloca banderas y supera tu mejor tiempo.",
      ogDescription: "El clásico Buscaminas en el navegador y en el móvil: lee los números, encuentra las minas y despeja el campo.",
    },
  },
  paddle: {
    pt: {
      title: "Rebatida online | Jogo de raquete e bola grátis | Puzzled",
      description:
        "Jogue Rebatida online grátis: um jogo de raquetes no estilo dos clássicos de fliperama. Enfrente o computador em três níveis ou jogue com um amigo no mesmo teclado ou celular.",
      ogDescription: "Raquetes, bola e reflexo: desafie o computador ou um amigo no mesmo aparelho.",
    },
    en: {
      title: "Paddle Rally online | Free paddle and ball game | Puzzled",
      description:
        "Play Paddle Rally online for free: a paddle game in the style of the arcade classics. Take on the computer at three levels or play a friend on the same keyboard or phone.",
      ogDescription: "Paddles, a ball and quick reflexes: challenge the computer or a friend on the same device.",
    },
    es: {
      title: "Rebote online | Juego de paletas y pelota gratis | Puzzled",
      description:
        "Juega Rebote online gratis: un juego de paletas al estilo de los clásicos de arcade. Enfrenta a la computadora en tres niveles o juega con un amigo en el mismo teclado o celular.",
      ogDescription: "Paletas, pelota y reflejos: desafía a la computadora o a un amigo en el mismo dispositivo.",
    },
  },
  senha: {
    pt: {
      title: "Senha online | Jogo de adivinhar cores grátis | Puzzled",
      description:
        "Jogue Senha online grátis. Descubra a combinação secreta de cores usando as dicas de cada tentativa, em três níveis, com recorde local e sem instalar nada.",
      ogDescription: "Um jogo de dedução com cores: teste combinações, leia as dicas e quebre a senha em menos tentativas.",
    },
    en: {
      title: "Color Code online | Free code-breaking game | Puzzled",
      description:
        "Play Color Code online for free. Crack the secret color combination using the clues from each guess, across three levels, with a local record and nothing to install.",
      ogDescription: "A deduction game with colors: try combinations, read the clues and crack the code in fewer guesses.",
    },
    es: {
      title: "Código de colores online | Juego de descifrar gratis | Puzzled",
      description:
        "Juega Código de colores online gratis. Descubre la combinación secreta de colores con las pistas de cada intento, en tres niveles, con récord local y sin instalar nada.",
      ogDescription: "Un juego de deducción con colores: prueba combinaciones, lee las pistas y descifra el código en menos intentos.",
    },
  },
  takuzu: {
    pt: {
      title: "Binário online | Takuzu grátis | Puzzled",
      description:
        "Jogue Binário (Takuzu) online grátis. Preencha a grade com 0 e 1 sem três iguais seguidos, com linhas equilibradas e sem repetição, em 4 tamanhos e 3 níveis.",
      ogDescription: "O puzzle de lógica com 0 e 1: puzzles de solução única, do 6x6 fácil ao 12x12 difícil.",
    },
    en: {
      title: "Online binary puzzle | Free Takuzu | Puzzled",
      description:
        "Play the binary puzzle (Takuzu) online for free. Fill the grid with 0s and 1s, no three in a row, balanced lines and no repeats, in 4 sizes and 3 levels.",
      ogDescription: "The logic puzzle of 0s and 1s: unique-solution puzzles from an easy 6x6 to a hard 12x12.",
    },
    es: {
      title: "Binario online | Takuzu gratis | Puzzled",
      description:
        "Juega al Binario (Takuzu) online gratis. Llena la cuadrícula con 0 y 1 sin tres iguales seguidos, con líneas equilibradas y sin repetir, en 4 tamaños y 3 niveles.",
      ogDescription: "El puzzle de lógica de 0 y 1: puzzles de solución única, del 6x6 fácil al 12x12 difícil.",
    },
  },
  lights: {
    pt: {
      title: "Apague as luzes online | Puzzle de lógica grátis | Puzzled",
      description:
        "Jogue Apague as luzes online grátis. Toque em uma casa para inverter ela e as vizinhas, apague todas as luzes e tente resolver no menor número de toques.",
      ogDescription: "O clássico das luzes no navegador: toda fase tem solução, com dica, recordes e tabuleiros de 3x3 a 7x7.",
    },
    en: {
      title: "Turn Off the Lights online | Free logic puzzle | Puzzled",
      description:
        "Play Turn Off the Lights online for free. Tap a cell to flip it and its neighbors, switch every light off and try to finish in the fewest taps.",
      ogDescription: "The classic light puzzle in your browser: every level is solvable, with hints, records and boards from 3x3 to 7x7.",
    },
    es: {
      title: "Apaga las luces online | Puzzle de lógica gratis | Puzzled",
      description:
        "Juega Apaga las luces online gratis. Toca una casilla para invertirla junto con sus vecinas, apaga todas las luces e intenta terminar con la menor cantidad de toques.",
      ogDescription: "El clásico de las luces en el navegador: todos los niveles tienen solución, con pistas, récords y tableros de 3x3 a 7x7.",
    },
  },
  solitaire: {
    pt: {
      title: "Paciência online grátis | Klondike | Puzzled",
      description:
        "Jogue Paciência (Klondike) online grátis. Arraste ou toque nas cartas, vire 1 ou 3 do monte, desfaça jogadas, peça dicas e bata seus recordes sem instalar nada.",
      ogDescription: "O clássico jogo de cartas no navegador, feito para mouse e toque, com dicas, desfazer e recordes locais.",
    },
    en: {
      title: "Free online Solitaire | Klondike | Puzzled",
      description:
        "Play Klondike Solitaire online for free. Drag or tap the cards, draw 1 or 3 from the stock, undo moves, ask for hints and beat your records without installing anything.",
      ogDescription: "The classic card game in your browser, built for mouse and touch, with hints, undo and local records.",
    },
    es: {
      title: "Solitario online gratis | Klondike | Puzzled",
      description:
        "Juega al Solitario (Klondike) online gratis. Arrastra o toca las cartas, saca 1 o 3 del mazo, deshaz jugadas, pide pistas y supera tus récords sin instalar nada.",
      ogDescription: "El clásico juego de cartas en el navegador, pensado para ratón y pantalla táctil, con pistas, deshacer y récords locales.",
    },
  },
  nonogram: {
    pt: {
      title: "Nonograma online grátis | Jogo de lógica | Puzzled",
      description:
        "Jogue Nonograma online grátis. Use as pistas de linhas e colunas para pintar as casas certas e revelar a figura, em tabuleiros 5x5, 10x10 e 15x15 e com desafio do dia.",
      ogDescription: "Puzzles de lógica com solução única: pinte as casas certas e revele a figura escondida.",
    },
    en: {
      title: "Free online Nonogram | Logic puzzle | Puzzled",
      description:
        "Play Nonogram online for free. Use the row and column clues to fill the right cells and reveal the picture, on 5x5, 10x10 and 15x15 boards with a daily challenge.",
      ogDescription: "Logic puzzles with a unique solution: fill the right cells and reveal the hidden picture.",
    },
    es: {
      title: "Nonograma online gratis | Juego de lógica | Puzzled",
      description:
        "Juega Nonograma online gratis. Usa las pistas de filas y columnas para pintar las casillas correctas y revelar la figura, en tableros de 5x5, 10x10 y 15x15 y con desafío del día.",
      ogDescription: "Puzzles de lógica con solución única: pinta las casillas correctas y revela la figura escondida.",
    },
  },
  reversi: {
    pt: {
      title: "Reversi online grátis | Jogue contra o computador | Puzzled",
      description:
        "Jogue Reversi online grátis contra o computador em três níveis ou com 2 jogadores no mesmo aparelho. Cerque as peças do adversário, vire o tabuleiro e domine os cantos.",
      ogDescription: "O clássico jogo de tabuleiro de peças pretas e brancas, contra o computador ou a dois no mesmo aparelho.",
    },
    en: {
      title: "Free online Reversi | Play against the computer | Puzzled",
      description:
        "Play Reversi online for free against the computer at three levels or with 2 players on the same device. Outflank your opponent's discs, flip the board and take the corners.",
      ogDescription: "The classic black-and-white disc board game, against the computer or with two players on one device.",
    },
    es: {
      title: "Reversi online gratis | Juega contra la computadora | Puzzled",
      description:
        "Juega Reversi online gratis contra la computadora en tres niveles o con 2 jugadores en el mismo dispositivo. Encierra las fichas del rival, voltea el tablero y domina las esquinas.",
      ogDescription: "El clásico juego de tablero de fichas negras y blancas, contra la computadora o entre dos en el mismo dispositivo.",
    },
  },
  calcudoku: {
    pt: {
      title: "Calcudoku online grátis | Puzzle de contas | Puzzled",
      description:
        "Jogue Calcudoku online grátis. Preencha a grade sem repetir números em linhas e colunas e feche a conta de cada região com soma, subtração, multiplicação e divisão.",
      ogDescription: "Um puzzle de lógica e contas: grade de números sem repetição, regiões com operações e quatro níveis de dificuldade.",
    },
    en: {
      title: "Free online Calcudoku | Math logic puzzle | Puzzled",
      description:
        "Play Calcudoku online for free. Fill the grid without repeating numbers in rows and columns and make every cage hit its target with addition, subtraction, multiplication and division.",
      ogDescription: "A logic and arithmetic puzzle: a no-repeat number grid, cages with operations and four difficulty levels.",
    },
    es: {
      title: "Calcudoku online gratis | Puzzle de cuentas | Puzzled",
      description:
        "Juega Calcudoku online gratis. Completa la cuadrícula sin repetir números en filas y columnas y cierra la cuenta de cada región con suma, resta, multiplicación y división.",
      ogDescription: "Un puzzle de lógica y cuentas: cuadrícula sin repeticiones, regiones con operaciones y cuatro niveles de dificultad.",
    },
  },
  meteoros: {
    pt: {
      title: "Meteoros online | Jogo de nave grátis | Puzzled",
      description:
        "Jogue Meteoros online grátis. Pilote a nave, destrua rochas espaciais, sobreviva a ondas cada vez mais rápidas e bata seu recorde no teclado ou no toque.",
      ogDescription: "Um jogo de nave no espaço: gire, acelere, atire e quebre meteoros em pedaços cada vez menores.",
    },
    en: {
      title: "Meteors online | Free space shooter | Puzzled",
      description:
        "Play Meteors online for free. Pilot the ship, blast space rocks, survive ever faster waves and beat your record with keyboard or touch controls.",
      ogDescription: "A space ship game: rotate, thrust, shoot and break meteors into smaller and smaller pieces.",
    },
    es: {
      title: "Meteoros online | Juego de nave gratis | Puzzled",
      description:
        "Juega Meteoros online gratis. Pilota la nave, destruye rocas espaciales, sobrevive a oleadas cada vez más rápidas y supera tu récord con teclado o pantalla táctil.",
      ogDescription: "Un juego de nave en el espacio: gira, acelera, dispara y rompe meteoros en pedazos cada vez más pequeños.",
    },
  },
  flood: {
    pt: {
      title: "Maré de Cores online | Jogo de inundar cores grátis | Puzzled",
      description:
        "Jogue Maré de Cores online grátis. Escolha uma cor por vez, espalhe a maré a partir do canto e pinte o tabuleiro inteiro antes de acabarem as jogadas.",
      ogDescription: "Um puzzle de cores para planejar jogadas: domine o tabuleiro inteiro com o menor número de trocas.",
    },
    en: {
      title: "Color Tide online | Free color flood puzzle | Puzzled",
      description:
        "Play Color Tide online for free. Pick one color at a time, spread the tide from the corner and paint the whole board before you run out of moves.",
      ogDescription: "A color puzzle about planning moves: take over the whole board in as few changes as possible.",
    },
    es: {
      title: "Marea de Colores online | Juego de inundar colores gratis | Puzzled",
      description:
        "Juega Marea de Colores online gratis. Elige un color a la vez, extiende la marea desde la esquina y pinta todo el tablero antes de quedarte sin jugadas.",
      ogDescription: "Un puzzle de colores para planear jugadas: domina todo el tablero con el menor número de cambios.",
    },
  },
  breakout: {
    pt: {
      title: "Quebra-blocos online grátis | Jogo de arcade | Puzzled",
      description:
        "Jogue Quebra-blocos online grátis. Rebata a bolinha com a raquete, quebre todos os tijolos de 12 fases, pegue itens e bata seu recorde no navegador ou no celular.",
      ogDescription: "Raquete, bolinha e 12 fases de tijolos para quebrar, com itens, recorde local e controle por toque.",
    },
    en: {
      title: "Free online Brick Breaker | Arcade game | Puzzled",
      description:
        "Play Brick Breaker online for free. Bounce the ball off your paddle, smash every brick across 12 levels, catch power-ups and beat your record on desktop or mobile.",
      ogDescription: "A paddle, a ball and 12 levels of bricks to smash, with power-ups, a local record and touch controls.",
    },
    es: {
      title: "Rompebloques online gratis | Juego arcade | Puzzled",
      description:
        "Juega Rompebloques online gratis. Rebota la pelota con la paleta, rompe todos los ladrillos de 12 niveles, atrapa potenciadores y supera tu récord en el navegador o el móvil.",
      ogDescription: "Una paleta, una pelota y 12 niveles de ladrillos para romper, con potenciadores, récord local y control táctil.",
    },
  },
  kakuro: {
    pt: {
      title: "Kakuro online grátis | Palavras cruzadas de números | Puzzled",
      description:
        "Jogue Kakuro online grátis. Preencha as casas com dígitos de 1 a 9 para chegar às somas, sem repetir números. Três níveis, notas e puzzles com solução única.",
      ogDescription: "Palavras cruzadas de números no navegador, com três níveis, notas, ajuda de combinações e recordes.",
    },
    en: {
      title: "Free online Kakuro | Number crossword | Puzzled",
      description:
        "Play Kakuro online for free. Fill the cells with digits from 1 to 9 to reach each sum without repeating numbers. Three levels, notes and puzzles with a unique solution.",
      ogDescription: "A number crossword in your browser, with three levels, notes, a combinations helper and records.",
    },
    es: {
      title: "Kakuro online gratis | Crucigrama de números | Puzzled",
      description:
        "Juega Kakuro online gratis. Rellena las casillas con dígitos del 1 al 9 para llegar a cada suma sin repetir números. Tres niveles, notas y puzzles con solución única.",
      ogDescription: "Un crucigrama de números en el navegador, con tres niveles, notas, ayuda de combinaciones y récords.",
    },
  },
  mahjong: {
    pt: {
      title: "Mahjong Paciência online grátis | Puzzled",
      description:
        "Jogue Mahjong Paciência online grátis. Forme pares de peças livres, limpe a mesa em três montagens com solução garantida e bata seu melhor tempo.",
      ogDescription: "Peças em camadas, pares iguais e montagens que sempre têm solução, com dica, desfazer e embaralhar.",
    },
    en: {
      title: "Free online Mahjong Solitaire | Puzzled",
      description:
        "Play Mahjong Solitaire online for free. Match pairs of free tiles, clear the table in three layouts that always have a solution and beat your best time.",
      ogDescription: "Layered tiles, matching pairs and layouts that can always be solved, with hint, undo and shuffle.",
    },
    es: {
      title: "Mahjong Solitario online gratis | Puzzled",
      description:
        "Juega Mahjong Solitario online gratis. Forma parejas de fichas libres, limpia la mesa en tres montajes con solución garantizada y supera tu mejor tiempo.",
      ogDescription: "Fichas en capas, parejas iguales y montajes que siempre tienen solución, con pista, deshacer y barajar.",
    },
  },
  ludo: {
    pt: {
      title: "Ludo online grátis | 1 a 4 jogadores no mesmo aparelho | Puzzled",
      description:
        "Jogue Ludo online grátis, sem cadastro. De 1 a 4 pessoas no mesmo aparelho ou contra o computador, com barreiras, casas seguras e partida curta.",
      ogDescription: "O clássico de dado e peças coloridas no navegador: até 4 pessoas no mesmo aparelho ou contra o computador.",
    },
    en: {
      title: "Free online Ludo | 1 to 4 players on one device | Puzzled",
      description:
        "Play Ludo online for free, no sign-up. For 1 to 4 people on the same device or against the computer, with blocks, safe squares and a short game mode.",
      ogDescription: "The classic dice and pieces race in your browser: up to 4 people on one device or against the computer.",
    },
    es: {
      title: "Ludo online gratis | 1 a 4 jugadores en un dispositivo | Puzzled",
      description:
        "Juega Ludo online gratis, sin registro. De 1 a 4 personas en el mismo dispositivo o contra la computadora, con barreras, casillas seguras y partida corta.",
      ogDescription: "El clásico de dado y fichas de colores en el navegador: hasta 4 personas en un dispositivo o contra la computadora.",
    },
  },
  buraco: {
    pt: {
      title: "Buraco online grátis contra o computador | Aberto, fechado e STBL | Puzzled",
      description:
        "Jogue Buraco online grátis, sem cadastro, contra o computador. 1x1 ou em duplas, aberto, fechado ou STBL, com lixo justificado, trincas e curingão ajustáveis.",
      ogDescription: "Buraco no navegador contra o computador: 1x1 ou duplas, aberto, fechado ou STBL, com as regras do seu jeito.",
    },
    en: {
      title: "Free online Buraco against the computer | 1v1 or pairs | Puzzled",
      description:
        "Play Buraco, the Brazilian cousin of Canasta, online for free with no sign-up. 1v1 or in pairs against the computer, open or closed, with adjustable rules.",
      ogDescription: "Buraco in your browser against the computer: 1v1 or pairs, open or closed, with the rules you like.",
    },
    es: {
      title: "Buraco online gratis contra la computadora | 1 vs. 1 o parejas | Puzzled",
      description:
        "Juega Buraco online gratis, sin registro, contra la computadora. 1 contra 1 o en parejas, abierto o cerrado, con pozo justificado, tríos y jokers ajustables.",
      ogDescription: "Buraco en el navegador contra la computadora: 1 contra 1 o parejas, abierto o cerrado, con tus reglas.",
    },
  },
  blackjack: {
    pt: {
      title: "Blackjack online grátis | Jogue 21 sem dinheiro real | Puzzled",
      description:
        "Jogue Blackjack (21) online grátis contra o crupiê, sem cadastro e só com fichas fictícias. Dobre, divida pares e aprenda a estratégia básica com dicas.",
      ogDescription: "O clássico 21 contra o crupiê, com fichas fictícias e dica da estratégia básica a cada jogada.",
    },
    en: {
      title: "Free online Blackjack | Play 21 with no real money | Puzzled",
      description:
        "Play Blackjack (21) online for free against the dealer, no sign-up and play chips only. Double, split pairs and learn basic strategy with tips.",
      ogDescription: "The classic 21 against the dealer, with play chips and a basic strategy tip for every move.",
    },
    es: {
      title: "Blackjack online gratis | Juega al 21 sin dinero real | Puzzled",
      description:
        "Juega Blackjack (21) online gratis contra el crupier, sin registro y solo con fichas ficticias. Dobla, divide pares y aprende la estrategia básica con pistas.",
      ogDescription: "El clásico 21 contra el crupier, con fichas ficticias y una pista de estrategia básica en cada jugada.",
    },
  },
  bottles: {
    pt: {
      title: "Garrafas Coloridas online grátis | Separe os líquidos | Puzzled",
      description:
        "Jogue Garrafas Coloridas online grátis: despeje os líquidos até cada garrafa ficar com uma cor só. Quatro dificuldades, fases sem fim e sempre com solução.",
      ogDescription: "Despeje os líquidos até cada garrafa ficar com uma cor só. Toda fase tem solução.",
    },
    en: {
      title: "Color Bottles online for free | Sort the liquids | Puzzled",
      description:
        "Play Color Bottles online for free: pour the liquids until every bottle holds a single color. Four difficulties and endless levels, all of them solvable.",
      ogDescription: "Pour the liquids until every bottle holds a single color. Every level can be solved.",
    },
    es: {
      title: "Botellas de Colores online gratis | Separa los líquidos | Puzzled",
      description:
        "Juega a Botellas de Colores online gratis: vierte los líquidos hasta que cada botella tenga un solo color. Cuatro dificultades, niveles sin fin y siempre con solución.",
      ogDescription: "Vierte los líquidos hasta que cada botella tenga un solo color. Todos los niveles tienen solución.",
    },
  },
  popcorn: {
    pt: {
      title: "Tatu Pipoca | Jogo de labirinto grátis online | Puzzled",
      description:
        "Jogue Tatu Pipoca online grátis. Plante milho, estoure o feno em pipoca, drible as pragas da roça e ache o milho dourado em 12 fases, no celular ou no computador.",
      ogDescription: "Um tatu, uma roça e muito milho para estourar: 12 fases de labirinto, reflexo e planejamento.",
    },
    en: {
      title: "Popadillo | Free online maze game | Puzzled",
      description:
        "Play Popadillo online for free. Plant corn, pop the hay open, dodge the farm pests and find the golden corn across 12 stages, on your phone or computer.",
      ogDescription: "An armadillo, a farm and a lot of corn to pop: 12 maze stages of reflexes and planning.",
    },
    es: {
      title: "Popadillo | Juego de laberinto gratis online | Puzzled",
      description:
        "Juega a Popadillo online gratis. Planta maíz, revienta el heno en palomitas, esquiva las plagas y encuentra el maíz dorado en 12 fases, en el celular o la computadora.",
      ogDescription: "Un armadillo, una granja y mucho maíz por reventar: 12 fases de laberinto, reflejos y planificación.",
    },
  },
  naval: {
    pt: {
      title: "Batalha naval online grátis | Contra o computador | Puzzled",
      description:
        "Jogue Batalha naval online grátis contra o computador, em três níveis de dificuldade. Posicione os navios, atire e afunde a frota inimiga, no celular ou no computador.",
      ogDescription: "Posicione a frota, atire e afunde os cinco navios do computador, em três níveis de dificuldade.",
    },
    en: {
      title: "Free online Sea Battle | Play against the computer | Puzzled",
      description:
        "Play Sea Battle online for free against the computer at three difficulty levels. Place your ships, fire and sink the enemy fleet, on your phone or computer.",
      ogDescription: "Place your fleet, fire and sink the computer's five ships, at three difficulty levels.",
    },
    es: {
      title: "Batalla naval online gratis | Contra la computadora | Puzzled",
      description:
        "Juega a la Batalla naval online gratis contra la computadora, en tres niveles de dificultad. Coloca tus barcos, dispara y hunde la flota enemiga, en el celular o la computadora.",
      ogDescription: "Coloca tu flota, dispara y hunde los cinco barcos de la computadora, en tres niveles de dificultad.",
    },
  },
  secretWord: {
    pt: {
      title: "Palavra secreta online grátis | Adivinhe a palavra | Puzzled",
      description:
        "Jogue Palavra secreta online grátis: descubra a palavra de 4, 5 ou 6 letras em até 7 tentativas. Desafio do dia e partidas sem limite, sem cadastro.",
      ogDescription: "Descubra a palavra escondida em até 7 tentativas. Tem desafio do dia e partidas sem limite.",
    },
    en: {
      title: "Free online Secret Word | Guess the word | Puzzled",
      description:
        "Play Secret Word online for free: find the 4, 5 or 6 letter word in up to 7 tries. A daily challenge and unlimited games, no sign-up needed.",
      ogDescription: "Find the hidden word in up to 7 tries. Daily challenge and unlimited games.",
    },
    es: {
      title: "Palabra secreta online gratis | Adivina la palabra | Puzzled",
      description:
        "Juega a Palabra secreta online gratis: descubre la palabra de 4, 5 o 6 letras en hasta 7 intentos. Desafío del día y partidas sin límite, sin registro.",
      ogDescription: "Descubre la palabra escondida en hasta 7 intentos. Con desafío del día y partidas sin límite.",
    },
  },
  "logic-grid": {
    pt: {
      title: "Problemas de lógica online grátis | Tabela com dicas | Puzzled",
      description:
        "Resolva problemas de lógica online grátis. Leia as dicas, marque sim ou não na tabela e descubra o que combina com cada pessoa, em três níveis e com desafio do dia.",
      ogDescription: "Leia as dicas, marque sim ou não na tabela e descubra tudo só com dedução. Solução única, sem chute.",
    },
    en: {
      title: "Free online Logic Grid puzzles | Clues and deduction | Puzzled",
      description:
        "Solve logic grid puzzles online for free. Read the clues, mark yes or no on the grid and work out what belongs to each person, at three levels and with a daily challenge.",
      ogDescription: "Read the clues, mark yes or no on the grid and solve it with deduction alone. One solution, no guessing.",
    },
    es: {
      title: "Problemas de lógica online gratis | Tabla con pistas | Puzzled",
      description:
        "Resuelve problemas de lógica online gratis. Lee las pistas, marca sí o no en la tabla y descubre qué corresponde a cada persona, en tres niveles y con desafío del día.",
      ogDescription: "Lee las pistas, marca sí o no en la tabla y resuélvelo solo con deducción. Solución única, sin adivinar.",
    },
  },
  crossword: {
    pt: {
      title: "Palavras cruzadas online grátis | Puzzled",
      description:
        "Faça palavras cruzadas online grátis, em português, no computador ou no celular. Cruzadas novas a cada partida, três níveis de dificuldade e desafio do dia.",
      ogDescription: "Cruzadas novas a cada partida, em três níveis, com desafio do dia e ajuda quando você travar.",
    },
    en: {
      title: "Free online Crossword | Puzzled",
      description:
        "Solve crosswords online for free on your computer or phone. A new crossword every game, three difficulty levels and a daily challenge, no sign-up.",
      ogDescription: "A new crossword every game, in three levels, with a daily challenge and help when you get stuck.",
    },
    es: {
      title: "Crucigrama online gratis | Puzzled",
      description:
        "Resuelve crucigramas online gratis en español, en la computadora o el celular. Un crucigrama nuevo en cada partida, tres niveles de dificultad y desafío del día.",
      ogDescription: "Un crucigrama nuevo en cada partida, en tres niveles, con desafío del día y ayuda cuando te trabes.",
    },
  },
  jigsaw: {
    pt: {
      title: "Quebra-cabeça online de obras de arte grátis | Puzzled",
      description:
        "Monte a Mona Lisa, A Noite Estrelada, O Grito e outras obras em um quebra-cabeça online grátis. Separe as peças por borda, por cor e em caixas com nome.",
      ogDescription: "Obras famosas em quebra-cabeça, de 24 a 240 peças, com caixas para separar as peças do seu jeito.",
    },
    en: {
      title: "Free online art jigsaw puzzles | Puzzled",
      description:
        "Put the Mona Lisa, The Starry Night, The Scream and more together in a free online jigsaw puzzle. Sort pieces by edge, by color and into boxes you name.",
      ogDescription: "Famous paintings as jigsaw puzzles, from 24 to 240 pieces, with boxes to sort the pieces your way.",
    },
    es: {
      title: "Rompecabezas online de obras de arte gratis | Puzzled",
      description:
        "Arma La Gioconda, La noche estrellada, El grito y otras obras en un rompecabezas online gratis. Separa las piezas por borde, por color y en cajas con nombre.",
      ogDescription: "Obras famosas en rompecabezas, de 24 a 240 piezas, con cajas para separar las piezas a tu manera.",
    },
  },
  freecell: {
    pt: {
      title: "FreeCell online grátis | Toda partida tem solução | Puzzled",
      description:
        "Jogue FreeCell online grátis no computador ou no celular, sem cadastro. Todas as partidas têm solução, com dicas, desfazer e número para repetir ou desafiar.",
      ogDescription: "A paciência de cartas abertas e quatro células livres, com dicas de verdade e partidas que sempre têm solução.",
    },
    en: {
      title: "Free online FreeCell | Every deal can be solved | Puzzled",
      description:
        "Play FreeCell online for free on your computer or phone, no sign-up. Every deal has a solution, with hints, undo and deal numbers to replay or share.",
      ogDescription: "The open-card solitaire with four free cells, real hints and deals that always have a solution.",
    },
    es: {
      title: "FreeCell online gratis | Toda partida tiene solución | Puzzled",
      description:
        "Juega FreeCell online gratis en la computadora o el celular, sin registro. Todas las partidas tienen solución, con pistas, deshacer y número para repetir o retar.",
      ogDescription: "El solitario de cartas a la vista y cuatro celdas libres, con pistas de verdad y partidas que siempre tienen solución.",
    },
  },
  poker: {
    pt: {
      title: "Poker Texas Hold'em grátis | Contra o computador | Puzzled",
      description:
        "Jogue Poker Texas Hold'em grátis contra 1 a 5 adversários do computador. Só fichas de brincadeira: sem dinheiro real, sem cadastro e sem prêmios.",
      ogDescription: "Texas Hold'em no navegador contra 1 a 5 adversários do computador, só com fichas de brincadeira.",
    },
    en: {
      title: "Free Texas Hold'em Poker | Against the computer | Puzzled",
      description:
        "Play Texas Hold'em poker for free against 1 to 5 computer opponents. Play chips only: no real money, no sign-up and no prizes.",
      ogDescription: "Texas Hold'em in your browser against 1 to 5 computer opponents, with play chips only.",
    },
    es: {
      title: "Póker Texas Hold'em gratis | Contra la computadora | Puzzled",
      description:
        "Juega Póker Texas Hold'em gratis contra 1 a 5 rivales de la computadora. Solo fichas de juguete: sin dinero real, sin registro y sin premios.",
      ogDescription: "Texas Hold'em en el navegador contra 1 a 5 rivales de la computadora, solo con fichas de juguete.",
    },
  },
  articles: {
    pt: {
      title: "Puzzled | Artigos | Histórias de jogos e tutoriais",
      description:
        "Leia artigos do Puzzled sobre a história de mais de 20 jogos clássicos, do Sudoku ao Mahjong, além de tutoriais de sudoku do básico ao X-Wing, XY-Wing e Swordfish.",
      ogTitle: "Puzzled | Artigos",
      ogDescription: "Histórias de jogos clássicos e guias e estratégias.",
    },
    en: {
      title: "Puzzled | Articles | Game stories and tutorials",
      description:
        "Read Puzzled articles about the history of over 20 classic games, from Sudoku to Mahjong, plus sudoku tutorials from the basics to X-Wing, XY-Wing and Swordfish.",
      ogTitle: "Puzzled | Articles",
      ogDescription: "Stories of classic games, guides and strategies.",
    },
    es: {
      title: "Puzzled | Artículos | Historias de juegos y tutoriales",
      description:
        "Lee artículos de Puzzled sobre la historia de más de 20 juegos clásicos, del Sudoku al Mahjong, además de tutoriales de sudoku desde lo básico hasta X-Wing, XY-Wing y Swordfish.",
      ogTitle: "Puzzled | Artículos",
      ogDescription: "Historias de juegos clásicos, guías y estrategias.",
    },
  },
  about: {
    pt: {
      title: "Sobre o Puzzled | Jogos online, lógica e estratégia",
      description:
        "Conheça o Puzzled: mais de 20 jogos de lógica e reflexo no navegador, artigos sobre a história dos jogos clássicos e tutoriais de sudoku.",
      ogTitle: "Sobre o Puzzled",
      ogDescription: "Jogos online e artigos para quem gosta de resolver problemas, reconhecer padrões e aprender estratégias.",
    },
    en: {
      title: "About Puzzled | Online games, logic and strategy",
      description:
        "Meet Puzzled: over 20 logic and reflex games in your browser, articles about the history of classic games and sudoku tutorials.",
      ogTitle: "About Puzzled",
      ogDescription: "Online games and articles for people who enjoy solving problems, spotting patterns and learning strategies.",
    },
    es: {
      title: "Acerca de Puzzled | Juegos online, lógica y estrategia",
      description:
        "Conoce Puzzled: más de 20 juegos de lógica y reflejos en el navegador, artículos sobre la historia de los juegos clásicos y tutoriales de sudoku.",
      ogTitle: "Acerca de Puzzled",
      ogDescription: "Juegos online y artículos para quien disfruta resolver problemas, reconocer patrones y aprender estrategias.",
    },
  },
  contact: {
    pt: {
      title: "Contato | Puzzled",
      description:
        "Entre em contato com o Puzzled para enviar dúvidas, relatar problemas, sugerir artigos ou tratar de assuntos relacionados ao site.",
    },
    en: {
      title: "Contact | Puzzled",
      description: "Get in touch with Puzzled to ask questions, report problems, suggest articles or discuss anything related to the site.",
    },
    es: {
      title: "Contacto | Puzzled",
      description: "Ponte en contacto con Puzzled para enviar dudas, reportar problemas, sugerir artículos o tratar asuntos relacionados con el sitio.",
    },
  },
  privacy: {
    pt: {
      title: "Política de Privacidade | Puzzled",
      description:
        "Como o Puzzled usa o armazenamento do navegador, cookies de anúncios do Google AdSense, estatísticas de acesso e links de afiliado, e como controlar esses dados.",
    },
    en: {
      title: "Privacy Policy | Puzzled",
      description: "How Puzzled uses browser storage, Google AdSense advertising cookies, visit statistics and affiliate links, and how to control that data.",
    },
    es: {
      title: "Política de Privacidad | Puzzled",
      description: "Cómo Puzzled usa el almacenamiento del navegador, las cookies publicitarias de Google AdSense, estadísticas de visitas y enlaces de afiliado, y cómo controlar esos datos.",
    },
  },
};

/** Palavras-chave em português (as páginas já existiam assim). */
const ptKeywords: Partial<Record<PageKey, string[]>> = {
  home: ["Puzzled", "jogos online", "sudoku online", "snake online", "quebra-cabeça deslizante", "tutoriais de sudoku"],
  sudoku: ["sudoku", "free sudoku online", "math game", "numbers game", "organize os números", "técnicas de sudoku"],
  "killer-sudoku": ["killer sudoku", "killer sudoku online", "sudoku de soma", "sudoku com gaiolas", "regra dos 45"],
  "sudoku-diagonal": ["sudoku diagonal", "sudoku x", "sudoku diagonal online", "variante de sudoku"],
  snake: ["play snake", "jogo da cobra", "jogo da cobrinha", "serpente", "jogue snake gratis", "snake online gratis"],
  slide: ["quebra-cabeça deslizante", "slide puzzle", "jogo dos números", "organize os números", "puzzle de peças"],
  tetris: ["blocos em queda", "jogo de blocos", "jogo de encaixar peças", "puzzle de ação", "jogos clássicos"],
  boxes: ["sokoban online", "empurra caixas", "jogo de empurrar caixas", "puzzle de lógica", "sokoban grátis"],
  memory: ["jogo da memória", "jogo da memória online", "jogo de pares", "memória", "concentração", "jogo de cartas"],
  "2048": ["2048", "2048 online", "jogo 2048", "jogo de juntar números", "puzzle de números", "jogos de lógica"],
  wordsearch: ["caça-palavras", "caça palavras online", "jogo de palavras", "sopa de letras", "passatempo", "caça-palavras grátis"],
  ligue4: ["quatro em linha", "quatro em linha online", "jogo de alinhar 4", "jogo contra o computador", "jogo para 2 jogadores"],
  minesweeper: ["campo minado", "campo minado online", "jogar campo minado", "minesweeper", "jogo de lógica", "jogos clássicos"],
  paddle: ["jogo de raquete", "jogo de pingue-pongue", "tênis de mesa online", "jogo para 2 jogadores", "jogos clássicos de fliperama"],
  senha: ["jogo da senha", "senha de cores", "adivinhar cores", "jogo de dedução", "jogo de lógica online"],
  takuzu: ["takuzu", "binário", "binairo", "jogo binário", "puzzle de 0 e 1", "jogos de lógica"],
  lights: ["apague as luzes", "jogo de lógica", "puzzle de luzes", "quebra-cabeça online"],
  solitaire: ["paciência", "paciência online", "jogo de cartas", "klondike", "solitaire", "paciência grátis"],
  nonogram: ["nonograma", "nonograma online", "jogo de lógica", "pintar por números"],
  reversi: ["reversi online", "jogar reversi", "jogo de tabuleiro", "jogo contra o computador", "jogo para 2 jogadores"],
  calcudoku: ["calcudoku", "calcudoku online", "puzzle de contas", "jogo de matemática", "quebra-cabeça de lógica"],
  meteoros: ["jogo de nave", "jogo de asteroides", "meteoros online", "nave espacial", "jogo de tiro no espaço", "arcade online"],
  flood: ["maré de cores", "jogo de inundar", "jogo de cores", "puzzle de cores", "jogo de lógica"],
  breakout: ["quebra-blocos", "quebra tijolos", "breakout online", "jogo de tijolinhos", "jogo da raquete e bolinha", "jogos de arcade"],
  kakuro: ["kakuro", "kakuro online", "cross sums", "palavras cruzadas de números", "jogo de lógica", "somas"],
  buraco: ["buraco", "buraco online", "jogar buraco", "buraco grátis", "buraco contra o computador", "buraco fechado", "buraco aberto", "canastra", "jogo de cartas"],
  poker: ["poker", "texas hold'em", "poker grátis", "poker contra o computador", "poker sem dinheiro", "jogo de cartas", "regras do poker"],
  ludo: ["ludo", "ludo online", "jogar ludo", "ludo grátis", "ludo contra o computador", "jogo para 4 jogadores", "jogo de tabuleiro"],
  blackjack: ["blackjack", "blackjack online", "jogo 21", "vinte e um", "blackjack grátis", "estratégia básica blackjack", "jogo de cartas"],
  bottles: ["garrafas coloridas", "jogo das garrafas", "jogo de separar cores", "jogo de organizar líquidos", "separar líquidos por cor", "jogo de garrafas online", "jogo de lógica"],
  naval: ["batalha naval", "batalha naval online", "jogar batalha naval", "batalha naval grátis", "batalha naval contra o computador", "jogo de navios", "jogo de tabuleiro"],
  secretWord: ["palavra secreta", "jogo de adivinhar palavras", "jogo da palavra do dia", "adivinhe a palavra", "jogo de palavras", "jogo de 5 letras"],
  "logic-grid": ["problemas de lógica", "problema de lógica online", "jogo de lógica com dicas", "tabela de lógica", "teste de Einstein", "logic grid", "passatempo de lógica"],
  crossword: ["palavras cruzadas", "palavras cruzadas online", "cruzadas grátis", "cruzadinha", "palavras cruzadas em português", "jogo de palavras"],
  popcorn: ["tatu pipoca", "jogo do tatu", "jogo de labirinto", "jogo de pipoca", "jogo de fases online", "jogo de ação grátis"],
  jigsaw: ["quebra-cabeça", "quebra-cabeça online", "quebra-cabeça de arte", "quebra-cabeça de quadros famosos", "mona lisa", "a noite estrelada", "o grito"],
  freecell: ["freecell", "freecell online", "freecell grátis", "paciência freecell", "jogo de cartas", "paciência com solução", "células livres"],
  mahjong: ["mahjong", "mahjong paciência", "mahjong solitaire", "jogo de pares", "jogo de peças", "jogos de lógica"],
  about: ["sobre o Puzzled", "jogos de lógica", "jogos clássicos", "sudoku", "snake", "quebra-cabeça deslizante", "tutoriais de sudoku", "estratégia"],
};

export function getPageText(page: PageKey, language: Language) {
  return pageText[page][language];
}

/** hreflang: a mesma página em cada idioma, mais o x-default em português. */
export function languageAlternates(path: string) {
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[htmlLang[locale]] = absoluteUrl(path, locale);
  }
  languages["x-default"] = absoluteUrl(path, "pt");
  return languages;
}

/** Imagem da prévia do link no WhatsApp e nas redes. O openGraph de cada página substitui o do layout, então precisa repeti-la. */
const shareImage = { url: `${SITE_URL}/icon.jpeg`, width: 1080, height: 1080 };

export function buildPageMetadata(page: PageKey, language: Language): Metadata {
  const text = pageText[page][language];
  const path = allPagePaths[page];
  const url = absoluteUrl(path, language);
  return {
    title: text.title,
    description: text.description,
    keywords: language === "pt" ? ptKeywords[page] : undefined,
    alternates: {
      canonical: url,
      languages: languageAlternates(path),
    },
    openGraph: {
      title: text.ogTitle ?? text.title,
      description: text.ogDescription ?? text.description,
      url,
      siteName: "Puzzled",
      locale: ogLocale[language],
      type: "website",
      images: [shareImage],
    },
  };
}

/** Dados do aplicativo instalável em cada idioma (app/manifests/[file]/route.ts). */
export function manifestPath(language: Language) {
  return `/manifests/${language}.webmanifest`;
}

/** Metadata comum a todas as páginas de um idioma (definida no layout raiz). */
export function buildBaseMetadata(language: Language): Metadata {
  const home = pageText.home[language];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: home.ogTitle ?? home.title, template: "%s" },
    description: home.description,
    applicationName: "Puzzled",
    authors: [{ name: "Puzzled" }],
    creator: "Puzzled",
    publisher: "Puzzled",
    manifest: manifestPath(language),
    icons: {
      icon: [
        { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
    appleWebApp: { capable: true, title: "Puzzled", statusBarStyle: "default" },
    openGraph: {
      title: home.ogTitle ?? home.title,
      description: home.ogDescription ?? home.description,
      url: absoluteUrl("/", language),
      siteName: "Puzzled",
      locale: ogLocale[language],
      type: "website",
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: home.ogTitle ?? home.title,
      description: home.ogDescription ?? home.description,
      images: [shareImage.url],
    },
  };
}

/** viewportFit "cover" faz valer os env(safe-area-inset-*) da barra inferior no aplicativo do iPhone. */
export const baseViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};
