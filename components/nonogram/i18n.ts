import type { Language } from "@/lib/i18n";

/**
 * Textos do Nonograma nos três idiomas. Ficam aqui, e não em locales/*.json, para o jogo
 * não disputar os arquivos de tradução com os outros jogos: o componente do jogo junta este
 * namespace ("nonogram") ao dicionário do site com <MessagesExtension>.
 */
const pt = {
  title: "Nonograma",
  menu: {
    subtitle:
      "Pinte as casas certas e revele a figura escondida.\nOs números de cada linha e coluna dizem o tamanho dos blocos pintados, em ordem. Tudo se resolve com lógica, sem chute.",
    tagline: "Use as pistas das linhas e colunas para revelar a figura.",
    play: "Novo jogo",
    continue: "Continuar partida",
    daily: "Desafio do dia",
    dailyDone: "Desafio do dia ✓",
    settings: "Configurações",
    share: "Compartilhar resultado",
    bestTime: "Melhor tempo {value}",
    solved: "Resolvidos {value}",
  },
  settings: {
    title: "Configurações",
    back: "Voltar",
    size: "Tamanho do tabuleiro",
    sizes: { "5": "Fácil · 5x5", "10": "Médio · 10x10", "15": "Difícil · 15x15" },
    sound: "Sons",
    showMistakes: "Destacar casas pintadas por engano",
    soundOn: "Som ligado",
    soundOff: "Som desligado",
  },
  hud: {
    size: "Tabuleiro {size}",
    daily: "Desafio do dia",
  },
  records: {
    title: "Recordes",
    none: "--",
  },
  help: {
    line1:
      "Clique ou toque numa casa para pintá-la. Use a ferramenta X (ou o botão direito do mouse) para marcar casas que com certeza ficam vazias. Arraste para pintar várias casas da mesma linha.",
    line2:
      "Cada número é um bloco de casas pintadas seguidas, na ordem em que aparecem. Entre dois blocos há pelo menos uma casa vazia. Os números ficam apagados quando o bloco está completo.",
    line3: "Teclado: setas movem o cursor, Espaço pinta, X marca e Ctrl+Z desfaz.",
  },
  victory: {
    title: "Figura revelada!",
    description: "Você resolveu o nonograma só com lógica.",
    dailyDescription: "Você resolveu o desafio do dia. Volte amanhã para um novo.",
    time: "Tempo {value}",
    hints: "Dicas usadas {value}",
    retry: "Novo jogo",
    menu: "Voltar ao menu",
  },
  share: {
    message: "Resolvi um Nonograma {size} em {time} no Puzzled.",
    copied:
      "Texto de compartilhamento copiado para a área de transferência; use o atalho Ctrl + V ou o menu de contexto \"Colar\" no local onde deseja compartilhar!",
  },
  board: {
    label: "Tabuleiro do nonograma",
    tools: "Ferramenta",
    fill: "Pintar",
    cross: "Marcar X",
    rowClue: "Linha {index}: {clue}",
    colClue: "Coluna {index}: {clue}",
    cell: "Linha {row}, coluna {col}: {state}",
    empty: "vazia",
    filled: "pintada",
    crossed: "marcada com X",
  },
  layout: {
    games: "Jogos",
    breadcrumb: "Trilha de navegação",
    howToPlay: "Como jogar",
    nextStep: "Próximo passo",
    minutes: "{count} min",
    readArticle: "Ler o artigo",
    nextStepTitle: "A história e a estratégia do nonograma",
    time: "Tempo",
    hints: "Dicas",
    newGame: "Novo jogo",
    menu: "Menu",
    undo: "Desfazer",
    clear: "Limpar",
    hint: "Dica",
    keyClick: "Clique",
    keyTap: "Toque",
    keyRight: "Botão direito",
    keyDrag: "Arraste",
    share: "Compartilhar",
    settings: "Ajustes",
  },
};

type NonogramMessages = typeof pt;

const en: NonogramMessages = {
  title: "Nonogram",
  menu: {
    subtitle:
      "Fill in the right cells and reveal the hidden picture.\nThe numbers on each row and column give the length of the filled blocks, in order. Every puzzle is solved with logic alone, no guessing.",
    tagline: "Use the row and column clues to reveal the picture.",
    play: "New game",
    continue: "Continue game",
    daily: "Daily challenge",
    dailyDone: "Daily challenge ✓",
    settings: "Settings",
    share: "Share result",
    bestTime: "Best time {value}",
    solved: "Solved {value}",
  },
  settings: {
    title: "Settings",
    back: "Back",
    size: "Board size",
    sizes: { "5": "Easy · 5x5", "10": "Medium · 10x10", "15": "Hard · 15x15" },
    sound: "Sounds",
    showMistakes: "Highlight cells filled by mistake",
    soundOn: "Sound on",
    soundOff: "Sound off",
  },
  hud: {
    size: "Board {size}",
    daily: "Daily challenge",
  },
  records: {
    title: "Records",
    none: "--",
  },
  help: {
    line1:
      "Click or tap a cell to fill it. Use the X tool (or the right mouse button) to mark cells you know stay empty. Drag to fill several cells in the same line.",
    line2:
      "Each number is a block of consecutive filled cells, in the order shown. There is at least one empty cell between two blocks. Numbers fade once their block is complete.",
    line3: "Keyboard: arrows move the cursor, Space fills, X marks and Ctrl+Z undoes.",
  },
  victory: {
    title: "Picture revealed!",
    description: "You solved the nonogram with logic alone.",
    dailyDescription: "You solved today's challenge. Come back tomorrow for a new one.",
    time: "Time {value}",
    hints: "Hints used {value}",
    retry: "New game",
    menu: "Back to menu",
  },
  share: {
    message: "I solved a {size} Nonogram in {time} on Puzzled.",
    copied: "Share text copied to the clipboard; press Ctrl + V or use \"Paste\" wherever you want to share it!",
  },
  board: {
    label: "Nonogram board",
    tools: "Tool",
    fill: "Fill",
    cross: "Mark X",
    rowClue: "Row {index}: {clue}",
    colClue: "Column {index}: {clue}",
    cell: "Row {row}, column {col}: {state}",
    empty: "empty",
    filled: "filled",
    crossed: "marked with X",
  },
  layout: {
    games: "Games",
    breadcrumb: "Breadcrumb",
    howToPlay: "How to play",
    nextStep: "Next step",
    minutes: "{count} min",
    readArticle: "Read the article",
    nextStepTitle: "The history and strategy of the nonogram",
    time: "Time",
    hints: "Hints",
    newGame: "New game",
    menu: "Menu",
    undo: "Undo",
    clear: "Clear",
    hint: "Hint",
    keyClick: "Click",
    keyTap: "Tap",
    keyRight: "Right click",
    keyDrag: "Drag",
    share: "Share",
    settings: "Settings",
  },
};

const es: NonogramMessages = {
  title: "Nonograma",
  menu: {
    subtitle:
      "Pinta las casillas correctas y descubre la figura escondida.\nLos números de cada fila y columna indican el tamaño de los bloques pintados, en orden. Todo se resuelve con lógica, sin adivinar.",
    tagline: "Usa las pistas de filas y columnas para revelar la figura.",
    play: "Nuevo juego",
    continue: "Continuar partida",
    daily: "Desafío del día",
    dailyDone: "Desafío del día ✓",
    settings: "Configuración",
    share: "Compartir resultado",
    bestTime: "Mejor tiempo {value}",
    solved: "Resueltos {value}",
  },
  settings: {
    title: "Configuración",
    back: "Volver",
    size: "Tamaño del tablero",
    sizes: { "5": "Fácil · 5x5", "10": "Medio · 10x10", "15": "Difícil · 15x15" },
    sound: "Sonidos",
    showMistakes: "Resaltar casillas pintadas por error",
    soundOn: "Sonido activado",
    soundOff: "Sonido desactivado",
  },
  hud: {
    size: "Tablero {size}",
    daily: "Desafío del día",
  },
  records: {
    title: "Récords",
    none: "--",
  },
  help: {
    line1:
      "Haz clic o toca una casilla para pintarla. Usa la herramienta X (o el botón derecho del ratón) para marcar casillas que seguro quedan vacías. Arrastra para pintar varias casillas de la misma línea.",
    line2:
      "Cada número es un bloque de casillas pintadas seguidas, en el orden en que aparecen. Entre dos bloques hay al menos una casilla vacía. Los números se atenúan cuando el bloque está completo.",
    line3: "Teclado: las flechas mueven el cursor, Espacio pinta, X marca y Ctrl+Z deshace.",
  },
  victory: {
    title: "¡Figura revelada!",
    description: "Resolviste el nonograma solo con lógica.",
    dailyDescription: "Resolviste el desafío del día. Vuelve mañana para uno nuevo.",
    time: "Tiempo {value}",
    hints: "Pistas usadas {value}",
    retry: "Nuevo juego",
    menu: "Volver al menú",
  },
  share: {
    message: "Resolví un Nonograma {size} en {time} en Puzzled.",
    copied:
      "Texto copiado al portapapeles; usa Ctrl + V o la opción \"Pegar\" donde quieras compartirlo.",
  },
  board: {
    label: "Tablero del nonograma",
    tools: "Herramienta",
    fill: "Pintar",
    cross: "Marcar X",
    rowClue: "Fila {index}: {clue}",
    colClue: "Columna {index}: {clue}",
    cell: "Fila {row}, columna {col}: {state}",
    empty: "vacía",
    filled: "pintada",
    crossed: "marcada con X",
  },
  layout: {
    games: "Juegos",
    breadcrumb: "Ruta de navegación",
    howToPlay: "Cómo jugar",
    nextStep: "Siguiente paso",
    minutes: "{count} min",
    readArticle: "Leer el artículo",
    nextStepTitle: "La historia y la estrategia del nonograma",
    time: "Tiempo",
    hints: "Pistas",
    newGame: "Nuevo juego",
    menu: "Menú",
    undo: "Deshacer",
    clear: "Limpiar",
    hint: "Pista",
    keyClick: "Clic",
    keyTap: "Toca",
    keyRight: "Botón derecho",
    keyDrag: "Arrastra",
    share: "Compartir",
    settings: "Ajustes",
  },
};

export const nonogramMessages: Record<Language, { nonogram: NonogramMessages }> = {
  pt: { nonogram: pt },
  en: { nonogram: en },
  es: { nonogram: es },
};
