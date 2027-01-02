import { isHiddenArticle } from "@/lib/hidden-games";

export type Article = {
  slug: string;
  title: string;
  description: string;
  category: "História dos jogos" | "Tutorial de sudoku" | "Outros";
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  keywords: string[];
  localizedContentKey?: string;
  callToAction: {
    href: string;
    label: string;
  };
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
};

const allArticles: Article[] = [
  {
    slug: "mude-sua-vida-controlando-seus-habitos",
    title: "Mude sua Vida Controlando seus Hábitos",
    description:
      "Entenda como hábitos moldam comportamento, conheça o ciclo de gatilho, ação e recompensa e veja três livros que ajudam a construir rotinas mais saudáveis.",
    category: "Outros",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 9,
    keywords: ["hábitos", "crescimento pessoal", "mini hábitos", "hábitos atômicos", "o poder do hábito"],
    localizedContentKey: "habitControl",
    callToAction: {
      href: "/articles",
      label: "Ver mais artigos",
    },
    sections: [],
  },
  {
    slug: "historia-do-sudoku",
    title: "A história do Sudoku: dos quadrados latinos ao passatempo global",
    description:
      "Entenda como o Sudoku nasceu de ideias matemáticas antigas, ganhou uma forma moderna em revistas japonesas e virou um clássico dos jornais e dos celulares.",
    category: "História dos jogos",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 6,
    keywords: ["história do sudoku", "sudoku", "quadrado latino", "jogo de lógica", "puzzle numérico"],
    callToAction: {
      href: "/sudoku",
      label: "Jogar Sudoku",
    },
    sections: [
      {
        heading: "Antes do nome Sudoku",
        paragraphs: [
          "O Sudoku parece um jogo de números, mas sua essência é lógica espacial. A ideia de organizar símbolos em uma grade sem repetir elementos aparece nos quadrados latinos, estudados muito antes de o passatempo chegar aos jornais. Neles, cada símbolo precisa aparecer uma vez em cada linha e em cada coluna.",
          "A diferença do Sudoku moderno está na divisão em regiões. O tabuleiro mais comum usa 9 linhas, 9 colunas e 9 blocos 3x3. Essa terceira camada muda tudo: uma decisão em um canto do tabuleiro pode limitar uma casa distante, porque linhas, colunas e blocos se cruzam o tempo todo.",
        ],
      },
      {
        heading: "A forma moderna",
        paragraphs: [
          "O formato que reconhecemos hoje ganhou força em revistas de passatempo no fim do século XX. A versão japonesa popularizou o nome Sudoku, uma abreviação ligada à ideia de que os dígitos devem permanecer únicos. O nome ficou curto, memorável e perfeito para capas de revista.",
          "Quando jornais europeus e americanos passaram a publicar desafios diários, o Sudoku encontrou seu ritual: uma grade pela manhã, uma pausa no almoço, alguns minutos antes de dormir. A regra simples permitia começar rápido; a profundidade aparecia quando o jogador tentava resolver sem adivinhar.",
        ],
      },
      {
        heading: "Por que continua atual",
        paragraphs: [
          "O Sudoku funciona porque o progresso é visível. Uma casa resolvida abre uma linha, uma linha abre um bloco, um candidato removido revela uma nova pista. Mesmo técnicas avançadas, como X-Wing ou Swordfish, seguem a mesma promessa: observar restrições e transformar incerteza em conclusão.",
          "No Puzzled, tratamos Sudoku como jogo e como estudo. O tabuleiro online permite jogar; os tutoriais ajudam a nomear padrões que muitos jogadores já percebem intuitivamente. Aprender a técnica dá vocabulário para resolver puzzles difíceis com calma.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-killer-sudoku",
    title: "Killer Sudoku: história, combinações e a regra dos 45",
    description:
      "Conheça a origem japonesa do Killer Sudoku, como ele chegou aos jornais britânicos e as três ideias que resolvem quase toda gaiola: combinações, dígitos obrigatórios e a regra dos 45.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["killer sudoku", "história do killer sudoku", "regra dos 45", "sudoku de soma", "gaiolas sudoku"],
    callToAction: {
      href: "/killer-sudoku",
      label: "Jogar Killer Sudoku",
    },
    sections: [
      {
        heading: "Um Sudoku que também é conta",
        paragraphs: [
          "O Killer Sudoku mantém a regra clássica: cada linha, coluna e bloco 3×3 recebe os números de 1 a 9 sem repetir. A diferença está nas gaiolas, grupos de casas contornados por uma linha tracejada com um número no canto. Os dígitos de cada gaiola precisam somar esse número e não podem se repetir dentro dela.",
          "Na maioria dos puzzles não há nenhum número inicial. Toda a informação está nas somas, por isso o jogo mistura dois tipos de raciocínio: a eliminação típica do Sudoku e a aritmética das combinações, parecida com a do Kakuro.",
        ],
      },
      {
        heading: "Do Japão para os jornais",
        paragraphs: [
          "No Japão, a ideia circulava com o nome samunamupure, algo como \"sum number place\", o lugar dos números com soma. O autor de puzzles Tetsuya Nishio costuma ser apontado como quem desenvolveu o formato, a partir de uma ideia de uma estudante.",
          "Fora do Japão, a estreia veio em 2005, no jornal britânico The Times, no auge da febre do Sudoku. O nome Killer, \"matador\", vendia a promessa de um Sudoku mais cruel, e a variante virou presença fixa em jornais, revistas e aplicativos.",
        ],
      },
      {
        heading: "Combinações que se resolvem sozinhas",
        paragraphs: [
          "Algumas gaiolas têm uma única combinação possível. Duas casas que somam 3 só podem ser 1 e 2; duas que somam 17 só podem ser 8 e 9. Três casas somando 6 são sempre 1, 2 e 3, e três somando 24 são sempre 7, 8 e 9. Vale decorar os extremos: são eles que abrem o tabuleiro.",
          "Mesmo quando há mais de uma combinação, um número pode aparecer em todas. Uma gaiola de duas casas que soma 10 pode ser 1+9, 2+8, 3+7 ou 4+6, mas nunca 5+5. Se uma gaiola obrigatória fica inteira dentro de uma linha, coluna ou bloco, os dígitos dela saem das outras casas dessa região.",
        ],
      },
      {
        heading: "A regra dos 45",
        paragraphs: [
          "Cada linha, coluna e bloco soma 1+2+…+9 = 45. Quando as gaiolas que cabem inteiras num bloco somam, por exemplo, 38, e só uma casa do bloco fica de fora delas, essa casa vale 7. É o chamado innie. O raciocínio inverso também vale: se as gaiolas que tocam um bloco somam 52 e só uma casa delas fica do lado de fora, essa casa é 7, o outie.",
          "A mesma conta funciona para duas linhas juntas (90) ou três (135). Nos níveis Difícil e Especialista do Puzzled, os puzzles foram gerados para exigir passos como esse, mas todos podem ser resolvidos sem chute. O botão de candidatos automáticos já descarta números que não fecham a soma da gaiola, o que ajuda a enxergar as combinações.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-sudoku-diagonal",
    title: "Sudoku Diagonal: de onde veio e como usar as diagonais",
    description:
      "O Sudoku Diagonal, ou Sudoku X, acrescenta as duas diagonais às regras do Sudoku. Veja como a variante surgiu, por que ela pede menos pistas e quais técnicas mudam.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 5,
    keywords: ["sudoku diagonal", "sudoku x", "variantes de sudoku", "estratégia sudoku diagonal"],
    callToAction: {
      href: "/sudoku-diagonal",
      label: "Jogar Sudoku Diagonal",
    },
    sections: [
      {
        heading: "Uma regra a mais",
        paragraphs: [
          "O Sudoku Diagonal, também chamado de Sudoku X, segue tudo o que o Sudoku clássico pede e acrescenta duas regiões: as diagonais que ligam os cantos opostos do tabuleiro. Cada uma delas também precisa ter os números de 1 a 9, sem repetir.",
          "Parece pouco, mas são 17 casas com uma restrição extra. A casa do centro pertence às duas diagonais ao mesmo tempo, e cada casa diagonal passa a enxergar quatro regiões em vez de três.",
        ],
      },
      {
        heading: "Do quadrado latino às bancas",
        paragraphs: [
          "A ideia de diagonais sem repetição é antiga: quadrados mágicos e alguns quadrados latinos estudados por matemáticos já exigiam que as diagonais também fossem completas. Quando o Sudoku explodiu nos jornais em meados dos anos 2000, editores buscaram variações que mantivessem a regra fácil de explicar, e o X nas diagonais virou uma das mais populares.",
          "Hoje ele aparece em revistas de passatempos, livros de variantes e aplicativos, quase sempre com as diagonais sombreadas, como no tabuleiro do Puzzled.",
        ],
      },
      {
        heading: "Menos pistas, mais conexões",
        paragraphs: [
          "Como há mais restrições, um Sudoku Diagonal precisa de menos números iniciais para ter solução única. Os puzzles de nível Especialista do Puzzled começam com cerca de 18 pistas, número que no Sudoku clássico já seria raríssimo.",
          "Essa economia muda o ritmo: no começo parece não haver nada a fazer, até que uma diagonal quase completa entrega um single escondido. Por isso vale varrer as diagonais com a mesma atenção que se dá a linhas e colunas.",
        ],
      },
      {
        heading: "Técnicas que mudam",
        paragraphs: [
          "Os candidatos travados ganham novas combinações. Se, dentro de um bloco, um número só pode ficar nas casas da diagonal, ele sai do resto da diagonal; e se, na diagonal, ele só cabe dentro de um bloco, sai do resto daquele bloco.",
          "Algumas técnicas avançadas precisam de cuidado: o Retângulo Único, por exemplo, não vale quando um dos cantos está numa diagonal, porque trocar os números quebraria a regra do X. No Puzzled, o botão de candidatos automáticos e o Promover singles já levam as diagonais em conta.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-snake",
    title: "A história do Snake: da sala de arcade ao jogo da cobrinha no bolso",
    description:
      "Conheça a trajetória do Snake, o jogo de reflexo e planejamento que atravessou arcades, computadores, celulares clássicos e navegadores modernos.",
    category: "História dos jogos",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 5,
    keywords: ["história do snake", "jogo da cobrinha", "snake online", "arcade", "jogos clássicos"],
    callToAction: {
      href: "/snake",
      label: "Jogar Snake",
    },
    sections: [
      {
        heading: "Um labirinto que cresce",
        paragraphs: [
          "Snake pertence a uma família antiga de jogos em que o jogador controla uma linha em movimento constante. A meta é simples: coletar comida, crescer e evitar colisões. Essa estrutura cria uma tensão elegante, porque cada ponto conquistado também torna o próximo movimento mais perigoso.",
          "Nos arcades e computadores, jogos de trilha já exploravam a ideia de ocupar espaço. O Snake simplificou o conceito até restar uma pergunta clara: você consegue planejar o próximo caminho antes que seu próprio corpo feche a saída?",
        ],
      },
      {
        heading: "A cobrinha dos celulares",
        paragraphs: [
          "A popularidade explodiu quando o jogo chegou a celulares de teclado físico. A tela pequena não era uma limitação; era parte do charme. As quatro direções cabiam perfeitamente no teclado, as partidas duravam poucos minutos e o recorde local virava assunto entre amigos.",
          "Essa fase transformou Snake em memória coletiva. Para muita gente, foi um dos primeiros jogos sempre disponíveis no bolso, antes das lojas de aplicativos, dos rankings online e dos gráficos complexos.",
        ],
      },
      {
        heading: "Estratégia em tempo real",
        paragraphs: [
          "Apesar da aparência minimalista, Snake recompensa leitura de espaço. Jogadores experientes evitam becos sem saída, criam rotas largas, circulam pelas bordas e só cortam caminho quando têm certeza de que a cabeça não será encurralada.",
          "A versão do Puzzled mantém essa tensão: reflexo importa, mas estratégia importa mais quando a cobra cresce. O desafio não é apenas alcançar a comida; é continuar tendo um plano depois dela.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-slide-puzzle",
    title: "A história do Slide Puzzle: o desafio de deslizar peças até a ordem",
    description:
      "Do quebra-cabeça de 15 peças aos tabuleiros digitais, veja por que o Slide Puzzle continua sendo um exercício direto de ordem, espaço e planejamento.",
    category: "História dos jogos",
    publishedAt: "2026-04-09",
    updatedAt: "2026-12-31",
    readingMinutes: 5,
    keywords: ["história do slide puzzle", "quebra-cabeça deslizante", "quebra-cabeça de 15", "puzzle deslizante"],
    callToAction: {
      href: "/slide",
      label: "Jogar Quebra-cabeça deslizante",
    },
    sections: [
      {
        heading: "O quebra-cabeça de 15",
        paragraphs: [
          "O Slide Puzzle clássico usa uma moldura, quinze peças numeradas e um espaço vazio. O objetivo é reorganizar as peças em sequência, movendo apenas as peças vizinhas ao espaço livre. Essa regra mínima cria uma consequência importante: não basta saber onde uma peça deve ficar, é preciso preparar caminho para que ela chegue lá.",
          "A febre do puzzle de 15 peças mostrou como um objeto pequeno podia gerar discussões enormes. Algumas configurações são resolvíveis; outras, se montadas incorretamente, não têm solução dentro das regras. Essa relação entre embaralhamento e paridade virou parte da matemática por trás do jogo.",
        ],
      },
      {
        heading: "Do bolso para a tela",
        paragraphs: [
          "A versão física depende de trilhos e peças que deslizam. A versão digital preserva o raciocínio e acrescenta cronômetro, contador de movimentos, tamanhos variados de tabuleiro e reinícios rápidos. O jogador pode tentar um método tranquilo ou perseguir uma solução cada vez mais curta.",
          "No Brasil, nomes como jogo do 15 e quebra-cabeça deslizante aparecem para descrever a mesma sensação: olhar uma ordem quase correta e descobrir qual pequeno movimento desfaz ou resolve o nó.",
        ],
      },
      {
        heading: "Como pensar o tabuleiro",
        paragraphs: [
          "Um método comum é resolver por camadas: fechar a primeira linha, depois a segunda, depois reduzir o problema até o canto final. A tentação é mover a peça desejada diretamente; o jogo ensina a pensar no conjunto, porque o espaço vazio também é uma peça estratégica.",
          "No Puzzled, o Slide Puzzle é direto: clique ou toque uma peça vizinha ao vazio e acompanhe tempo e movimentos. O desafio real está em criar ordem sem destruir a parte que você já organizou.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-jogo-da-memoria",
    title: "A história do jogo da memória: das cartas viradas ao tabuleiro na tela",
    description:
      "Veja como o jogo da memória passou de brincadeira com baralho a clássico de mesa, por que ele treina atenção e quais estratégias ajudam a achar os pares com menos jogadas.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 5,
    keywords: ["história do jogo da memória", "jogo da memória", "concentration", "jogo de pares", "memória de trabalho"],
    callToAction: {
      href: "/memory",
      label: "Jogar Jogo da memória",
    },
    sections: [
      {
        heading: "Um jogo de baralho sem dono",
        paragraphs: [
          "Antes de virar caixa de brinquedo, o jogo da memória era uma brincadeira de baralho. As cartas eram espalhadas viradas para baixo e cada jogador virava duas por vez: se formassem um par, como dois reis ou dois setes, ficavam com ele; se não, voltavam para a mesa. Em inglês, a brincadeira ficou conhecida como Concentration, nome que resume bem o que ela exige.",
          "Como muitos jogos de cartas tradicionais, ele não tem um inventor conhecido. A regra é tão simples que passa de uma geração para outra sem precisar de manual: virar, olhar, lembrar e tentar de novo.",
        ],
      },
      {
        heading: "Da televisão às caixas de figuras",
        paragraphs: [
          "Em 1958, a televisão americana estreou um programa de auditório chamado Concentration, em que os participantes viravam painéis de um grande quadro em busca de pares de prêmios. O formato durou anos no ar e ajudou a popularizar a ideia de procurar pares escondidos.",
          "Em 1959, a editora alemã Ravensburger lançou o Memory, um jogo com cartas ilustradas no lugar do baralho. As figuras deixaram a brincadeira acessível para crianças que ainda não sabem ler e transformaram o jogo da memória em presença garantida em casas e escolas. Desde então surgiram versões com animais, letras, bandeiras, personagens e praticamente qualquer tema.",
        ],
      },
      {
        heading: "O que o jogo exercita",
        paragraphs: [
          "O jogo da memória trabalha a chamada memória de trabalho: a capacidade de guardar por alguns instantes onde cada figura apareceu enquanto você decide a próxima jogada. Ele também exige atenção, porque uma carta vista de relance no começo da partida pode ser exatamente a que fecha um par dez jogadas depois.",
          "Por isso o jogo é usado em salas de aula e atividades de estímulo cognitivo. Não é uma fórmula mágica para melhorar a memória, mas é um exercício leve, divertido e fácil de repetir.",
        ],
      },
      {
        heading: "Estratégias para fazer menos jogadas",
        paragraphs: [
          "No começo, toda carta é novidade, então vale explorar: vire cartas que você ainda não viu em vez de repetir as conhecidas. Quando a primeira carta da jogada revelar uma figura que você já viu antes, use a segunda para fechar o par na hora.",
          "Organizar o tabuleiro na cabeça também ajuda. Muitos jogadores varrem as cartas em ordem, linha por linha, e associam cada figura a uma posição com uma frase curta, como \"gato no canto\" ou \"sol no meio da segunda linha\". Dizer o nome em voz baixa ou criar pequenas histórias torna as lembranças mais firmes.",
          "No Puzzled, o Jogo da memória tem quatro tamanhos de tabuleiro, do Fácil, com 6 pares, ao Expert, com 18. Cada nível guarda seu melhor tempo e o menor número de jogadas no seu navegador. Comece pelo tamanho que parecer confortável e aumente quando estiver fechando os pares sem esforço.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-kakuro",
    title: "A história do Kakuro: as palavras cruzadas que trocaram letras por somas",
    description:
      "Conheça a origem do Kakuro, das Cross Sums das revistas americanas ao nome japonês, e aprenda as estratégias que resolvem o puzzle sem chutar.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["história do kakuro", "kakuro", "cross sums", "como jogar kakuro", "estratégia de kakuro", "palavras cruzadas de números"],
    callToAction: {
      href: "/kakuro",
      label: "Jogar Kakuro",
    },
    sections: [
      {
        heading: "Palavras cruzadas sem letras",
        paragraphs: [
          "O Kakuro tem a cara de uma palavra cruzada: uma grade com casas pretas e brancas e pistas que apontam para a direita e para baixo. A diferença é que, em vez de palavras, cada sequência de casas brancas recebe dígitos de 1 a 9. A pista diz quanto essa sequência precisa somar, e nenhum dígito pode se repetir dentro dela.",
          "Essa regra curta esconde um puzzle de lógica pura. Não é preciso fazer contas difíceis: as somas vão no máximo até 45 (1+2+...+9). O desafio está em cruzar informações, porque cada casa branca pertence a uma sequência horizontal e a uma vertical ao mesmo tempo.",
        ],
      },
      {
        heading: "De Cross Sums a Kakuro",
        paragraphs: [
          "O jogo nasceu nas revistas de passatempo dos Estados Unidos com o nome Cross Sums, ou somas cruzadas. Em 1966, o canadense Jacob E. Funk, funcionário da editora Dell Magazines, deu esse nome em inglês ao puzzle, que também circulou como Cross Addition.",
          "No Japão, o puzzle ganhou o nome kasan kurosu, algo como cruzadinha de adição, que foi encurtado para Kakuro. Por lá, ele foi o puzzle de lógica mais popular das publicações impressas até 1992, quando o Sudoku tomou o primeiro lugar. Quando o Sudoku virou febre no Ocidente, nos anos 2000, jornais britânicos como The Guardian, The Telegraph e Daily Mail passaram a publicar também o Kakuro, e o nome japonês acabou adotado no mundo todo.",
        ],
      },
      {
        heading: "As somas que só têm um jeito",
        paragraphs: [
          "A primeira estratégia é decorar as somas com uma combinação só. Em 2 casas: 3 é sempre 1+2, 4 é 1+3, 16 é 7+9 e 17 é 8+9. Em 3 casas: 6 é 1+2+3, 7 é 1+2+4, 23 é 6+8+9 e 24 é 7+8+9. Em 4 casas: 10 é 1+2+3+4 e 30 é 6+7+8+9. Essas sequências são as portas de entrada de quase todo puzzle.",
          "Outra ideia útil é pensar nos limites. Uma sequência de 2 casas que soma 15 só aceita 6+9 ou 7+8, então 1, 2, 3, 4 e 5 ficam de fora. Uma sequência longa com soma baixa só aceita dígitos pequenos. No Puzzled, o quadro de Combinações mostra essas opções para a casa selecionada e risca as que não combinam com o que você já colocou.",
        ],
      },
      {
        heading: "Cruzando linhas e colunas",
        paragraphs: [
          "O passo seguinte é a interseção. Se a sequência horizontal de uma casa só aceita {1, 2} e a vertical só aceita {1, 3}, a casa só pode ser 1. Anotar candidatos com o modo Notas ajuda a enxergar essas interseções sem guardar tudo de cabeça.",
          "Quando sobra uma casa numa sequência, ela é a diferença entre a pista e o que já está preenchido. E em regiões maiores vale somar pistas: se um bloco de casas é coberto por certas linhas e também por certas colunas, os dois totais precisam bater, o que às vezes revela uma casa isolada. Todo Kakuro do Puzzled tem solução única, então sempre existe um próximo passo lógico, sem precisar chutar.",
        ],
      },
    ],
  },
  {
    slug: "historia-dos-jogos-de-blocos-em-queda",
    title: "A história dos jogos de blocos em queda: peças, pressão e uma ideia que encaixou no mundo",
    description:
      "Conheça a origem dos jogos de blocos em queda, por que os tetrominós funcionam tão bem e como o gênero virou um dos símbolos mais duradouros da cultura dos games.",
    category: "História dos jogos",
    publishedAt: "2026-04-09",
    updatedAt: "2026-12-31",
    readingMinutes: 6,
    keywords: ["jogos de blocos em queda", "tetrominós", "jogos clássicos", "puzzle de ação", "arcade"],
    callToAction: {
      href: "/falling-blocks",
      label: "Jogar Blocos em queda",
    },
    sections: [
      {
        heading: "A força dos tetrominós",
        paragraphs: [
          "O jogo é construído com tetrominós, formas geométricas feitas por quatro quadrados conectados. Elas caem em uma matriz, podem ser movidas e rotacionadas, e desaparecem quando completam linhas. A regra cabe em uma frase; a pressão nasce porque o jogo não espera o jogador terminar de pensar.",
          "O brilho do design está no conflito entre geometria e tempo. Uma peça ruim pode virar oportunidade se preparar uma cavidade correta. Uma peça esperada pode chegar tarde demais. A pontuação recompensa limpar linhas, mas a sobrevivência exige manter o poço organizado.",
        ],
      },
      {
        heading: "De experimento a fenômeno",
        paragraphs: [
          "O gênero nasceu nos anos 1980 e circulou por computadores, arcades, consoles e portáteis. Sua identidade não dependia de personagens ou cenários; bastavam peças caindo, uma grade e a vontade imediata de consertar o espaço vazio.",
          "Essa portabilidade ajudou o jogo a cruzar fronteiras técnicas e culturais. Mesmo com variações de regras, velocidade, rotação e pontuação, a experiência central continua reconhecível: organizar o caos antes que ele alcance o topo.",
        ],
      },
      {
        heading: "O que aprender jogando",
        paragraphs: [
          "Encaixar blocos em queda treina antecipação. A fila de próximas peças permite planejar; o hold permite guardar uma peça crítica; o hard drop troca margem de erro por velocidade. Quanto maior o nível, mais o jogador precisa decidir com antecedência.",
          "Na versão do Puzzled, o objetivo é manter esse ciclo legível: mover, rotacionar, limpar linhas, observar a próxima peça e recuperar a estrutura depois de um erro. Uma partida curta já mostra por que o jogo permanece intenso depois de décadas.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-sokoban",
    title: "A história do Sokoban: o guarda do armazém e a arte de pensar antes de empurrar",
    description:
      "Conheça a origem do Sokoban, por que um jogo de empurrar caixas é tão difícil para pessoas e computadores e quais estratégias evitam caixas presas.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["história do sokoban", "sokoban", "empurra caixas", "jogo de empurrar caixas", "puzzle de lógica", "deadlock"],
    callToAction: {
      href: "/boxes",
      label: "Jogar Empurra Caixas",
    },
    sections: [
      {
        heading: "Um armazém no Japão dos anos 1980",
        paragraphs: [
          "Sokoban quer dizer algo como \"guarda do armazém\" em japonês. O jogo foi criado por Hiroyuki Imabayashi e lançado em 1982 pela Thinking Rabbit, uma pequena empresa japonesa, para os computadores pessoais da época. A premissa cabe em uma linha: um funcionário precisa levar caixas até os lugares marcados dentro de um depósito apertado.",
          "A regra que faz tudo funcionar é uma limitação: o personagem só empurra, nunca puxa, e só consegue empurrar uma caixa por vez. Encostou uma caixa num canto sem alvo e ela ficou ali para sempre. Essa assimetria transforma um labirinto simples em um problema de planejamento, porque cada empurrão pode ser irreversível.",
        ],
      },
      {
        heading: "De um jogo a um gênero",
        paragraphs: [
          "Nas décadas seguintes, o Sokoban ganhou versões para praticamente todo computador, console e celular, além de milhares de fases criadas por fãs. O formato de texto usado para descrever as fases, com símbolos como # para parede, $ para caixa e . para alvo, virou um padrão informal que permite trocar coleções inteiras de desafios.",
          "Muitos jogos pegaram a mesma ideia e acrescentaram regras: blocos que deslizam no gelo, botões que abrem passagens, ímãs, pedras que atrapalham o caminho. O núcleo continua o mesmo: mover objetos num espaço limitado sem criar uma situação sem volta.",
        ],
      },
      {
        heading: "Difícil até para computadores",
        paragraphs: [
          "Pesquisadores de ciência da computação estudaram o Sokoban a sério. Em 1997, Joseph Culberson mostrou que decidir se uma fase genérica tem solução é um problema PSPACE-completo, uma das classes mais difíceis da teoria da complexidade. Na prática, isso significa que não existe atalho conhecido para resolver qualquer fase rapidamente: o número de posições possíveis cresce de forma explosiva a cada caixa a mais.",
          "Por isso o Sokoban virou campo de testes para algoritmos de busca e de inteligência artificial. Os programas que resolvem fases difíceis usam muitas das mesmas ideias que bons jogadores humanos aprendem sozinhos, como reconhecer posições mortas e pensar de trás para frente.",
        ],
      },
      {
        heading: "Estratégias para não travar",
        paragraphs: [
          "A primeira lição é reconhecer os becos sem saída. Uma caixa num canto que não é alvo nunca mais sai de lá. Uma caixa encostada numa parede só anda ao longo dela, então só serve se houver um alvo nessa mesma parede. Quatro caixas formando um quadrado 2x2 também travam juntas.",
          "A segunda é pensar na ordem. Alvos no fundo de corredores devem ser preenchidos primeiro, porque uma caixa já colocada na entrada bloqueia o caminho das outras. Antes de empurrar, vale perguntar de onde o personagem vai precisar empurrar a caixa no próximo passo e se esse lugar continuará acessível.",
          "A terceira é olhar a fase ao contrário: imagine as caixas já nos alvos e pergunte como elas poderiam ter chegado ali. Esse raciocínio mostra quais caixas precisam entrar por qual lado e evita muita tentativa e erro.",
        ],
      },
      {
        heading: "O Empurra Caixas do Puzzled",
        paragraphs: [
          "As fases do Empurra Caixas vêm do SokoboX, um jogo feito pelo criador do Puzzled. São 53 fases divididas em seis mundos. Na floresta estão as regras clássicas; na indústria aparecem ímãs que puxam ou empurram caixas pela linha inteira; no deserto, botões que abrem paredes; no gelo, caixas que deslizam até bater; na caverna, pedras que só atrapalham; e na masmorra tudo se mistura.",
          "Diferente do armazém original, aqui você pode desfazer quantas jogadas quiser. Use isso para explorar: tente uma ideia, veja onde ela trava e volte. O contador de movimentos e empurrões fica para depois, quando der vontade de achar uma solução mais curta.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-2048",
    title: "A história do 2048: o puzzle de fim de semana que virou febre (e como chegar lá)",
    description:
      "Saiba como o 2048 nasceu de um projeto de fim de semana em 2014, por que somar potências de dois prende tanto e quais estratégias ajudam a formar a peça 2048.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["história do 2048", "como ganhar no 2048", "estratégia 2048", "jogo de juntar números", "puzzle de números"],
    callToAction: {
      href: "/2048",
      label: "Jogar 2048",
    },
    sections: [
      {
        heading: "Um projeto de fim de semana",
        paragraphs: [
          "O 2048 foi publicado em março de 2014 pelo desenvolvedor italiano Gabriele Cirulli, então com 19 anos, como um experimento feito em poucos dias. O código foi aberto desde o início, e a página simples, com um tabuleiro 4x4 e algumas peças numeradas, se espalhou pelas redes sociais em questão de dias.",
          "A ideia não surgiu do nada. Cirulli se inspirou em jogos parecidos que circulavam na época, como o 1024 e, por tabela, o Threes!, lançado semanas antes para celulares. O mérito do 2048 foi simplificar a regra ao máximo: toda junção dobra o valor, e o objetivo cabe no próprio nome do jogo.",
        ],
      },
      {
        heading: "Por que ele prende tanto",
        paragraphs: [
          "Cada jogada move todas as peças de uma vez para um lado. Peças iguais que se encontram viram uma só, com o dobro do valor, e uma nova peça (quase sempre um 2, às vezes um 4) aparece numa casa vazia. A regra é aprendida em segundos, mas cada movimento muda o tabuleiro inteiro.",
          "Como 2048 é 2 elevado a 11, chegar lá exige somar, aos poucos, peças que valem 2048 no total. Na prática são quase mil jogadas, e um único movimento descuidado pode prender uma peça grande longe do lugar certo. Esse equilíbrio entre regra simples e consequência longa é o que faz o jogador apertar \"mais uma\" partida.",
        ],
      },
      {
        heading: "A estratégia do canto",
        paragraphs: [
          "A técnica mais conhecida é escolher um canto e manter a maior peça sempre nele. A partir daí, a linha encostada nesse canto deve ficar em ordem decrescente, como uma escada: 1024, 512, 256, 128. Quando a linha se completa, as junções acontecem em cadeia na direção do canto.",
          "Para proteger esse canto, use quase só duas direções, por exemplo esquerda e baixo, e a terceira quando não houver alternativa. A quarta direção é a mais perigosa: ela costuma tirar a peça grande do canto e abrir espaço para um 2 cair exatamente onde não deveria.",
        ],
      },
      {
        heading: "Hábitos que fazem diferença",
        paragraphs: [
          "Mantenha a linha do canto cheia, para que ela não se mova sem querer quando você deslizar para o lado. Junte as peças pequenas perto das grandes que vão precisar delas, em vez de deixá-las espalhadas pelo lado oposto. E antes de cada jogada, olhe onde a nova peça pode surgir: às vezes vale mais manter espaço livre do que fazer a maior junção possível.",
          "No Puzzled, o 2048 tem tabuleiros de 3x3 a 6x6, guarda seu recorde e a maior peça no navegador e salva a partida em andamento. Depois de chegar ao 2048, dá para continuar jogando: no tabuleiro 4x4, a maior peça teoricamente possível é 131072.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-caca-palavras",
    title: "A história do caça-palavras e como achar palavras mais rápido",
    description:
      "Conheça a origem do caça-palavras, de um pequeno jornal de Oklahoma às revistas de banca, e veja estratégias simples para encontrar palavras escondidas em menos tempo.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 5,
    keywords: ["história do caça-palavras", "caça-palavras", "sopa de letras", "word search", "estratégia caça-palavras"],
    callToAction: {
      href: "/wordsearch",
      label: "Jogar Caça-palavras",
    },
    sections: [
      {
        heading: "Uma grade de letras em um jornal pequeno",
        paragraphs: [
          "O caça-palavras como conhecemos costuma ter sua origem atribuída ao americano Norman E. Gibat, que publicou uma grade de palavras escondidas no Selenby Digest, um pequeno jornal de anúncios da cidade de Norman, em Oklahoma, em 1968. A ideia era simples: uma lista de palavras e um quadrado cheio de letras em que elas estavam escondidas em linha reta.",
          "Na Espanha, o criador de passatempos Pedro Ocón de Oro é lembrado por publicar grades parecidas, as sopas de letras, e há quem aponte versões anteriores à de Gibat. Seja qual for o primeiro, o formato se espalhou depressa porque não precisava de instruções longas: quem sabe ler já sabe jogar.",
        ],
      },
      {
        heading: "Das revistas de banca à tela do celular",
        paragraphs: [
          "Nos anos seguintes, professores passaram a usar o caça-palavras para fixar vocabulário, e editoras lançaram revistas inteiras com grades por tema. No Brasil, ele virou presença certa nas bancas, ao lado de cruzadas e diagramas. Em espanhol ganhou o nome de sopa de letras; em inglês, word search ou word find.",
          "A versão digital manteve a regra e mudou o gesto: em vez de circular com a caneta, o jogador arrasta o dedo sobre as letras. Isso permite gerar grades novas a cada partida, misturar temas e medir o tempo, que é o que fazemos no Puzzled.",
        ],
      },
      {
        heading: "Estratégias para achar palavras mais rápido",
        paragraphs: [
          "Comece pelas palavras com letras raras. Um K, um Z, um J ou um X aparecem poucas vezes na grade, então procurar por eles reduz muito os lugares possíveis. Palavras com letras dobradas, como CACHORRO ou CORRIDA, também se destacam quando você passa os olhos pelas linhas.",
          "Procure a primeira letra e confira a segunda em volta dela. Em vez de ler a grade inteira, encontre cada ocorrência da letra inicial e olhe as oito casas vizinhas atrás da segunda letra. Só siga em frente na direção que bater. Nos níveis mais altos, lembre que a palavra pode estar de trás para frente, então a última letra também serve de ponto de partida.",
          "Varra a grade com método: primeiro todas as linhas, depois as colunas e por último as diagonais. Palavras longas são mais fáceis de achar no começo, porque ocupam muito espaço e cruzam várias outras. E use a lista a seu favor: as palavras de um mesmo tema costumam ter terminações parecidas, como -EIRO em profissões, e reconhecer o padrão ajuda o olho a encontrar o resto.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-quatro-em-linha",
    title: "A história do Quatro em linha: quatro peças em linha e um jogo que a matemática resolveu",
    description:
      "De brinquedo de tabuleiro dos anos 1970 a jogo resolvido por computador: conheça a origem do Quatro em linha e as ideias de estratégia que fazem diferença em cada partida.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-31",
    readingMinutes: 6,
    keywords: ["história do quatro em linha", "quatro em linha", "estratégia quatro em linha", "jogo resolvido"],
    callToAction: {
      href: "/four-in-a-row",
      label: "Jogar Quatro em linha",
    },
    sections: [
      {
        heading: "Uma ideia antiga em uma grade vertical",
        paragraphs: [
          "Jogos de alinhar peças são muito antigos: o jogo da velha, o gomoku e várias brincadeiras de tabuleiro pedem que o jogador forme uma linha antes do adversário. O Quatro em linha pega essa ideia e acrescenta uma regra simples que muda tudo: a grade fica em pé, e cada peça cai até a casa livre mais baixa da coluna escolhida.",
          "Essa gravidade reduz as escolhas a sete colunas por jogada, mas cria um problema novo. Não basta ver onde você quer jogar; é preciso pensar em qual casa ficará disponível depois. Uma jogada inocente pode abrir, logo acima, exatamente a casa de que o adversário precisava.",
        ],
      },
      {
        heading: "Do brinquedo de 1974 aos computadores",
        paragraphs: [
          "A versão moderna, com 7 colunas, 6 linhas e peças de duas cores, foi lançada como brinquedo em 1974 e se espalhou pelo mundo com nomes comerciais diferentes. O nome descritivo é o mesmo em várias línguas: quatro em linha em português, four in a row em inglês e cuatro en raya em espanhol.",
          "Em 1988, o jogo ganhou um capítulo curioso na história da computação. James D. Allen e Victor Allis, trabalhando de forma independente com poucas semanas de diferença, mostraram que o Quatro em linha é um jogo resolvido: com jogadas perfeitas, quem começa sempre consegue vencer, desde que a primeira peça vá para a coluna do meio. Começar em outra coluna permite ao adversário empatar ou até ganhar.",
          "Isso não tira a graça do jogo. Saber que existe uma vitória perfeita é bem diferente de encontrá-la no meio da partida, quando o tabuleiro tem trilhões de posições possíveis e cada peça mexe com várias linhas ao mesmo tempo.",
        ],
      },
      {
        heading: "Ocupe o centro",
        paragraphs: [
          "A coluna do meio participa de mais linhas de quatro do que qualquer outra: horizontais, verticais e as duas diagonais passam por ela. Uma peça no centro ajuda em muitas combinações; uma peça na borda ajuda em poucas. Por isso, no começo da partida, as colunas centrais valem mais que as laterais.",
          "O computador do Puzzled segue essa mesma ideia ao avaliar o tabuleiro, e você pode perceber que ele raramente desperdiça as primeiras jogadas nas bordas. Disputar o centro desde cedo é o primeiro passo para não ficar só se defendendo.",
        ],
      },
      {
        heading: "Ameaças, ameaças duplas e a casa de baixo",
        paragraphs: [
          "Uma ameaça é uma linha com três peças suas e uma casa vazia. Se essa casa já estiver disponível, o adversário precisa bloquear na hora. A jogada mais forte do Quatro em linha é criar duas ameaças ao mesmo tempo: o adversário só consegue bloquear uma, e a outra vira vitória.",
          "Igualmente importante é olhar para baixo. Se o adversário tem uma ameaça esperando em uma casa que ainda está no ar, nunca jogue na casa logo abaixo dela, porque você estaria entregando o apoio da peça vencedora. Muitas partidas são decididas assim: o tabuleiro vai enchendo, e alguém é obrigado a jogar justamente embaixo da ameaça do outro.",
        ],
      },
      {
        heading: "Linhas pares e ímpares",
        paragraphs: [
          "Jogadores experientes contam as linhas de baixo para cima. Como as peças se alternam, quando o tabuleiro vai enchendo, quem começou tende a ocupar as casas das linhas ímpares (1ª, 3ª, 5ª) e quem joga em segundo, as das linhas pares. Por isso, uma ameaça de quem começou costuma valer mais em linha ímpar, e uma ameaça do segundo jogador, em linha par.",
          "Essa ideia, chamada de zugzwang no xadrez, explica por que algumas ameaças parecem fortes e não dão em nada, enquanto outras ficam esperando quietas até o fim da partida. Ao jogar no modo Difícil, vale observar onde o computador monta suas ameaças: muitas vezes ele está preparando exatamente esse tipo de final.",
        ],
      },
      {
        heading: "Como treinar no Puzzled",
        paragraphs: [
          "Comece no Fácil para pegar o hábito de procurar ameaças e bloqueios, passe para o Médio quando as vitórias vierem com frequência e encare o Difícil quando quiser um adversário que enxerga várias jogadas à frente. Os recordes de vitórias, derrotas e sequência ficam salvos no seu navegador para cada nível.",
          "Se houver alguém por perto, o modo 2 jogadores transforma o celular ou o computador em tabuleiro compartilhado, com placar da sessão. E, se errar, o botão Desfazer deixa você voltar a jogada e testar outra ideia.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-buraco",
    title: "A história do Buraco: da Canastra ao jogo de cartas da família brasileira",
    description:
      "De onde veio o Buraco, o que muda entre aberto, fechado e STBL e quais decisões ajudam a fechar canastras e bater na hora certa.",
    category: "História dos jogos",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-21",
    readingMinutes: 6,
    keywords: ["história do buraco", "buraco aberto", "buraco fechado", "STBL", "canastra", "estratégia buraco", "regras do buraco"],
    callToAction: {
      href: "/buraco",
      label: "Jogar Buraco",
    },
    sections: [
      {
        heading: "Um parente sul-americano da Canastra",
        paragraphs: [
          "O Buraco pertence à família da Canastra, por sua vez um ramo dos jogos de combinar cartas, como o Rummy e o Pife. Essa família tomou forma no Uruguai e na Argentina nos anos 1940 e logo se espalhou pelo continente. No Brasil, o jogo ganhou regras e apelidos próprios e virou presença garantida em mesas de família, clubes e férias na praia.",
          "Uma explicação comum para o nome está no placar: a dupla que ficava com pontos negativos estava no buraco. Na Itália existe um primo muito popular, o Burraco, com regras parecidas e federação própria.",
        ],
      },
      {
        heading: "O que faz o Buraco ser Buraco",
        paragraphs: [
          "A marca do jogo é o morto: dois montes de 11 cartas separados no começo. O primeiro de cada lado a ficar sem cartas pega um deles e segue jogando. Isso muda o ritmo da rodada, que começa com pressa para esvaziar a mão e recomeça com 11 cartas novas.",
          "A outra marca é a canastra, um jogo de sete cartas ou mais. A limpa, sem curinga, vale 200 pontos; a suja, com curinga, vale 100. A sequência limpa de 13 cartas vale 500, e a de 14, de ás a ás, chega a 1000. É difícil, mas uma só pode virar a partida.",
        ],
      },
      {
        heading: "Aberto, fechado e STBL",
        paragraphs: [
          "No Buraco aberto, todas as cartas do lixo ficam à vista e qualquer um pode levá-lo inteiro, sem justificar. Só valem sequências, e a batida exige canastra limpa. É a versão mais solta, com mãos grandes e muita carta na mesa.",
          "No fechado, só a carta de cima aparece, e quem quer o lixo precisa usá-la na hora em um jogo. É o que se chama de lixo justificado. Em compensação, valem trincas e qualquer canastra serve para bater. O STBL, comum nos jogos online, junta as duas ideias: lixo fechado, sem trinca e com batida limpa.",
          "Cada casa tem o seu acordo. Por isso, no Puzzled dá para começar de uma dessas versões e trocar só o que for diferente na sua mesa: trinca só de ás, justificar apenas com cartas da mão, jogar sem curingão ou dispensar o mínimo de 75 pontos.",
        ],
      },
      {
        heading: "As contas que ajudam a decidir",
        paragraphs: [
          "São dois baralhos, então existem só duas cópias de cada carta. Se você espera o 7 de copas e já viu um deles no lixo, resta no máximo um. Se viu os dois, aquele jogo limpo não fecha mais por ali, e pode ser hora de usar um curinga.",
          "Sequências abertas dos dois lados têm o dobro de chances: com 5, 6 e 7, servem o 4 e o 8, quatro cartas ao todo. Com 5 e 7, só o 6 resolve, e são duas. Na hora de escolher o descarte, prefira desfazer os pares com buraco no meio.",
        ],
      },
      {
        heading: "Estratégias que fazem diferença",
        paragraphs: [
          "Cuide da primeira canastra limpa. Onde ela é exigida para bater, sujar cedo o seu melhor jogo pode prender a dupla até o fim da rodada. Guarde os curingas para fechar a segunda canastra ou para esvaziar a mão quando o morto estiver perto.",
          "Olhe a mesa deles antes de descartar. Uma carta que encaixa em um jogo adversário entrega pontos e, no lixo justificado, também a justificativa para levar tudo. Quanto maior o lixo, mais caro fica esse erro.",
          "Não demore para pegar o morto. Além de perder 100 pontos se a rodada acabar sem ele, você fica com 11 cartas a menos para trabalhar. E, com os adversários prontos para bater, desça o que puder: cartas na mão são descontadas do seu total.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-poker",
    title: "A história do Poker: dos barcos do Mississippi à matemática do Texas Hold'em",
    description:
      "Conheça a origem do Poker, como nasceu o Texas Hold'em e as contas simples de probabilidade que ajudam a decidir quando seguir na mão.",
    category: "História dos jogos",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    readingMinutes: 5,
    keywords: ["história do poker", "texas hold'em", "regras do poker", "probabilidade no poker", "ordem das mãos do poker"],
    callToAction: {
      href: "/poker",
      label: "Jogar Poker",
    },
    sections: [
      {
        heading: "Um jogo que desceu o rio",
        paragraphs: [
          "O Poker tomou forma no começo do século 19, na região de Nova Orleans, uma cidade de forte influência francesa. A explicação mais aceita para o nome é o jogo francês poque, em que os participantes já apostavam em quem tinha a melhor combinação e podiam blefar.",
          "Dali ele subiu o rio Mississippi nos barcos a vapor. As primeiras partidas usavam só 20 cartas, do 10 ao ás, cinco para cada um de quatro jogadores. Com a chegada do baralho completo de 52 cartas, coube mais gente na mesa e surgiram combinações novas, como o flush.",
        ],
      },
      {
        heading: "O nascimento do Texas Hold'em",
        paragraphs: [
          "O Texas Hold'em apareceu no início do século 20, e a pequena cidade de Robstown, no Texas, é reconhecida pelo estado como seu berço. A novidade eram as cartas comunitárias: cada um segura só duas cartas, e as cinco abertas no centro servem para todos.",
          "Isso muda o jogo. Como boa parte da informação está à vista, dá para raciocinar sobre o que os outros podem ter. A variação chegou a Las Vegas nos anos 1960 e, na década seguinte, virou o formato principal do campeonato mundial de Poker, disputado desde 1970.",
        ],
      },
      {
        heading: "Por que a ordem das mãos é essa",
        paragraphs: [
          "A ordem das combinações não é arbitrária: quanto mais rara a mão, mais ela vale. Entre as 2.598.960 mãos possíveis de cinco cartas, mais de um milhão têm exatamente um par, 10.200 são sequências, 5.108 são flushes e 3.744 são full houses. Só quatro são royal flush, uma para cada naipe.",
          "Por isso o flush vence a sequência, mesmo que a sequência pareça mais difícil de montar. E quando duas pessoas têm a mesma combinação, decidem os valores das cartas: um par de reis vence um par de noves, e um empate no par vai para a carta mais alta entre as restantes.",
        ],
      },
      {
        heading: "As contas que cabem na cabeça",
        paragraphs: [
          "Comece contando as cartas que melhoram a sua mão. Com quatro cartas do mesmo naipe depois do flop, restam nove que completam o flush. Uma regra prática: multiplique esse número por 2 para estimar a chance em porcentagem na próxima carta, ou por 4 se ainda faltam duas. Nove cartas dão perto de 35% até o river.",
          "Depois compare com o preço. Se o pote tem 150 fichas e faltam 50 para continuar, você põe 50 para disputar 200, ou seja, um quarto do total. Pagar só vale a pena se a chance de vencer for maior que 25%. No Puzzled, os adversários no nível difícil fazem essa mesma conta a cada jogada.",
          "Outra referência útil: um par nas duas cartas iniciais aparece uma vez a cada 17 mãos, em média. Se ele vier baixo, a chance de virar trinca já no flop é de cerca de 12%.",
        ],
      },
      {
        heading: "Posição, paciência e leitura",
        paragraphs: [
          "Quem fala por último decide com mais informação. Perto do dealer, dá para jogar mais mãos; falando primeiro, prefira só as boas. Muitas mãos iniciais devem ser descartadas antes do flop, principalmente em mesas cheias.",
          "Preste atenção na história que as apostas contam. Quem só passa e paga costuma ter uma mão média; quem aumenta duas vezes seguidas quase sempre tem algo forte. O blefe funciona melhor contra uma única pessoa e quando a mesa combina com a mão que você está fingindo ter.",
          "No Puzzled, tudo isso é treino de raciocínio: as fichas são de brincadeira, não podem ser compradas e não valem prêmio. A partida termina quando alguém fica com todas.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-ludo",
    title: "A história do Ludo: do Pachisi indiano à mesa da família",
    description:
      "Conheça a origem do Ludo no Pachisi indiano, os parentes do jogo pelo mundo e as contas simples que ajudam a decidir qual peça mover.",
    category: "História dos jogos",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-21",
    readingMinutes: 5,
    keywords: ["história do ludo", "ludo", "pachisi", "estratégia ludo", "regras do ludo", "barreira no ludo"],
    callToAction: {
      href: "/ludo",
      label: "Jogar Ludo",
    },
    sections: [
      {
        heading: "Um jogo indiano em forma de cruz",
        paragraphs: [
          "O Ludo descende do Pachisi, um jogo indiano disputado em um tabuleiro em forma de cruz, muitas vezes bordado em tecido. A ideia central já estava lá: cada jogador leva suas peças por uma volta completa, tenta capturar as dos outros e termina no centro.",
          "Em vez de um dado, os jogadores lançavam conchas de cauri e contavam quantas caíam com a abertura para cima. O nome vem da palavra hindi para vinte e cinco, uma das pontuações mais altas do lançamento. Conta-se que o imperador mogol Akbar gostava tanto do jogo que o disputava em escala gigante, nos pátios de seus palácios.",
        ],
      },
      {
        heading: "Da Índia para a Inglaterra",
        paragraphs: [
          "Em 1896, uma versão simplificada começou a ser vendida na Inglaterra com o nome de Ludo, que em latim significa \"eu jogo\". As conchas deram lugar a um dado comum, o tabuleiro virou um quadrado com quatro bases coloridas e as regras couberam em uma folha.",
          "Foi essa versão que se espalhou e virou presença comum nas casas brasileiras, muitas vezes no verso do tabuleiro de damas. Como não exige leitura nem contas difíceis, ela junta na mesma mesa crianças pequenas e adultos.",
        ],
      },
      {
        heading: "Os parentes pelo mundo",
        paragraphs: [
          "Quase todo país tem o seu Ludo. Na Espanha, ele se chama Parchís; na Colômbia, Parqués; nos Estados Unidos, Parcheesi. Na Alemanha, o sucesso é o Mensch ärgere Dich nicht, que quer dizer algo como \"não se irrite, homem\", um conselho útil para quem acabou de ver uma peça voltar para a base.",
          "As regras mudam de casa para casa, e isso faz parte da tradição. Há quem saia da base só com 6, quem aceite também o 1, quem use barreiras e quem não use. Por isso, no Puzzled essas regras podem ser ligadas e desligadas nos Ajustes antes de começar a partida.",
        ],
      },
      {
        heading: "As contas por trás do dado",
        paragraphs: [
          "Com um dado, a chance de tirar 6 é de 1 em 6. Em três tentativas, a chance de não aparecer nenhum 6 ainda é de quase 58%, então ficar preso na base no começo é normal. Quem prefere uma partida mais solta pode aceitar também o 1 para sair: a chance por lançamento dobra para 1 em 3.",
          "A mesma conta ajuda na defesa. Uma peça adversária que está de 1 a 6 casas atrás da sua tem 1 chance em 6 de acertar você em um lançamento. A partir de 7 casas, ela precisa tirar um 6 e jogar de novo, e o risco cai para 1 em 36 ou menos. Se for deixar uma peça exposta, tente deixá-la a mais de 6 casas de quem vem atrás.",
        ],
      },
      {
        heading: "Estratégias que fazem diferença",
        paragraphs: [
          "Tenha mais de uma peça em jogo. Com uma só na trilha, todo dado obriga você a movê-la, mesmo para um lugar ruim. Com duas ou três, quase sempre existe uma alternativa. Por isso, usar o 6 para tirar uma peça da base costuma valer mais do que andar seis casas.",
          "Pare nas casas seguras. As saídas coloridas e as estrelas protegem a peça de qualquer captura e são bons lugares para esperar enquanto um adversário passa. Se a regra das barreiras estiver ligada, duas peças suas na mesma casa também ficam protegidas e ainda seguram quem vem atrás.",
          "Pense no quanto cada peça já andou. Perder uma peça recém-saída custa pouco; perder uma que estava quase no corredor final custa a volta inteira. Entre avançar a peça da frente para um lugar seguro e mexer na de trás, proteger a mais adiantada costuma ser a melhor escolha. E, se der para capturar uma peça adversária que já andou bastante, a troca quase sempre compensa.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-blackjack",
    title: "A história do Blackjack: do vinte e um à estratégia básica",
    description:
      "Conheça a origem do Blackjack no antigo vinte e um, a história do nome e as contas que mostram quando pedir, parar, dobrar ou dividir.",
    category: "História dos jogos",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    readingMinutes: 5,
    keywords: ["história do blackjack", "blackjack", "vinte e um", "estratégia básica", "regras do blackjack", "quando pedir carta"],
    callToAction: {
      href: "/blackjack",
      label: "Jogar Blackjack",
    },
    sections: [
      {
        heading: "Um jogo mais velho que os cassinos",
        paragraphs: [
          "Muito antes das mesas de feltro, já se jogava vinte e um na Europa. Uma das primeiras menções está em Rinconete y Cortadillo, novela de Miguel de Cervantes publicada em 1613, em que dois malandros de Sevilha ganham a vida trapaceando na veintiuna. A meta era a mesma de hoje: somar 21 sem passar.",
          "Na França, o jogo era conhecido como vingt-et-un, que também quer dizer vinte e um. A versão inglesa, chamada de vingt-un, teve suas regras publicadas em 1800 e chegou impressa aos Estados Unidos em 1825.",
        ],
      },
      {
        heading: "De onde vem o nome",
        paragraphs: [
          "A explicação mais repetida diz que algumas casas americanas davam um prêmio extra para quem recebesse um Ás de espadas com um valete preto, o black jack. É uma boa história, mas o historiador Thierry Depaulis não encontrou provas dela. Segundo ele, o nome surgiu por volta de 1899, entre os garimpeiros da corrida do ouro no Klondike, para a mão de Ás com uma carta de valor 10.",
          "Hoje, blackjack é qualquer Ás com uma carta de valor 10 nas duas primeiras cartas. Com seis baralhos, isso acontece em cerca de 4,7% das mãos, ou uma vez a cada 21 rodadas.",
        ],
      },
      {
        heading: "Os matemáticos entram na mesa",
        paragraphs: [
          "Em 1956, quatro matemáticos que serviam no exército americano, liderados por Roger Baldwin, publicaram um estudo com a melhor jogada para cada situação, calculada em máquinas de mesa. Nascia a estratégia básica, uma tabela que cruza a sua mão com a carta aberta do crupiê.",
          "Poucos anos depois, no início da década de 1960, o professor Edward Thorp partiu dessas contas para escrever o livro Beat the Dealer, que tornou o jogo famoso entre os curiosos por matemática. O botão Dica do Puzzled usa a estratégia básica.",
        ],
      },
      {
        heading: "A carta aberta conta quase tudo",
        paragraphs: [
          "O crupiê não escolhe: ele compra até chegar a 17. Por isso a carta aberta dele diz muito. Mostrando um 5 ou um 6, ele estoura em cerca de 42% das vezes. Mostrando um 7, a chance cai para 26%, e com um 10, para 23%.",
          "Daí vem a regra mais útil do jogo. Se o crupiê mostra de 2 a 6 e você tem de 13 a 16, pare e deixe o risco com ele. Se ele mostra 7 ou mais, continue pedindo até chegar a pelo menos 17. Com 12, pare só contra 4, 5 e 6.",
        ],
      },
      {
        heading: "Quando dobrar, dividir e dizer não",
        paragraphs: [
          "Dobre quando a chance está do seu lado. Com 11, quase sempre vale a pena; com 10, dobre se o crupiê mostrar 9 ou menos. Dividir segue a mesma ideia: sempre separe Ases e oitos, e nunca separe duas cartas de valor 10, porque 20 já é uma mão excelente.",
          "Recuse o seguro. Ele só paga quando a carta fechada vale 10, o que acontece em 4 de cada 13 cartas, menos de um terço, e seria preciso um terço para empatar. É uma aposta à parte que perde aos poucos.",
          "Nem a estratégia perfeita vence sempre. Jogando pela tabela, você ganha perto de 42% das rodadas, empata umas 8% e perde o resto, e nos cassinos a vantagem é sempre da casa. No Puzzled, as fichas são fictícias: o que vale é o desafio de escolher a melhor jogada.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-campo-minado",
    title: "A história do Campo minado: das minas do Windows à lógica pura",
    description:
      "Saiba como o Campo minado nasceu, por que virou um clássico dos computadores e quais padrões ajudam a limpar o campo sem depender da sorte.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 7,
    keywords: ["história do campo minado", "campo minado", "minesweeper", "estratégia campo minado", "jogo de lógica", "jogos clássicos"],
    callToAction: {
      href: "/minesweeper",
      label: "Jogar Campo minado",
    },
    sections: [
      {
        heading: "Antes do Windows",
        paragraphs: [
          "A ideia de atravessar um terreno com minas escondidas apareceu em vários jogos de computador no começo dos anos 1980. Em Mined-Out, lançado para o ZX Spectrum em 1983, o jogador cruzava um campo e o jogo dizia quantas minas havia ao lado de cada passo. Pouco depois, Relentless Logic levou a mesma premissa para os PCs, com um soldado que precisava chegar ao outro lado do mapa.",
          "Esses jogos já tinham a semente do que viria depois: a informação é parcial, mas nunca inútil. Cada número revelado diminui o espaço de dúvida, e o desafio está em transformar pistas pequenas em certezas.",
        ],
      },
      {
        heading: "O clássico dos escritórios",
        paragraphs: [
          "A versão que ficou famosa foi escrita por Robert Donner e Curt Johnson e chegou ao público no Microsoft Entertainment Pack, em 1990. Com o Windows 3.1, em 1992, o Campo minado passou a vir instalado em milhões de computadores. Dizia-se que ele ajudava as pessoas a se acostumarem com o mouse, porque o jogo pede precisão no clique e usa o botão direito para marcar bandeiras.",
          "Os três níveis que conhecemos até hoje vêm dessa época: Iniciante com 9x9 casas e 10 minas, Intermediário com 16x16 e 40 minas e Especialista com 30x16 e 99 minas. Durante décadas, bater o próprio tempo no nível Especialista virou um passatempo de intervalo, e uma comunidade de jogadores competitivos passou a registrar partidas resolvidas em poucos segundos.",
          "O jogo também gerou discussão. No início dos anos 2000, uma campanha bem-humorada pediu a troca das minas por algo menos bélico, e algumas versões do Windows passaram a oferecer um tema com flores. A partir do Windows 8, o Campo minado deixou de vir instalado e passou a ser baixado à parte.",
        ],
      },
      {
        heading: "Um problema que intriga matemáticos",
        paragraphs: [
          "Por trás da aparência simples existe um problema difícil. Em 2000, o matemático Richard Kaye mostrou que decidir se um tabuleiro de Campo minado parcialmente aberto é consistente pertence à família dos problemas NP-completos, a mesma de questões famosas da ciência da computação. Na prática, isso quer dizer que não se conhece um atalho rápido para resolver qualquer tabuleiro, por maior que ele seja.",
          "Para o jogador, a boa notícia é que a maior parte das situações se resolve com alguns padrões que se repetem. Reconhecê-los é o que separa quem chuta de quem deduz.",
        ],
      },
      {
        heading: "Padrões para jogar sem chutar",
        paragraphs: [
          "Comece pelo mais simples: se um número já tem em volta a mesma quantidade de casas fechadas, todas elas são minas. Se ele já tem todas as bandeiras de que precisa, as outras vizinhas são seguras. No Puzzled, clicar num número completo abre essas vizinhas de uma vez, o que economiza muito tempo.",
          "Depois, aprenda os padrões de borda. No 1-1 encostado numa parede, a mina do primeiro 1 é compartilhada com o segundo, então a terceira casa ao lado do segundo 1 é segura. No 1-2-1, as minas ficam embaixo dos dois 1, e a casa do meio é livre. No 1-2-2-1, as minas ficam embaixo dos dois 2. Esses três casos resolvem boa parte das fronteiras do nível Médio.",
          "Quando nada mais funciona, conte. O contador de minas restantes ajuda no fim da partida: às vezes só existe uma forma de distribuir as últimas minas. Se mesmo assim sobrar um impasse de 50%, não há dedução possível. Escolha logo e siga em frente, porque esse chute faz parte do jogo.",
        ],
      },
      {
        heading: "Como o Puzzled monta o campo",
        paragraphs: [
          "No Campo minado do Puzzled, as minas só são sorteadas depois do seu primeiro clique, e nunca na casa clicada nem nas vizinhas dela. Assim, toda partida começa abrindo uma área. Os três níveis seguem os tamanhos clássicos e, no celular, o nível Difícil fica em pé para caber melhor na tela.",
          "No toque, segure o dedo sobre uma casa para marcar a bandeira, ou troque a ação para Bandeira logo acima do campo. Seu melhor tempo e o número de vitórias ficam guardados no próprio navegador, separados por nível.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-jogo-da-senha",
    title: "A história do jogo da Senha: de lápis e papel à dedução com cores",
    description:
      "Conheça a origem dos jogos de adivinhar códigos, dos números escritos no papel aos pinos coloridos, e aprenda estratégias para descobrir a senha em menos tentativas.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["jogo da senha", "história do jogo da senha", "touros e vacas", "jogo de dedução", "estratégia senha de cores"],
    callToAction: {
      href: "/senha",
      label: "Jogar Senha",
    },
    sections: [
      {
        heading: "Touros e vacas no papel",
        paragraphs: [
          "Muito antes dos tabuleiros de plástico, já se jogava uma versão com lápis e papel conhecida em inglês como Bulls and Cows, algo como touros e vacas. Um jogador pensa em um número de quatro dígitos diferentes; o outro tenta adivinhar. A cada palpite, a resposta diz quantos dígitos estão no lugar certo (os touros) e quantos existem no número, mas em outra posição (as vacas).",
          "A origem exata desse passatempo se perdeu, mas a ideia é a mesma que move o jogo até hoje: uma resposta curta e parcial vale muito quando é combinada com as anteriores. Nenhuma dica resolve o problema sozinha; juntas, elas apertam o cerco até sobrar uma única possibilidade.",
        ],
      },
      {
        heading: "Dos computadores aos pinos coloridos",
        paragraphs: [
          "No fim dos anos 1960, a versão com números virou programa de computador em universidades, com nomes como MOO. Era um teste perfeito para as máquinas da época: regras simples, entrada por teclado e uma resposta calculada na hora, sem precisar de um segundo jogador.",
          "Em 1970, o israelense Mordecai Meirowitz trocou os dígitos por pinos coloridos. A versão de tabuleiro chegou às lojas no começo da década seguinte, com um jogador escondendo a combinação atrás de uma tampa e o outro marcando as tentativas em fileiras. Os pinos pretos e brancos das dicas tornaram a leitura visual e rápida, e o formato virou um dos jogos de dedução mais conhecidos do mundo.",
        ],
      },
      {
        heading: "Quando a matemática entrou no jogo",
        paragraphs: [
          "Com quatro posições e seis cores que podem se repetir, existem 6 × 6 × 6 × 6 = 1.296 senhas possíveis. Parece muito, mas cada dica corta esse número drasticamente. Em 1977, o cientista da computação Donald Knuth mostrou que é sempre possível descobrir a senha em no máximo cinco tentativas, desde que cada palpite seja escolhido com cuidado.",
          "Depois dele, outros pesquisadores buscaram estratégias que reduzissem a média de tentativas, e o jogo virou um exemplo clássico em cursos de algoritmos e teoria da informação. A mesma lógica reaparece em jogos recentes de adivinhar palavras, em que cada letra colorida funciona como uma dica de posição.",
        ],
      },
      {
        heading: "Estratégias para descobrir a senha",
        paragraphs: [
          "Comece com um palpite que traga informação, não com um chute caprichado. No nível Médio do Puzzled, um bom começo é usar duas cores, cada uma repetida duas vezes, como vermelho, vermelho, amarelo, amarelo. A resposta mostra de uma vez se essas cores aparecem e em que quantidade.",
          "Daí em diante, só faça palpites que ainda poderiam ser a senha. Antes de conferir, pergunte: se esta fosse a resposta, as dicas anteriores teriam sido as mesmas? Se não, o palpite desperdiça uma linha. O contador de senhas que ainda combinam com as dicas, no painel ao lado do tabuleiro, ajuda a medir quanto cada tentativa rendeu.",
          "Preste atenção nas linhas sem nenhuma dica: elas eliminam todas as cores usadas de uma vez. E lembre que a ordem dos pinos de dica não diz qual casa está certa. Para descobrir a posição, mude uma cor de lugar por vez e compare as respostas.",
        ],
      },
      {
        heading: "Como jogar no Puzzled",
        paragraphs: [
          "A Senha do Puzzled tem três níveis. No Fácil, quatro cores entre seis, sem repetição, em até dez tentativas. No Médio, as cores podem se repetir. No Difícil, são cinco casas, oito cores e doze tentativas. Os recordes de menos tentativas, melhor tempo e vitórias ficam guardados no seu navegador.",
          "Os pinos podem mostrar números, para quem prefere não depender só das cores, e no computador o teclado funciona como atalho: números escolhem a cor, Backspace apaga e Enter confere. Quando terminar, compartilhe o resultado com as dicas de cada linha e desafie alguém a fazer melhor.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-takuzu",
    title: "A história do Binário (Takuzu): três regras, dois símbolos e muita dedução",
    description:
      "Conheça a origem do Binário, também chamado de Takuzu ou Binairo, entenda suas três regras e aprenda as técnicas que resolvem qualquer grade sem chutar.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["história do takuzu", "binário", "binairo", "takuzu estratégia", "puzzle de 0 e 1", "jogo de lógica"],
    callToAction: {
      href: "/takuzu",
      label: "Jogar Binário",
    },
    sections: [
      {
        heading: "Um puzzle com só dois símbolos",
        paragraphs: [
          "O Binário é um passatempo de lógica jogado numa grade quadrada, quase sempre de tamanho par, como 6x6, 8x8 ou 12x12. Algumas casas já vêm preenchidas com 0 ou 1, e o objetivo é completar o resto. Não há conta nenhuma: os números funcionam apenas como dois símbolos diferentes, e poderiam muito bem ser cores, círculos ou cruzes.",
          "Três regras definem o jogo. Cada linha e cada coluna precisa ter a mesma quantidade de 0 e de 1. Nunca podem aparecer três símbolos iguais seguidos, nem na horizontal nem na vertical. E duas linhas não podem ser idênticas, assim como duas colunas. Um bom puzzle tem uma única solução, e ela pode ser encontrada só com raciocínio.",
        ],
      },
      {
        heading: "De onde veio e por que tem tantos nomes",
        paragraphs: [
          "O jogo surgiu na Bélgica: o Binairo foi criado em 2009 pelos belgas Peter De Schepper e Frank Coussement, autores de passatempos para jornais e revistas. Mais ou menos na mesma época, o italiano Adolfo Zanellati criou uma versão chamada Tohu wa Vohu, e outra linhagem do puzzle se apresentou como Tic-Tac-Logic, uma espécie de jogo da velha ao contrário, em que a meta é justamente não formar três iguais.",
          "Por isso o mesmo puzzle circula com muitos nomes: Takuzu, Binairo, Binero, Binoxxo, Zernero, Eins und Zwei, Binary Puzzle e até Sudoku Binário. Alguns desses nomes são marcas registradas de editoras. No Puzzled usamos Binário, que descreve bem a ideia, e mantemos Takuzu ao lado porque é como muita gente procura o jogo.",
          "A grade de 0 e 1 também chamou a atenção de pesquisadores. Como as regras são simples e bem definidas, o Binário aparece em trabalhos sobre resolução automática de problemas, que testam busca com retrocesso, solucionadores de satisfatibilidade e outras técnicas para descobrir a resposta sem ajuda humana.",
        ],
      },
      {
        heading: "As primeiras técnicas: pares, sanduíches e contagem",
        paragraphs: [
          "Quase toda partida começa pelos pares. Se duas casas vizinhas têm o mesmo símbolo, as casas logo antes e logo depois delas precisam ter o outro, senão formariam um trio. O mesmo vale para o sanduíche: quando dois símbolos iguais estão separados por uma casa vazia, o meio só pode ser o contrário. Essas duas leituras sozinhas já preenchem boa parte de uma grade fácil.",
          "A segunda ferramenta é a contagem. Numa linha de 8 casas, cada símbolo aparece exatamente 4 vezes. Assim que uma linha tem quatro 1, todas as casas livres dela são 0. Vale prestar atenção também quando falta só um símbolo de um tipo: ele precisa ir para um lugar que não crie trio com os outros, o que muitas vezes deixa uma única posição possível.",
        ],
      },
      {
        heading: "Técnicas avançadas: linhas diferentes e testar um valor",
        paragraphs: [
          "A regra de que não pode haver linhas repetidas parece decorativa, mas resolve situações travadas. Imagine uma linha quase completa, com só duas casas vazias, uma para cada símbolo. Se o que já está escrito nela coincide com uma linha completa de outro lugar da grade, completar do mesmo jeito criaria uma cópia. Então as duas casas vazias ficam ao contrário daquela linha.",
          "Nos puzzles difíceis, às vezes nenhuma regra direta avança. Aí entra o teste: escolha uma casa, suponha que ela é 0 e siga as consequências imediatas. Se em poucos passos surgir um trio, uma linha com símbolos demais ou duas linhas iguais, a suposição estava errada e a casa é 1. Isso não é chutar, porque a conclusão vem de uma contradição. No modo Difícil do Puzzled, todo puzzle sai com esse tipo de raciocínio, sem precisar adivinhar.",
        ],
      },
      {
        heading: "Como jogar no Puzzled",
        paragraphs: [
          "Escolha o tamanho, de 6x6 a 12x12, e a dificuldade. No Fácil bastam pares, sanduíches e contagem; o Médio pede também a regra das linhas diferentes; o Difícil exige o teste de um valor. Cada puzzle é gerado na hora e tem uma única solução.",
          "Toque numa casa para alternar entre 0, 1 e vazio. As casas que quebram uma regra ficam destacadas, o botão de dica mostra uma casa que dá para deduzir naquele momento e o seu melhor tempo fica salvo no navegador para cada combinação de tamanho e dificuldade.",
        ],
      },
    ],
  },
  {
    slug: "historia-da-paciencia",
    title: "A história da Paciência: do baralho de salão ao clique do mouse",
    description:
      "Conheça a origem da Paciência, por que a versão Klondike virou o padrão nos computadores e quais estratégias ajudam a ganhar mais partidas.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 7,
    keywords: ["história da paciência", "paciência klondike", "como ganhar paciência", "jogo de cartas", "solitaire"],
    callToAction: {
      href: "/solitaire",
      label: "Jogar Paciência",
    },
    sections: [
      {
        heading: "Um jogo para uma pessoa só",
        paragraphs: [
          "A Paciência é uma família de jogos de cartas feitos para jogar sozinho. A ideia aparece na Europa por volta do fim do século XVIII, e os primeiros registros vêm de países como Alemanha e regiões nórdicas. O nome já diz muito: em alemão, Geduld; em francês e inglês, patience. Não há adversário, apenas o baralho embaralhado e a vontade de colocá-lo em ordem.",
          "Ao longo do século XIX, as paciências viraram passatempo de salão e ganharam livros dedicados só a elas, com dezenas de variações e regras diferentes. Uma lenda famosa diz que Napoleão passava o tempo com paciências durante o exílio. Não há prova firme disso, mas alguns jogos levam o nome dele até hoje, sinal de como o passatempo se espalhou.",
        ],
      },
      {
        heading: "Klondike: a versão que todo mundo conhece",
        paragraphs: [
          "Entre tantas variações, a mais conhecida é a Klondike: sete colunas com uma carta virada no topo de cada uma, um monte de onde se viram cartas e quatro fundações que precisam ser montadas do Ás ao Rei, uma para cada naipe. O nome costuma ser associado à corrida do ouro de Klondike, no Canadá, no fim do século XIX, época em que o jogo ficou popular na América do Norte.",
          "O que torna a Klondike tão boa é o equilíbrio entre sorte e decisão. A distribuição das cartas é aleatória, mas quase toda jogada tem uma alternativa: mover esta carta ou aquela, virar o monte agora ou esperar, liberar uma coluna ou guardar a carta para depois. É simples de aprender e difícil de dominar.",
        ],
      },
      {
        heading: "Do baralho para a tela",
        paragraphs: [
          "A Paciência ganhou uma segunda vida com os computadores pessoais. Em 1990, uma versão da Klondike passou a vir instalada no Windows 3.0, criada por um estagiário da Microsoft, com cartas desenhadas pela designer Susan Kare. Conta-se que ela também servia para ensinar as pessoas a usar o mouse: arrastar uma carta e soltá-la no lugar certo era o treino perfeito para clicar e arrastar.",
          "Daí em diante, a Paciência virou um dos jogos mais jogados do mundo, presente em escritórios, casas e, mais tarde, celulares. O toque na tela trouxe outra facilidade: tocar em uma carta para que ela vá sozinha para o melhor lugar. No Puzzled, dá para jogar dos dois jeitos, arrastando ou tocando, e ainda desfazer jogadas e pedir dicas.",
        ],
      },
      {
        heading: "Estratégias para ganhar mais partidas",
        paragraphs: [
          "Com um baralho de verdade, nem toda partida tem solução, mas estudos feitos com computador indicam que a maioria das distribuições da Klondike pode ser vencida quando se joga sem errar. No Puzzled, toda partida nova é conferida antes de abrir e sempre tem pelo menos uma solução. A diferença entre ganhar e perder costuma estar em poucas decisões. A primeira regra é priorizar as cartas viradas para baixo: sempre que puder, faça a jogada que revela uma carta nova, de preferência nas colunas que escondem mais cartas.",
          "Ases e dois podem subir para as fundações sem medo. Já as cartas médias, como um 5 ou um 6, às vezes são mais úteis no tabuleiro, servindo de base para outra sequência. Antes de esvaziar uma coluna, confira se há um Rei pronto para ocupá-la; uma coluna vazia sem Rei não ajuda em nada. E prefira jogadas do tabuleiro às do monte: o monte continua lá, mas uma carta escondida no tabuleiro só aparece se você abrir caminho.",
          "No modo virar 3, a ordem do monte importa muito. Tirar uma carta do descarte muda quais cartas vão aparecer na próxima volta, então pense antes de usar a carta de cima só porque ela encaixa. Por fim, use o botão Desfazer para explorar: na Paciência, testar um caminho e voltar atrás é a melhor forma de aprender a ler o tabuleiro.",
        ],
      },
    ],
  },
  {
    slug: "historia-dos-jogos-de-separar-cores",
    title: "Jogos de separar cores: das garrafas no celular à matemática",
    description:
      "Como surgiram os jogos de separar líquidos por cor, o que os matemáticos descobriram sobre eles e as estratégias para não ficar sem garrafa vazia.",
    category: "História dos jogos",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    readingMinutes: 5,
    keywords: ["garrafas coloridas", "jogo das garrafas", "jogo de separar cores", "separar líquidos por cor", "como ganhar no jogo das garrafas", "jogo de lógica"],
    callToAction: {
      href: "/bottles",
      label: "Jogar Garrafas Coloridas",
    },
    sections: [
      {
        heading: "Um clássico que nasceu no celular",
        paragraphs: [
          "Muitos jogos de lógica têm séculos de história. Este não: o jogo das garrafas coloridas ficou conhecido pelos aplicativos de celular. Pesquisadores japoneses que estudaram o assunto procuraram a origem e contam que o primeiro aplicativo que encontraram foi lançado em janeiro de 2020, pela empresa IEC Global. Depois vieram muitos outros, de vários criadores.",
          "Há duas versões parecidas. Em uma, os tubos guardam bolinhas, e cada jogada move uma bolinha. Na outra, as garrafas guardam líquido, e as porções da mesma cor que estão juntas descem de uma vez. O objetivo é o mesmo: deixar cada recipiente com uma cor só.",
        ],
      },
      {
        heading: "Regras de uma frase, decisões difíceis",
        paragraphs: [
          "A regra inteira cabe em uma frase: você só pode despejar em uma garrafa vazia ou sobre a mesma cor, e só enquanto houver espaço. Cada garrafa funciona como uma pilha de pratos, em que só o de cima está ao alcance. O que interessa quase sempre está embaixo de outra coisa.",
          "No Puzzled, cada garrafa guarda quatro porções e cada fase começa com duas garrafas vazias. O que muda de um nível para outro é a quantidade de cores: até 5 no Fácil, 7 no Médio, 9 no Difícil e 12 no Especialista.",
        ],
      },
      {
        heading: "O que a matemática descobriu",
        paragraphs: [
          "Em 2022, um grupo de dez pesquisadores, entre eles Takehiro Ito e Ryuhei Uehara, apresentou um estudo sobre esses jogos. A primeira descoberta é curiosa: bolinhas e líquidos são equivalentes. Se uma posição tem solução em uma das versões, também tem na outra.",
          "A segunda explica por que o jogo prende tanto. Os autores provaram que decidir se uma posição qualquer tem solução é um problema NP-completo, a mesma família de problemas difíceis do Sudoku em tamanhos grandes. Ninguém conhece um método que seja rápido em todos os casos quando o número de garrafas cresce.",
          "Felizmente, as fases de tamanho normal não assustam um computador. No Puzzled, cada fase é sorteada a partir do seu número, e o jogo só a aceita depois de encontrar uma solução. Por isso a fase 20 do Médio é igual para todo mundo, e você pode desafiar alguém a resolvê-la em menos jogadas.",
        ],
      },
      {
        heading: "Estratégia: a garrafa vazia vale ouro",
        paragraphs: [
          "O erro mais comum é ocupar as duas garrafas vazias logo no começo. Antes de usar uma delas, procure todas as jogadas que juntam cores sem gastar espaço. Cada garrafa vazia é uma vaga de manobra, e sem vaga o jogo trava.",
          "Quando precisar abrir uma garrafa vazia, escolha a cor que mais aparece no topo das outras. Assim, a garrafa aberta recebe várias porções em seguida e tem chance de ficar pronta logo. Abrir uma garrafa para uma cor cujas outras porções estão no fundo prende a vaga por muito tempo.",
          "Olhe também para o fundo. Uma garrafa com as duas porções de baixo da mesma cor já está meio pronta, e vale mais a pena limpar o que está em cima do que esvaziá-la. Já uma garrafa com poucas porções é boa candidata a voltar a ficar vazia.",
        ],
      },
      {
        heading: "Ficou sem saída?",
        paragraphs: [
          "Acontece até com quem joga bem, porque o aperto costuma nascer de uma jogada feita bem antes. Use o Desfazer sem culpa e volte ao ponto em que ainda havia uma garrafa vazia. A Dica ajuda nisso: se não encontra solução a partir da posição atual, ela diz quantas jogadas desfazer.",
          "Se preferir seguir em frente, acrescente uma garrafa vazia. Ela pode ser usada uma vez por fase e quase sempre resolve o aperto, mas a fase não entra nos recordes. Para melhorar uma marca, jogue de novo a mesma fase: como as cores começam sempre no mesmo lugar, dá para planejar um caminho mais curto.",
        ],
      },
    ],
  },
  {
    slug: "historia-dos-jogos-de-adivinhar-palavras",
    title: "A história dos jogos de adivinhar palavras: do papel à palavra do dia",
    description:
      "Do Jotto de 1955 aos programas de TV e à palavra do dia no celular: conheça a história dos jogos de adivinhar palavras e aprenda a acertar em menos tentativas.",
    category: "História dos jogos",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    readingMinutes: 4,
    keywords: ["jogo de adivinhar palavras", "palavra secreta", "história dos jogos de palavras", "como acertar a palavra do dia", "melhor primeira palavra", "jogo de 5 letras"],
    callToAction: {
      href: "/secret-word",
      label: "Jogar Palavra secreta",
    },
    sections: [
      {
        heading: "Duas pessoas, duas palavras e um lápis",
        paragraphs: [
          "Muito antes dos celulares, já se jogava assim: cada pessoa escrevia em segredo uma palavra de cinco letras e as duas se revezavam nos palpites. Essa é a base do Jotto, criado em 1955 pelo americano Morton M. Rosenfeld.",
          "A resposta a cada palpite era um número: quantas letras ele tinha em comum com a palavra escondida, sem dizer quais nem onde. Descobrir o resto dependia de riscar o alfabeto em uma folha e cruzar os palpites anteriores.",
        ],
      },
      {
        heading: "As letras ganham cor na televisão",
        paragraphs: [
          "Em 1987, o programa de TV Lingo estreou nos Estados Unidos com duplas tentando descobrir palavras de cinco letras em cinco chances. A novidade estava na resposta: as letras certas acendiam em uma cor e as que estavam fora de lugar, em outra.",
          "A Holanda ganhou a sua versão em 1989, e ela ficou no ar até 2014. A dica letra por letra deixou o jogo mais rápido e bem mais fácil de acompanhar de casa.",
        ],
      },
      {
        heading: "A palavra do dia",
        paragraphs: [
          "No começo da década de 2020, esse tipo de jogo virou hábito no celular. A receita era uma única palavra por dia, igual para todo mundo, e um resumo em símbolos para comparar com os amigos sem estragar a surpresa.",
          "No Puzzled, a Palavra secreta tem o desafio do dia e também partidas sem limite, com 4, 5 ou 6 letras e 7 tentativas. As respostas foram escolhidas entre palavras conhecidas, para ninguém perder por causa de um termo que nunca viu.",
        ],
      },
      {
        heading: "Como acertar em menos tentativas",
        paragraphs: [
          "Comece por uma palavra com letras comuns e sem repetição. Em português, A, E, O, S e R aparecem muito, então palavras como SERIA ou AREIO dizem bastante logo de cara. Se a primeira não ajudar, use na segunda letras totalmente novas.",
          "Depois, pense em posição. Muitas palavras em português terminam em A, E ou O, e certos encontros são frequentes, como LH, NH, CH, BR e TR. Uma letra laranja diz duas coisas: que ela existe e que não fica ali.",
          "Cuidado com as famílias de palavras parecidas, como GATO, MATO, PATO e RATO. Trocar só a primeira letra gasta uma tentativa por opção. Muitas vezes vale mais escrever outra palavra que junte várias dessas letras e elimine quase todas de uma vez.",
          "Por fim, lembre que uma letra pode se repetir. Se as pistas parecem não levar a nenhuma palavra, teste essa possibilidade antes de gastar a Dica.",
        ],
      },
    ],
  },
  {
    slug: "historia-dos-problemas-de-logica",
    title: "A história dos problemas de lógica: da zebra misteriosa à tabela de sim ou não",
    description:
      "Conheça a origem dos problemas de lógica com tabela e dicas, a lenda do teste de Einstein, e aprenda um método para resolver qualquer um sem chutar.",
    category: "História dos jogos",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    readingMinutes: 5,
    keywords: ["problemas de lógica", "como resolver problemas de lógica", "teste de Einstein", "enigma da zebra", "tabela de lógica", "jogo de lógica com dicas"],
    callToAction: {
      href: "/logic-grid",
      label: "Jogar Problema de lógica",
    },
    sections: [
      {
        heading: "Um mistério sem detetive",
        paragraphs: [
          "Cinco pessoas, cinco bichos, cinco horários e um punhado de frases soltas. Nenhuma frase conta a história inteira, mas todas juntas só permitem uma resposta. Essa é a receita dos problemas de lógica: descobrir quem combina com o quê a partir de dicas que, sozinhas, parecem dizer muito pouco.",
          "O formato não pede conta nem conhecimento prévio. Tudo o que você precisa saber está escrito nas dicas, e o trabalho é cruzar uma com a outra até que não sobre dúvida.",
        ],
      },
      {
        heading: "Lewis Carroll e a lógica como brincadeira",
        paragraphs: [
          "A ideia de transformar lógica em passatempo é antiga. Um dos nomes mais conhecidos dessa história é Lewis Carroll, o autor de Alice no País das Maravilhas, que também era matemático e deu aulas em Oxford por 25 anos. Em 1886 ele lançou The Game of Logic, um livro que ensinava a tirar conclusões de frases curiosas usando um diagrama e fichas de duas cores.",
          "O jogo de Carroll não era igual aos problemas de hoje, mas já trazia o essencial: frases de um lado, um quadro do outro e a conclusão aparecendo à medida que as casas são marcadas.",
        ],
      },
      {
        heading: "Quem é o dono da zebra?",
        paragraphs: [
          "O problema mais famoso do gênero saiu na revista Life International em dezembro de 1962. Ele descrevia cinco casas de cores diferentes, com moradores de nacionalidades, bichos, bebidas e cigarros diferentes, e terminava com duas perguntas: quem bebe água? Quem é o dono da zebra?",
          "Com o tempo, o enigma ganhou versões e uma lenda: a de que Albert Einstein o teria inventado quando criança e que só 2% das pessoas conseguiriam resolvê-lo. Por isso ele também é chamado de teste de Einstein. Não há evidência de que a história seja verdadeira. Com paciência e uma tabela, muito mais gente chega à resposta.",
        ],
      },
      {
        heading: "Por que usar uma tabela",
        paragraphs: [
          "A tabela cruza todas as categorias, duas a duas. Cada casa responde a uma pergunta de sim ou não: Ana adotou o gato? Quem adotou o gato chegou às 9h? Com isso, nada precisa ficar na memória, e uma informação negativa, que parece inútil quando lida, passa a ocupar um lugar e a fechar caminhos.",
          "O formato aparece em muitas revistas de passatempos e funciona bem no papel: basta uma folha, um lápis e um pouco de silêncio.",
        ],
      },
      {
        heading: "Um método para resolver sem chutar",
        paragraphs: [
          "Comece pelas dicas diretas, as que dizem que alguém fez ou não fez alguma coisa. Depois passe às comparações. Se Bruno chegou antes de quem adotou o coelho, Bruno não chegou no último horário e o dono do coelho não chegou no primeiro. De quebra, você descobre que são duas pessoas diferentes, então Bruno não adotou o coelho.",
          "A cada ✓, marque X no resto da linha e da coluna daquele bloco. Quando uma linha tem só uma casa livre, ela é sim. Em seguida, transfira o que você sabe: se Ana adotou o gato, tudo o que vale para Ana vale para o gato, e o que está descartado para um está descartado para o outro. É aqui que a maioria das pessoas trava, porque a informação já está na tabela, só que em outro bloco.",
          "Nos problemas difíceis, compare duas linhas inteiras. Se Carla só pode ter chegado às 8h ou às 9h, e quem escolheu a coleira azul só pode ter chegado às 10h ou às 11h, Carla não escolheu a coleira azul. E releia as dicas de tempos em tempos: uma frase que não ajudava no começo pode resolver tudo depois de algumas marcas.",
          "No Puzzled, cada problema é conferido por um programa que só usa esse tipo de dedução. Se ele chega ao fim, a solução é única e dá para encontrá-la sem chute. Quando travar, o botão Ajuda marca o próximo passo e explica o motivo.",
        ],
      },
    ],
  },
  {
    slug: "tatu-pipoca-por-que-o-milho-estoura",
    title: "Por que o milho estoura? A ciência da pipoca e as táticas do Tatu Pipoca",
    description:
      "Entenda o que faz o milho virar pipoca, conheça o tatu que se fecha em uma bola e aprenda táticas para passar de fase no Tatu Pipoca.",
    category: "Outros",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    readingMinutes: 4,
    keywords: ["tatu pipoca", "por que a pipoca estoura", "história da pipoca", "tatu-bola", "jogo de labirinto", "estratégia"],
    callToAction: {
      href: "/popcorn",
      label: "Jogar Tatu Pipoca",
    },
    sections: [
      {
        heading: "Uma panela de pressão do tamanho de um grão",
        paragraphs: [
          "O grão de milho de pipoca tem uma casca dura e, por dentro, amido com um pouco de água. No calor, essa água vira vapor e não tem por onde sair. A pressão sobe e o amido amolece, até que, perto dos 180 °C, a casca se rompe. O amido se expande de uma vez, esfria no ar e vira a espuma branca que a gente come.",
          "É por isso que um grão rachado quase nunca estoura: o vapor escapa antes da hora. Os outros tipos de milho também costumam falhar, porque a casca deles não segura tanta pressão.",
          "A pipoca é antiga. Em 2012, pesquisadores descreveram sabugos e palhas encontrados no litoral norte do Peru, com até cerca de 6.700 anos, e sinais de que parte daquele milho era comida como pipoca.",
        ],
      },
      {
        heading: "O tatu que vira bola",
        paragraphs: [
          "Nem todo tatu se enrola por completo. Quem faz isso são os tatus-bola, do gênero Tolypeutes: eles encaixam a cabeça e o rabo e fecham a carapaça em uma esfera. Uma das espécies, o Tolypeutes tricinctus, só existe no Brasil e é ameaçada de extinção.",
          "Na natureza, a bola serve para se proteger, não para correr. Rolar pela roça em alta velocidade é uma liberdade que tomamos no jogo.",
        ],
      },
      {
        heading: "Táticas para o Tatu Pipoca",
        paragraphs: [
          "Antes de plantar, escolha a saída. A pipoca quente voa em linha reta, então basta virar uma esquina para ficar a salvo. Se não houver esquina perto, não plante ali.",
          "Guarde a rolagem para emergências. Enquanto rola, o tatu não se machuca, nem com a pipoca quente. Mas a proteção acaba quando ele bate em algo, e é preciso esperar 4 segundos para usar de novo.",
          "Use a pipoca como isca. As formigas mudam de caminho para comer o que ficou no chão. Deixe um rastro longe de você, ou plante outra espiga perto dele.",
          "Aproveite as lagoas. Ninguém anda sobre a água, só as gralhas voam, mas a pipoca passa por cima. Dá para abrir o feno da outra margem sem chegar perto das pragas.",
          "Por fim, repare onde fica a toca logo no começo. Ela só abre com o último milho dourado, e o bônus de tempo diminui a cada segundo. Abrir o caminho até ela antes do fim poupa uma boa caminhada.",
        ],
      },
    ],
  },
  {
    slug: "historia-da-batalha-naval",
    title: "A história da Batalha naval: do papel quadriculado ao cálculo de probabilidades",
    description:
      "Conheça a história da Batalha naval, das partidas em papel do começo do século XX ao tabuleiro de plástico de 1967, e aprenda a acertar mais navios.",
    category: "História dos jogos",
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
    readingMinutes: 5,
    keywords: ["história da batalha naval", "batalha naval", "como ganhar na batalha naval", "estratégia batalha naval", "jogo de navios", "jogos de papel e lápis"],
    callToAction: {
      href: "/naval",
      label: "Jogar Batalha naval",
    },
    sections: [
      {
        heading: "Um jogo que cabia em uma folha de papel",
        paragraphs: [
          "Antes de virar brinquedo, a Batalha naval era um jogo de papel e lápis. Cada pessoa desenhava duas grades, escondia os seus navios em uma delas e usava a outra para anotar os tiros que dava no adversário. Bastavam uma folha quadriculada e alguém disposto a cantar “água” ou “acertou”.",
          "Ninguém sabe ao certo quem inventou a brincadeira. A origem costuma ser ligada à época da Primeira Guerra Mundial, mas há sinais mais antigos: conta-se que oficiais russos já jogavam antes da guerra, e o poeta Riurik Ivnev citou o jogo no seu diário em 1907. Também há quem veja semelhanças com o Basilinda, publicado nos Estados Unidos em 1890.",
        ],
      },
      {
        heading: "Dos blocos de papel ao tabuleiro de plástico",
        paragraphs: [
          "A primeira versão comercial foi o Salvo, lançado em 1931 nos Estados Unidos pela empresa Starex. Nas décadas de 1930 e 1940 surgiram várias outras, quase sempre blocos de folhas já impressas com as grades, prontas para rabiscar e jogar fora.",
          "O formato que muita gente tem na memória chegou em 1967, quando a Milton Bradley trocou o papel por maletas de plástico com navios em miniatura e pinos. Dez anos depois, em 1977, a mesma empresa lançou uma edição eletrônica com sons, um dos primeiros brinquedos com microprocessador. Em 1979 já havia uma versão para computador.",
          "Em 2025, o jogo entrou para o National Toy Hall of Fame, o hall da fama dos brinquedos dos Estados Unidos.",
        ],
      },
      {
        heading: "Regras que mudam de casa para casa",
        paragraphs: [
          "Como nasceu no papel, a Batalha naval tem muitas variações. O tamanho da grade, a lista de navios e o número de tiros por vez mudam de um grupo para outro. Duas dúvidas são clássicas: os navios podem se encostar? E quem acerta joga de novo?",
          "No Puzzled, a grade é de 10 por 10 e cada lado tem cinco navios, que ocupam 17 casas no total. A partida padrão tem um tiro por vez e navios que não se encostam, nem na diagonal. Tudo isso pode ser trocado nos Ajustes, para jogar do jeito que você aprendeu. Dá até para dar 3 tiros por rodada e saber só quantos acertaram, sem saber quais, o que transforma a partida em um jogo de dedução.",
        ],
      },
      {
        heading: "Como acertar mais tiros",
        paragraphs: [
          "Atirar ao acaso é um péssimo negócio. Uma análise publicada pelo site DataGenetics mostrou que, só na sorte, metade das partidas passa de 95 tiros em uma grade de 100 casas. Com um pouco de método, esse número despenca.",
          "O primeiro truque é pensar na grade como um tabuleiro de xadrez. O menor navio ocupa duas casas, então qualquer navio sempre passa por uma casa “clara” e uma “escura”. Enquanto procura, atire só em uma das cores e você corta a busca pela metade. Depois de um acerto, teste as casas vizinhas e, com dois acertos em linha, siga pelas pontas.",
          "O segundo passo é contar possibilidades. Um navio de cinco casas cabe de muitas maneiras no meio do mar e de poucas nos cantos, por isso os primeiros tiros rendem mais no centro. Conforme a água aparece, os espaços encolhem: se o porta-aviões ainda flutua, não perca tempo em um vão de três casas. Na mesma análise, a estratégia de atirar sempre na casa mais provável terminou metade das partidas em até 42 tiros.",
        ],
      },
      {
        heading: "Como o computador joga em cada nível",
        paragraphs: [
          "No Fácil, o computador atira ao acaso e só às vezes insiste perto de um acerto. No Médio, ele ainda procura sem método, mas depois de acertar persegue o navio até afundar. No Difícil, ele faz a conta das possibilidades a cada tiro e escolhe a casa mais provável.",
          "Em nenhum nível ele espia a sua frota: só usa o resultado dos próprios tiros, como faria uma pessoa. Nos nossos testes, com as regras padrão e navios sorteados, ele precisou em média de 62 tiros no Fácil, 50 no Médio e 38 no Difícil para afundar tudo.",
          "Para se defender, evite padrões fáceis de adivinhar. Varie entre navios deitados e em pé, use também as bordas, que recebem menos tiros de quem começa pelo centro, e mude a formação de uma partida para outra.",
        ],
      },
    ],
  },
  {
    slug: "historia-das-palavras-cruzadas",
    title: "A história das palavras cruzadas e como resolver mais rápido",
    description:
      "De um passatempo de Natal em um jornal de Nova York às bancas do Brasil: conheça a origem das palavras cruzadas e aprenda técnicas para completar a grade.",
    category: "História dos jogos",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    readingMinutes: 5,
    keywords: ["história das palavras cruzadas", "palavras cruzadas", "como resolver palavras cruzadas", "cruzadinha", "Arthur Wynne"],
    callToAction: {
      href: "/crossword",
      label: "Fazer palavras cruzadas",
    },
    sections: [
      {
        heading: "Um passatempo de dezembro",
        paragraphs: [
          "Em 21 de dezembro de 1913, o jornal New York World publicou na seção de diversões um passatempo novo. O autor era Arthur Wynne, jornalista nascido em Liverpool, na Inglaterra. A grade tinha a forma de um losango, com um vazio no meio, e cada palavra vinha com uma dica.",
          "Wynne chamou o jogo de Word-Cross. Pouco depois, os dois termos apareceram trocados no jornal, e a forma invertida, cross-word, acabou ficando. Em português, o nome virou palavras cruzadas.",
        ],
      },
      {
        heading: "A febre dos anos 1920",
        paragraphs: [
          "Por alguns anos, as cruzadas foram uma atração de um jornal só. Isso mudou em 1924, quando a editora Simon & Schuster, que estava começando, lançou o primeiro livro só de palavras cruzadas. O sucesso foi enorme, e o passatempo se espalhou pelos Estados Unidos e por outros países.",
          "Nem todo mundo gostou. Ainda em 1924, o New York Times publicou um texto que tratava as cruzadas como um desperdício de tempo. O jornal só mudou de ideia em 15 de fevereiro de 1942, quando publicou a primeira cruzada própria. Hoje ela é uma das mais conhecidas do mundo.",
        ],
      },
      {
        heading: "As cruzadas no Brasil",
        paragraphs: [
          "No Brasil, o jornal carioca A Noite costuma ser citado como o primeiro a publicar palavras cruzadas, em 1925. Nas décadas seguintes, elas ganharam revistas próprias, vendidas em bancas de todo o país, e entraram na rotina de salas de espera, viagens de ônibus e tardes de domingo.",
          "Por aqui também se popularizou um formato em que a dica fica dentro da própria grade, em uma casa pequena com uma seta. No formato tradicional, que é o usado no Puzzled, as casas são numeradas e as dicas ficam em duas listas: horizontais e verticais.",
        ],
      },
      {
        heading: "Como resolver mais rápido",
        paragraphs: [
          "Comece pelas certezas. Passe por todas as dicas uma vez e preencha só as que você sabe na hora. Cada resposta certa entrega letras para as palavras que cruzam com ela, e uma dica que parecia impossível fica fácil com duas ou três letras no lugar.",
          "Leia a dica com atenção à forma. Se ela está no plural, a resposta também deve estar. Se pede um verbo, a resposta é um verbo. Quando a dica traz um \"ou\", ela dá dois sentidos da mesma palavra: manga é fruta e também é parte da camisa.",
          "Conte as letras antes de escrever e desconfie das respostas que não combinam com os cruzamentos. Se três palavras em volta não encaixam, o erro provavelmente está na que passa pelo meio. E, se travar, faça uma pausa: é comum a palavra aparecer assim que você para de procurar.",
        ],
      },
      {
        heading: "Como funcionam as cruzadas do Puzzled",
        paragraphs: [
          "Cada partida monta uma grade nova com palavras e dicas escritas para o site. O nível fácil usa palavras do dia a dia em uma grade de até 9 por 9. O médio vai até 11 por 11 e mistura conhecimentos gerais. O difícil chega a 13 por 13 e pede mais de geografia, história, ciência e arte.",
          "As respostas entram sem acento e sem cedilha. O desafio do dia é o mesmo para todo mundo que joga no mesmo idioma, então dá para comparar o tempo com os amigos.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-quebra-cabeca",
    title: "A história do quebra-cabeça: de mapas cortados a obras de arte",
    description:
      "Como um mapa colado em madeira virou um dos passatempos mais queridos do mundo, e as técnicas de quem monta bem: bordas, cores e caixas por tema.",
    category: "História dos jogos",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    readingMinutes: 4,
    keywords: ["história do quebra-cabeça", "quebra-cabeça", "como montar quebra-cabeça", "john spilsbury", "quebra-cabeça de arte"],
    callToAction: {
      href: "/jigsaw",
      label: "Montar uma obra de arte",
    },
    sections: [
      {
        heading: "Tudo começou com mapas",
        paragraphs: [
          "Por volta de 1760, o cartógrafo londrino John Spilsbury colava mapas em placas de madeira e os recortava seguindo as fronteiras dos países. As crianças aprendiam geografia ao remontar o mundo. Ele costuma ser lembrado como o primeiro a vender quebra-cabeças, mas a ideia já circulava: a educadora Jeanne-Marie Leprince de Beaumont usava mapas de madeira em suas aulas na mesma época.",
          "Lady Charlotte Finch, responsável pela educação dos filhos do rei George III, também ensinava com esses mapas cortados. Eram peças caras, feitas à mão, para famílias ricas.",
        ],
      },
      {
        heading: "Da madeira ao papelão",
        paragraphs: [
          "Em inglês, o jogo se chama jigsaw puzzle por causa de uma serra, a jigsaw. O nome começou a ser ligado aos quebra-cabeças por volta de 1880, quando as peças eram cortadas com serras finas de recorte.",
          "As peças de papelão já existiam no século XIX, mas demoraram a vencer a madeira: os fabricantes achavam que pareciam de baixa qualidade, e a madeira dava mais lucro. Alguns quebra-cabeças de madeira traziam peças em forma de bichos e objetos, conhecidas como whimsies.",
        ],
      },
      {
        heading: "Um passatempo para tempos difíceis",
        paragraphs: [
          "Na crise dos anos 1930, o quebra-cabeça virou febre nos Estados Unidos. Era barato, durava várias noites e podia ser desmontado e passado adiante. Empresas chegaram a distribuir quebra-cabeças como propaganda. Décadas depois, na pandemia de Covid-19, a procura disparou de novo.",
          "Hoje existe até campeonato mundial. O primeiro aconteceu em 2019, em Valladolid, na Espanha. Em 2023, o vencedor individual, Alejandro Clemente León, montou 500 peças em pouco menos de 38 minutos.",
        ],
      },
      {
        heading: "Como montar mais rápido",
        paragraphs: [
          "Comece pelas bordas. As peças com lado reto são poucas e formam a moldura, que dá referência para todo o resto. No nosso jogo, o filtro Bordas mostra só elas.",
          "Depois, separe por cor e por tema. Em A Noite Estrelada, por exemplo, vale ter uma caixa para o céu, outra para o cipreste e outra para a vila. Com menos peças à vista, a certa aparece mais depressa. Monte primeiro as partes com desenho marcante, como um rosto ou a lua, e deixe os fundos lisos para o fim.",
          "Nas áreas de uma cor só, olhe para o formato e para a direção das pinceladas. E não tenha pressa: montar um pedaço solto fora da moldura e levá-lo inteiro para o lugar também vale.",
        ],
      },
      {
        heading: "Por que obras de arte",
        paragraphs: [
          "Montar um quadro é um jeito de olhar para ele com calma. Ao procurar o lugar de uma peça, você repara nas pinceladas de Van Gogh, nos pontinhos de Seurat e nos detalhes que passam batido em uma visita rápida ao museu.",
          "As obras do nosso jogo estão em domínio público, ou seja, pertencem a todo mundo. Há clássicos do mundo todo, da Mona Lisa à Grande Onda de Hokusai, e também o brasileiro Independência ou Morte, de Pedro Américo.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-freecell",
    title: "A história do FreeCell: a paciência em que quase nada é sorte",
    description:
      "Da paciência de Baker ao computador PLATO e ao Windows: conheça a história do FreeCell, a partida que ninguém venceu e as estratégias para ganhar mais.",
    category: "História dos jogos",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    readingMinutes: 5,
    keywords: ["história do freecell", "freecell", "como ganhar no freecell", "estratégia freecell", "paciência", "partida 11982"],
    callToAction: {
      href: "/freecell",
      label: "Jogar FreeCell",
    },
    sections: [
      {
        heading: "Uma paciência de cartas abertas",
        paragraphs: [
          "Na maioria das paciências, parte das cartas fica escondida e a sorte decide muita coisa. No FreeCell, as 52 cartas são distribuídas abertas em oito colunas. Você vê tudo desde o primeiro segundo, então ganhar ou perder depende quase só das suas escolhas.",
          "A ideia tem parentes mais velhos. Um deles é o Eight Off, que também guarda cartas em espaços de apoio. Outro é o Baker's Game, apresentado por Martin Gardner na revista Scientific American em junho de 1968. Quem o ensinou a Gardner foi C. L. Baker, que tinha aprendido com o pai, que por sua vez aprendeu com um inglês na década de 1920.",
        ],
      },
      {
        heading: "Uma mudança pequena, um jogo novo",
        paragraphs: [
          "No Baker's Game, as colunas são montadas com cartas do mesmo naipe, e muitas partidas ficam sem saída. Em 1978, Paul Alfille, então estudante de medicina na Universidade de Illinois, trocou essa regra: as cartas passaram a alternar cores, como na Paciência tradicional. Ele programou o jogo no PLATO, um sistema de computadores usado em ensino, e assim nasceu o FreeCell.",
          "A troca parece pequena, mas mudou tudo. Com o dobro de encaixes possíveis, quase toda distribuição passou a ter solução, sem que o jogo ficasse fácil.",
        ],
      },
      {
        heading: "O Windows e a partida 11982",
        paragraphs: [
          "O grande público conheceu o FreeCell pelas versões de Jim Horne para DOS e para Windows. A do Windows saiu em um pacote de jogos no começo dos anos 1990 e, desde 1995, acompanha o sistema. Ela trazia 32 mil partidas numeradas, o que permitia comparar resultados com os amigos.",
          "Entre 1994 e 1995, Dave Ring organizou pela internet um mutirão para resolver todas elas. Os voluntários venceram uma por uma, menos a de número 11982. Mais tarde, programas de computador confirmaram que ela não tem solução. É a única entre as 32 mil.",
          "Em 2018, um levantamento com 8,6 bilhões de distribuições encontrou cerca de uma sem solução a cada 84 mil. Ou seja, mais de 99,99% podem ser vencidas. No Puzzled, cada partida é conferida antes de aparecer na tela, então a sua sempre tem saída. A numeração é nossa: o mesmo número em outro site dá cartas diferentes.",
        ],
      },
      {
        heading: "A conta das células livres",
        paragraphs: [
          "Pela regra, só uma carta se move por vez. Quando você leva uma sequência inteira, o jogo está usando os espaços vazios como apoio. Por isso o tamanho tem limite: conte as células livres, some um e dobre para cada coluna vazia. Com três células livres são quatro cartas; com três células e uma coluna vazia, oito.",
          "Se o destino for a própria coluna vazia, ela não entra na conta. Essa fórmula explica a regra de ouro do jogo: espaço vazio é força. Quem enche as quatro células cedo perde a liberdade de mexer nas sequências.",
        ],
      },
      {
        heading: "Estratégias para vencer mais",
        paragraphs: [
          "Antes da primeira jogada, procure os Ases e os 2. Se estiverem no fundo das colunas, abrir caminho até eles é a prioridade. Depois, escolha uma coluna para esvaziar, de preferência uma curta e sem cartas baixas presas.",
          "Prefira jogadas entre colunas às que ocupam uma célula, e só guarde uma carta quando já souber como ela vai sair de lá. Uma coluna vazia vale mais do que uma célula: evite gastá-la com uma carta solta e use-a para receber um Rei ou uma sequência longa.",
          "Tome cuidado também com as fundações. Subir uma carta cedo demais pode tirar o apoio de outra que ainda precisaria dela na coluna. E use o botão Desfazer sem culpa: como não há nada escondido, voltar e testar outro caminho faz parte do raciocínio.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-nonograma",
    title: "A história do Nonograma: janelas acesas, jornais de domingo e videogames",
    description:
      "Saiba como o Nonograma nasceu no Japão, ganhou o mundo pelos jornais britânicos e pelos videogames, e aprenda as técnicas para resolver qualquer grade sem chutar.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-31",
    readingMinutes: 6,
    keywords: ["história do nonograma", "nonograma", "como resolver nonograma", "jogo de lógica"],
    callToAction: {
      href: "/nonogram",
      label: "Jogar Nonograma",
    },
    sections: [
      {
        heading: "Uma figura escondida em números",
        paragraphs: [
          "O Nonograma é uma grade em branco com números ao lado de cada linha e em cima de cada coluna. Cada número indica um bloco de casas pintadas seguidas, na ordem em que aparecem, e entre dois blocos há sempre pelo menos uma casa vazia. Quando todas as pistas são respeitadas ao mesmo tempo, a grade revela uma figura.",
          "A graça está no cruzamento das informações. Uma pista de linha sozinha raramente diz onde fica cada bloco, mas ela limita as possibilidades, e essas limitações alteram o que as colunas podem ser. O jogo é uma conversa constante entre linhas e colunas até que não sobre dúvida.",
        ],
      },
      {
        heading: "Do Japão para os jornais",
        paragraphs: [
          "A ideia surgiu no Japão no fim dos anos 1980. A editora gráfica Non Ishida venceu, em 1987, um concurso em que criou imagens acendendo e apagando as janelas de um prédio, e percebeu que aquilo podia virar um passatempo de lógica. Na mesma época, o criador de puzzles Tetsuya Nishio chegou a um formato parecido de forma independente, e as primeiras grades começaram a sair em revistas japonesas.",
          "O salto internacional veio quando o britânico James Dalgety levou o jogo ao Reino Unido e o batizou de Nonogram, juntando o nome de Non Ishida à palavra diagrama. A partir de 1990, o jornal The Sunday Telegraph passou a publicar uma grade por semana, e o puzzle ganhou outros nomes pelo caminho, como Griddlers, Hanjie e pintura por números.",
        ],
      },
      {
        heading: "A era dos videogames",
        paragraphs: [
          "Nos anos 1990 o Nonograma chegou aos consoles portáteis. A tela em grade dos portáteis combinava com o jogo, e a versão eletrônica acrescentou cronômetro, marcação de casas vazias e a satisfação de ver a figura aparecer no fim.",
          "Desde então o formato nunca saiu de cena: existe em revistas, aplicativos, sites e livros com centenas de grades. Matemáticos também se interessaram por ele, porque resolver nonogramas grandes em geral é um problema computacionalmente difícil, mesmo que as grades bem construídas possam ser resolvidas só com dedução.",
        ],
      },
      {
        heading: "Como resolver sem chutar",
        paragraphs: [
          "Comece pelas sobreposições. Em uma linha de 10 casas com a pista 7, o bloco pode começar no máximo três casas mais à direita; seja qual for a posição, as casas 4 a 7 ficam pintadas. A conta é simples: o que sobra da linha depois de somar os blocos e os espaços obrigatórios mostra quanto cada bloco pode se mexer, e todo bloco maior que essa folga tem casas garantidas no meio.",
          "Depois, use as marcações de X. Quando uma linha já tem todos os blocos completos, o restante fica vazio. Casas vazias encurtam o espaço disponível e criam novas sobreposições nas colunas. As bordas também ajudam: uma casa pintada encostada na borda já define o começo do primeiro bloco, e você pode completá-lo de uma vez.",
          "No Puzzled, cada nonograma é gerado com solução única e conferido por um resolvedor que só usa dedução linha a linha, então nunca é preciso chutar. Comece pelo 5x5 para pegar o ritmo, passe ao 10x10 e, quando as sobreposições ficarem naturais, encare o 15x15 ou o desafio do dia.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-reversi",
    title: "A história do Reversi: da Inglaterra vitoriana à estratégia dos cantos",
    description:
      "Conheça a origem do Reversi, como uma regra simples de cercar e virar peças virou um clássico de tabuleiro e quais ideias de estratégia ajudam a vencer.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 7,
    keywords: ["história do reversi", "estratégia de reversi", "como jogar reversi", "jogo de tabuleiro", "cantos e mobilidade"],
    callToAction: {
      href: "/reversi",
      label: "Jogar Reversi",
    },
    sections: [
      {
        heading: "Uma rivalidade na Inglaterra do século XIX",
        paragraphs: [
          "O Reversi nasceu na Inglaterra, por volta de 1883, e começou cercado de disputa. Dois ingleses, Lewis Waterman e John W. Mollett, afirmavam ter inventado o jogo, e a briga sobre quem chegou primeiro foi parar nas revistas da época. O nome Reversi vem justamente do gesto central da partida: reverter as peças do adversário para a sua cor.",
          "A versão vitoriana já tinha a ideia que define o jogo até hoje. Uma peça colocada no tabuleiro prende, em linha reta, as peças inimigas que ficam entre ela e outra peça da mesma cor, e todas as peças presas mudam de lado. Os detalhes, porém, eram diferentes: cada jogador tinha um estoque limitado de peças e a abertura no centro não era fixa. O jogo fez sucesso como passatempo de salão e chegou a outros países europeus ainda no fim do século XIX.",
        ],
      },
      {
        heading: "O renascimento japonês e as regras modernas",
        paragraphs: [
          "No começo dos anos 1970, o japonês Goro Hasegawa popularizou uma versão com regras padronizadas: tabuleiro de 8 por 8, 64 peças de duas faces, quatro peças cruzadas no centro e as pretas começando. Lançada comercialmente no Japão com o nome Othello, essa versão virou febre e fixou as regras que quase todo mundo usa hoje, inclusive o Puzzled.",
          "A partir de 1977, campeonatos mundiais passaram a reunir jogadores de vários países, e o Japão dominou boa parte dos títulos. O jogo também ganhou fama pelo slogan de que se aprende em um minuto e se domina numa vida inteira. É uma descrição honesta: as regras cabem em três frases, mas a estratégia contradiz a intuição de quem está começando.",
        ],
      },
      {
        heading: "Computadores e um jogo quase resolvido",
        paragraphs: [
          "O Reversi sempre foi um campo de testes para a inteligência artificial. O número de jogadas possíveis em cada lance é pequeno e o fim da partida é fácil de calcular, o que permite que programas pesquisem muitos lances à frente. Em 1997, o programa Logistello venceu o campeão mundial Takeshi Murakami por 6 a 0, poucos meses depois de outro marco famoso dos computadores contra humanos, no xadrez.",
          "Em 2023, um pesquisador japonês publicou um estudo afirmando ter resolvido o Reversi 8 por 8 de forma fraca: com jogo perfeito dos dois lados, a partida termina empatada. Isso não tira a graça do jogo para pessoas, já que nenhum humano consegue memorizar essa perfeição, mas confirma o quanto o equilíbrio entre os dois lados é delicado.",
        ],
      },
      {
        heading: "Primeira lição: mais peças nem sempre é melhor",
        paragraphs: [
          "O erro mais comum de quem começa é escolher sempre a jogada que vira mais peças. No meio da partida, ter muitas peças costuma ser um problema: cada peça sua é uma ponte que o adversário pode usar para jogar, e um tabuleiro cheio da sua cor deixa você com poucas opções. Jogadores fortes muitas vezes passam o meio do jogo com menos peças e viram o placar só nos últimos lances.",
          "A ideia que substitui a contagem é a mobilidade. Prefira jogadas que deixem você com muitas opções no próximo lance e o adversário com poucas. Jogadas silenciosas, que viram uma ou duas peças no interior do tabuleiro sem abrir caminhos novos, costumam ser as melhores. Quando o adversário fica sem boas jogadas, ele é obrigado a entregar posições importantes.",
        ],
      },
      {
        heading: "Cantos, casas X e bordas",
        paragraphs: [
          "Os quatro cantos são as casas mais valiosas do tabuleiro, porque uma peça no canto nunca pode ser virada. A partir de um canto, o jogador consegue construir bordas e blocos estáveis que ficam com ele até o fim. Por isso, boa parte da estratégia gira em torno de conquistar cantos e de não oferecê-los ao adversário.",
          "As casas diagonais vizinhas a cada canto, chamadas de casas X, são as mais perigosas. Jogar nelas com o canto vazio quase sempre abre caminho para o adversário tomar o canto. As casas laterais ao lado do canto, chamadas de casas C, também pedem cuidado. Já as bordas, longe dos cantos, são boas quando formam linhas que o adversário não consegue atacar.",
        ],
      },
      {
        heading: "Como treinar no Puzzled",
        paragraphs: [
          "O Reversi do Puzzled tem três níveis contra o computador. O Fácil prefere virar muitas peças e não presta atenção nos cantos, o que é ótimo para testar a ideia da mobilidade. O Médio pensa dois lances à frente e conhece o valor das casas. O Difícil pesquisa mais fundo e calcula o fim da partida com exatidão nas últimas casas, então qualquer canto entregue costuma custar a vitória.",
          "Também dá para jogar a dois no mesmo aparelho, passando o celular ou dividindo o teclado e o mouse. Use os pontos de ajuda para ver as jogadas possíveis, o botão Desfazer para testar alternativas e o recorde por nível para acompanhar sua evolução. Comece pelos cantos e pela mobilidade, e o placar final vai mudar mais rápido do que parece.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-calcudoku",
    title: "A história do Calcudoku: o puzzle que junta Sudoku e contas",
    description:
      "Conheça a origem do Calcudoku, criado por um professor japonês para ensinar matemática, e aprenda as estratégias que destravam regiões, somas e produtos.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["história do calcudoku", "calcudoku", "como jogar calcudoku", "estratégia calcudoku", "puzzle de contas"],
    callToAction: {
      href: "/calcudoku",
      label: "Jogar Calcudoku",
    },
    sections: [
      {
        heading: "Uma sala de aula no Japão",
        paragraphs: [
          "O Calcudoku nasceu em 2004, nas aulas do professor de matemática japonês Tetsuya Miyamoto. Ele procurava um jeito de fazer os alunos treinarem contas e raciocínio sem depender de explicações longas: o próprio puzzle deveria ensinar. A ideia era que o estudante descobrisse sozinho, tentando, errando e ajustando, por que uma combinação funciona e outra não.",
          "A estrutura pega emprestada a regra mais famosa do Sudoku, a de não repetir números em linhas e colunas, e troca os blocos fixos por regiões de formatos variados. Cada região traz um resultado e uma operação. Assim, o jogador precisa pensar ao mesmo tempo em lógica de posição e em aritmética.",
        ],
      },
      {
        heading: "Dos jornais para as telas",
        paragraphs: [
          "No fim dos anos 2000 o puzzle chegou aos jornais do Reino Unido e dos Estados Unidos, ao lado das palavras cruzadas e do Sudoku. A versão comercial ganhou um nome de marca, mas o formato se espalhou com nomes genéricos como Calcudoku, Mathdoku e KenDoku, usados por sites e aplicativos de todo o mundo.",
          "A migração para a tela foi natural. Grades geradas por computador permitem partidas infinitas, vários tamanhos e a garantia de que cada puzzle tem uma solução só. É essa garantia que torna o jogo justo: todo número pode ser deduzido, sem precisar chutar.",
        ],
      },
      {
        heading: "Por onde começar uma grade",
        paragraphs: [
          "Comece pelas casas soltas, que já trazem o número, e pelas regiões com poucas combinações possíveis. Em uma grade 6x6, uma região de duas casas com 11+ só pode ser 5 e 6; uma com 5− só pode ser 1 e 6; uma com 3+ só pode ser 1 e 2. Anote essas duplas nas duas casas: mesmo sem saber a ordem, elas já eliminam esses números do resto da linha ou da coluna.",
          "Na multiplicação, pense em fatores primos. Em uma grade 7x7, uma região de duas casas com 35× precisa conter 5 e 7. Se uma região de três casas pede 60× em uma grade 5x5, a única saída é 3, 4 e 5, porque 2 × 5 × 6 exigiria um 6, que não existe. Quanto maior o número primo envolvido, mais rápido a região se resolve.",
        ],
      },
      {
        heading: "A conta da linha inteira",
        paragraphs: [
          "Toda linha e toda coluna usa cada número uma vez, então a soma de uma linha é sempre a mesma: 10 em uma grade 4x4, 15 em 5x5, 21 em 6x6 e 28 em 7x7. Quando quase todas as regiões de uma linha ficam dentro dela, essa soma revela o valor da casa que sobra. A mesma ideia vale para duas ou três linhas juntas, e é uma das ferramentas mais fortes das grades difíceis.",
          "Outra pista vem da paridade. Uma soma ímpar em duas casas exige um número par e um ímpar; um produto ímpar proíbe qualquer número par na região. Pequenas observações assim cortam metade das anotações de uma casa.",
        ],
      },
      {
        heading: "Como jogar no Puzzled",
        paragraphs: [
          "No Puzzled, o Calcudoku tem quatro níveis, do 4x4 com somas e subtrações ao 7x7 com as quatro operações. Toque em uma casa e escolha o número, use Notas para anotar candidatos e ative o destaque de conflitos para ver em vermelho repetições e contas que não fecham.",
          "Cada partida é gerada na hora e tem solução única. O melhor tempo de cada nível fica guardado no seu navegador, e partidas em que você pediu dica contam como resolvidas, mas não valem recorde. O desafio é chegar ao fim só com dedução.",
        ],
      },
    ],
  },
  {
    slug: "historia-dos-jogos-de-meteoros",
    title: "A história dos jogos de nave contra meteoros: inércia, vetores e sobrevivência",
    description:
      "De Spacewar! aos fliperamas de 1979, veja como nasceu o jogo de pilotar uma nave entre rochas espaciais e aprenda estratégias para sobreviver mais ondas no Meteoros.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["jogo de nave", "jogo de asteroides", "história dos fliperamas", "gráficos vetoriais", "meteoros online", "estratégia"],
    callToAction: {
      href: "/meteoros",
      label: "Jogar Meteoros",
    },
    sections: [
      {
        heading: "Uma nave, um computador e muita física",
        paragraphs: [
          "Em 1962, estudantes do MIT criaram Spacewar! em um computador PDP-1. Duas naves giravam ao redor de uma estrela, disparavam torpedos e precisavam lidar com gravidade e inércia. Não havia lojas de jogos nem fliperamas; havia uma máquina do tamanho de uma sala e a vontade de ver o que ela conseguia fazer.",
          "A ideia central de Spacewar! atravessou décadas: a nave não para quando você solta o acelerador. Ela continua deslizando na direção em que estava indo, e girar não muda o movimento, só a mira. Controlar uma nave assim é aprender a pensar em velocidade, não apenas em posição.",
        ],
      },
      {
        heading: "O fliperama de 1979",
        paragraphs: [
          "Em 1979, a Atari lançou Asteroids, criado por Lyle Rains e Ed Logg. O jogador pilotava uma nave triangular no meio de um campo de rochas que se partiam em pedaços menores a cada tiro. O monitor vetorial desenhava linhas finas e brilhantes em vez de pixels, o que dava ao espaço um visual limpo e marcante.",
          "O jogo virou um dos maiores sucessos da Atari nos fliperamas e ajudou a popularizar a disputa por recordes, com iniciais gravadas na tela de pontuação. A fórmula era simples de entender e difícil de dominar: rochas grandes são lentas, mas cada acerto cria rochas menores e mais rápidas.",
        ],
      },
      {
        heading: "Um gênero que nunca saiu de moda",
        paragraphs: [
          "Depois dos fliperamas, os jogos de nave contra meteoros chegaram a consoles, computadores pessoais, celulares e navegadores. Cada versão mudou algo, como cores, inimigos extras, escudos ou trilha sonora, mas manteve o essencial: uma tela que se emenda nas bordas, uma nave com inércia e um céu que fica mais perigoso a cada onda.",
          "O Meteoros do Puzzled segue essa tradição com visual próprio. A nave gira, acelera e atira; rochas grandes se dividem em médias, e as médias em pequenas. Cada onda traz mais rochas e um pouco mais de velocidade, e a cada 10.000 pontos você ganha uma vida extra.",
        ],
      },
      {
        heading: "Estratégias para sobreviver mais ondas",
        paragraphs: [
          "Acelere pouco. A tentação é sair voando pela tela, mas a inércia cobra caro: quanto mais rápido você está, mais tempo leva para corrigir o rumo. Jogadores experientes ficam perto do centro, giram para mirar e usam toques curtos no acelerador só para desviar.",
          "Não quebre tudo ao mesmo tempo. Cada rocha grande vira duas médias, e cada média vira duas pequenas. Se você parte várias rochas grandes de uma vez, a tela enche de fragmentos rápidos. Prefira limpar os pedaços de uma rocha antes de atacar a próxima.",
          "Lembre que as bordas se emendam. Uma rocha que sai pela direita volta pela esquerda, e seus tiros também. Olhe para os lados da tela antes de se mexer, e use isso a seu favor para acertar rochas que estão do outro lado.",
          "Por fim, aproveite os segundos de proteção depois de perder uma vida, quando a nave pisca. Use esse tempo para se posicionar, não para atacar sem pensar. Sobreviver é o que mantém a pontuação crescendo.",
        ],
      },
    ],
  },
  {
    slug: "historia-dos-jogos-de-inundar-cores",
    title: "Jogos de inundar cores: a história e a estratégia por trás da Maré de Cores",
    description:
      "De quebra-cabeças de navegador a problema estudado por cientistas da computação, veja de onde vêm os jogos de inundar o tabuleiro com cores e como jogar melhor.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-31",
    readingMinutes: 6,
    keywords: ["jogo de inundar cores", "maré de cores", "estratégia de jogo de cores", "jogos de lógica", "NP-difícil"],
    callToAction: {
      href: "/flood",
      label: "Jogar Maré de Cores",
    },
    sections: [
      {
        heading: "Uma regra que cabe em uma linha",
        paragraphs: [
          "Os jogos de inundar cores partem de uma grade preenchida ao acaso com poucas cores. O jogador controla uma única região, que começa em um canto. A cada jogada, escolhe uma cor: a região inteira passa a ter essa cor e, com isso, absorve todas as casas vizinhas que já tinham o mesmo tom. O objetivo é deixar o tabuleiro inteiro de uma cor só antes de acabar um limite de jogadas.",
          "A ideia vem do preenchimento por inundação, o famoso balde de tinta dos programas de desenho. Clicar com o balde em uma área pinta todos os pontos ligados a ela que têm a mesma cor. O jogo transforma essa ferramenta em desafio: em vez de pintar um desenho, você usa o balde repetidas vezes para conquistar a grade.",
        ],
      },
      {
        heading: "Dos duelos de dois jogadores ao passatempo de bolso",
        paragraphs: [
          "Antes da versão solitária ficar conhecida, já existiam variantes competitivas: dois jogadores começam em cantos opostos e disputam casas trocando de cor, sem poder escolher a cor que o adversário está usando. Quem dominar mais da metade do tabuleiro vence. Essas versões mostram que a mesma regra serve tanto para corrida contra o relógio quanto para disputa territorial.",
          "No fim dos anos 2000, uma versão para um jogador se espalhou por navegadores e pelos primeiros smartphones, com tabuleiro de 14x14, seis cores e 25 jogadas. O formato era ideal para o celular: partidas de um ou dois minutos, controles de um toque só e a vontade imediata de tentar de novo depois de perder por uma jogada.",
        ],
      },
      {
        heading: "Um jogo simples que os computadores acham difícil",
        paragraphs: [
          "Em 2010, pesquisadores da Universidade de Bristol mostraram que descobrir o menor número de jogadas para inundar um tabuleiro qualquer é um problema NP-difícil. Na prática, isso quer dizer que não se conhece um método rápido que garanta a solução ótima para tabuleiros grandes: o número de caminhos possíveis cresce depressa demais.",
          "Por isso, programas que jogam bem costumam usar heurísticas, regras práticas que encontram boas soluções sem provar que são as melhores. Na Maré de Cores, o limite de cada tabuleiro vem justamente de um resolvedor desse tipo, que olha duas jogadas à frente. Somamos uma pequena folga ao resultado dele, então todo tabuleiro tem solução dentro do limite, e um jogador atento consegue terminar com jogadas sobrando.",
        ],
      },
      {
        heading: "Estratégias que fazem diferença",
        paragraphs: [
          "Avance pela diagonal. A região começa no canto e o caminho mais longo até o canto oposto é a diagonal. Puxar a maré em direção ao centro cedo aumenta a borda da região e, com ela, as opções de cada jogada seguinte. Quem só segue pelas bordas costuma terminar com um bolsão distante que custa várias jogadas.",
          "Olhe para os grandes blocos, não só para os vizinhos. A jogada que pega mais casas agora nem sempre é a melhor. Muitas vezes vale escolher uma cor que abre caminho até um bloco grande do outro lado de uma faixa estreita. Pensar duas jogadas à frente já resolve boa parte dos tabuleiros.",
          "Elimine cores por completo. Quando uma cor some do tabuleiro, todas as jogadas seguintes ficam mais eficientes, porque sobram menos tons para limpar. Perto do fim, conte quantas cores ainda faltam: se restam três cores fora da maré, você precisa de pelo menos três jogadas, e a ordem certa pode economizar mais uma.",
        ],
      },
      {
        heading: "A Maré de Cores no Puzzled",
        paragraphs: [
          "A versão do Puzzled tem quatro tamanhos, de 10x10 com cinco cores até 22x22 com sete cores. Você joga tocando na paleta, tocando direto em uma casa do tabuleiro ou usando as teclas numéricas. Um modo com símbolos ajuda quem tem dificuldade para distinguir cores, e o botão Repetir deixa tentar o mesmo tabuleiro até achar um caminho mais curto.",
          "Seus recordes de menos jogadas, melhor tempo e vitórias ficam guardados no próprio navegador, separados por tamanho. Comece pelo Médio, que segue o formato clássico, e só depois encare o Gigante, em que cada jogada mal pensada pesa muito mais.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-quebra-blocos",
    title: "A história do Quebra-blocos: da raquete do Pong às fases de tijolos",
    description:
      "Veja como o jogo de raquete, bolinha e tijolos nasceu nos fliperamas dos anos 1970, ganhou fases e itens nos anos 1980 e quais estratégias ajudam a limpar cada fase.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["história do quebra-blocos", "quebra tijolos", "breakout", "jogo de raquete e bolinha", "jogos de arcade", "estratégia"],
    callToAction: {
      href: "/breakout",
      label: "Jogar Quebra-blocos",
    },
    sections: [
      {
        heading: "Do tênis de mesa eletrônico a uma parede de tijolos",
        paragraphs: [
          "No começo dos anos 1970, os fliperamas descobriram que uma raquete e uma bolinha bastavam para prender alguém na frente da tela. O Pong, lançado pela Atari em 1972, transformou o tênis de mesa em dois traços e um quadradinho. A pergunta seguinte era óbvia: e se, em vez de um adversário, o jogador enfrentasse uma parede?",
          "Em 1976 a Atari lançou o Breakout, que trocou o outro lado da quadra por fileiras de tijolos coloridos. A cada rebatida, a bolinha arrancava um pedaço da parede, e o objetivo passava a ser abrir caminho até o fundo. O jogo foi concebido por Nolan Bushnell e Steve Bristow, e a história mais contada da época é que o protótipo do circuito foi montado por Steve Wozniak, com Steve Jobs intermediando o trabalho, pouco antes de os dois fundarem a Apple.",
        ],
      },
      {
        heading: "Velocidade, ângulo e o túnel",
        paragraphs: [
          "O Breakout original já tinha as ideias que definem o gênero até hoje. A bolinha acelera depois de um certo número de golpes e quando atinge as fileiras mais altas. A raquete encolhe quando a bolinha bate no teto. E o ponto de contato na raquete muda o ângulo de saída, então o jogador não apenas defende: ele mira.",
          "Foi também ali que nasceu a jogada mais satisfatória do gênero, o túnel. Quando o jogador abre uma passagem em uma das laterais, a bolinha sobe por ela e fica quicando entre o teto e a parede, destruindo tijolos sozinha enquanto a raquete descansa.",
        ],
      },
      {
        heading: "Fases desenhadas e itens que caem",
        paragraphs: [
          "Nos anos seguintes surgiram variações com mais de uma bolinha e paredes que se moviam. Na metade dos anos 1980, os jogos do gênero ganharam fases com desenhos próprios, tijolos que pedem mais de um golpe, blocos indestrutíveis e itens que caem quando um tijolo quebra: raquete maior, bolinha mais lenta, várias bolinhas ao mesmo tempo, vida extra.",
          "Essa mudança transformou o jogo de reflexo em um pequeno quebra-cabeça. Cada fase passou a ter uma forma, e a forma sugere um plano: por onde abrir o primeiro buraco, quais tijolos deixar para depois, onde a bolinha pode ficar presa quicando em um canto.",
        ],
      },
      {
        heading: "Estratégias para limpar a fase",
        paragraphs: [
          "Mire nas laterais primeiro. Abrir um túnel em uma das pontas costuma render mais do que atacar o meio da parede, porque a bolinha que passa para cima dos tijolos quebra vários de uma vez sem voltar para a raquete. No Quebra-blocos do Puzzled isso ainda vale mais: cada tijolo acertado em sequência, sem a bolinha tocar na raquete, aumenta o multiplicador de pontos.",
          "Use a raquete para escolher o ângulo. Rebater com o centro manda a bolinha quase na vertical, o que é seguro, mas previsível. Rebater com as pontas manda a bolinha em diagonal, o que ajuda a alcançar os últimos tijolos escondidos nos cantos. Quando sobrarem poucos tijolos, vale arriscar as pontas.",
          "Não persiga todos os itens. Um item caindo do outro lado da tela pode fazer você deixar a bolinha passar. Pegue o que estiver no caminho e priorize a bolinha. Com a multibola, acompanhe a bolinha mais baixa; as outras ainda estão subindo.",
          "Leia o desenho da fase. Nas fases com aço, procure as passagens entre os blocos indestrutíveis antes de lançar. Na Fortaleza, por exemplo, o caminho para o miolo está nas aberturas da base. Nos tijolos com borda branca, os pontinhos mostram quantos golpes ainda faltam.",
        ],
      },
      {
        heading: "Por que continua divertido",
        paragraphs: [
          "O Quebra-blocos sobreviveu a cinco décadas porque entrega progresso visível a cada segundo. A parede encolhe, a bolinha acelera e o jogador sente que cada rebatida é uma decisão. Quase todo celular e navegador já teve uma versão dele.",
          "No Puzzled, o Quebra-blocos tem 12 fases criadas para o site, itens, três níveis de velocidade e recorde salvo no seu navegador. Funciona com mouse, teclado e toque: no celular, basta arrastar o dedo sobre o tabuleiro.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-mahjong-paciencia",
    title: "A história do Mahjong Paciência: das mesas chinesas à pilha de peças na tela",
    description:
      "Veja como o Mahjong de quatro jogadores virou um quebra-cabeça solitário de pares, entenda a regra da peça livre e aprenda estratégias para limpar a mesa.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["história do mahjong", "mahjong paciência", "mahjong solitaire", "estratégia de mahjong", "jogo de pares"],
    callToAction: {
      href: "/mahjong",
      label: "Jogar Mahjong Paciência",
    },
    sections: [
      {
        heading: "O Mahjong original",
        paragraphs: [
          "Antes de virar paciência, o Mahjong era um jogo de mesa para quatro pessoas. Ele ganhou forma na China no século XIX, a partir de jogos de cartas mais antigos, e usa um conjunto de 144 peças: três naipes numerados de 1 a 9 (círculos, bambus e caracteres), ventos, dragões, flores e estações. Cada jogador compra e descarta peças tentando montar combinações, num ritmo parecido com o de jogos de cartas como o buraco.",
          "Nos anos 1920 o jogo virou febre nos Estados Unidos, com regras simplificadas e conjuntos vendidos em lojas de departamento. As peças, com desenhos delicados e o barulho característico quando são misturadas, ajudaram a criar a imagem que até hoje acompanha o nome Mahjong.",
        ],
      },
      {
        heading: "Do jogo em grupo ao quebra-cabeça solitário",
        paragraphs: [
          "A versão de paciência aproveita só as peças, não as regras do jogo original. Em vez de montar combinações contra outros jogadores, você encontra uma pilha em camadas e tira as peças em pares iguais. A primeira versão conhecida foi escrita por Brodie Lockard em 1981, no sistema educacional PLATO, e a ideia se espalhou pelos computadores pessoais nos anos seguintes. Versões comerciais em meados dos anos 1980 e o pacote de jogos do Windows no começo dos anos 1990 levaram a pilha de peças a milhões de telas.",
          "A montagem mais famosa lembra uma tartaruga, com 144 peças em cinco camadas. Ela é tão associada ao jogo que muita gente acha que é a única. Na prática, qualquer forma serve, desde que as peças se apoiem umas nas outras e criem dependências: uma peça só sai depois que outras saem.",
        ],
      },
      {
        heading: "A regra da peça livre",
        paragraphs: [
          "Toda a profundidade do jogo vem de uma regra curta: uma peça está livre quando nada está em cima dela e pelo menos um dos lados, o esquerdo ou o direito, está aberto. Peças do meio de uma fileira ficam presas até que uma das pontas seja retirada. Peças de baixo ficam presas até que a camada de cima saia.",
          "Isso transforma um simples jogo de achar pares em um problema de ordem. Pode haver três ou quatro peças iguais livres ao mesmo tempo, e a escolha de qual par tirar decide se a mesa vai abrir ou travar alguns lances depois.",
        ],
      },
      {
        heading: "Estratégias para limpar a mesa",
        paragraphs: [
          "Comece pelo que destrava mais. Peças no alto da pilha e nas pontas das fileiras longas costumam prender várias outras; tirá-las cedo abre caminho. Já um par que não libera nada pode esperar, porque ele continua disponível depois.",
          "Quando as quatro peças de um mesmo desenho estiverem livres, tire os dois pares: não há como errar. Quando só três estiverem livres, pare e olhe onde está a quarta. Se ela estiver presa embaixo de uma das três, use essa peça de cima no par, senão a quarta pode ficar sem companheira.",
          "Evite esvaziar uma fileira só por um lado quando o outro lado prende peças importantes, e preste atenção em peças iguais empilhadas uma sobre a outra: elas só saem se houver outra cópia livre em algum lugar da mesa.",
        ],
      },
      {
        heading: "O Mahjong Paciência no Puzzled",
        paragraphs: [
          "No Puzzled, as peças têm desenho próprio: pontos, barras e círculos numerados de 1 a 9, setas para os quatro ventos e três gemas. Você escolhe entre três montagens, Pirâmide, Fortaleza e Muralha, da mais aberta para a mais funda.",
          "Cada partida é distribuída de trás para frente: o jogo sorteia uma ordem em que as peças podem ser retiradas e só então coloca desenhos iguais em cada par dessa ordem. Por isso toda mesa tem solução. Se você travar, pode pedir uma dica, desfazer jogadas ou embaralhar o que sobrou, e o embaralhamento também mantém um caminho até o fim.",
        ],
      },
    ],
  },
  {
    slug: "como-jogar-sudoku",
    title: "Como jogar Sudoku: regras, candidatos e o primeiro método de resolução",
    description:
      "Um guia para começar no Sudoku: entenda linhas, colunas, blocos, números dados, candidatos e uma rotina simples para resolver sem chutar.",
    category: "Tutorial de sudoku",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 7,
    keywords: ["como jogar sudoku", "regras do sudoku", "tutorial de sudoku", "candidatos sudoku"],
    callToAction: {
      href: "/sudoku",
      label: "Praticar no Sudoku",
    },
    sections: [
      {
        heading: "A regra do jogo",
        paragraphs: [
          "No Sudoku clássico, você completa uma grade 9x9 usando os dígitos de 1 a 9. Cada linha deve conter todos os dígitos sem repetição; cada coluna também; cada bloco 3x3 também. Os números impressos no início são as pistas e não devem ser alterados.",
          "O jogo não exige cálculo. O número 7 não é maior nem melhor que o número 3; ele é apenas um símbolo que precisa ocupar uma posição válida. Por isso, Sudoku é um puzzle de eliminação e posicionamento.",
        ],
      },
      {
        heading: "Comece pelo que tem mais informação",
        paragraphs: [
          "Escolha uma linha, coluna ou bloco quase completo e pergunte: quais números ainda faltam? Depois teste esses números nas casas vazias, verificando os cruzamentos. Se uma casa pertence a uma linha que já tem 5, ela não pode receber 5. Se pertence a um bloco com 8, ela não pode receber 8.",
          "Quando uma casa só aceita um número, você encontrou um single. Quando um número só cabe em uma casa de uma região, você encontrou um single oculto. Esses dois padrões resolvem muitos sudokus fáceis e são a base para técnicas mais fortes.",
        ],
      },
      {
        heading: "Use candidatos com disciplina",
        paragraphs: [
          "Candidatos são anotações pequenas dentro das casas vazias. Eles representam possibilidades, não respostas. Ao preencher um número definitivo, remova esse número dos candidatos da mesma linha, coluna e bloco.",
          "Evite preencher candidatos sem revisar. Um candidato falso pode esconder uma conclusão; um candidato esquecido pode impedir que você enxergue um X-Wing, um Pointing Pair ou outro padrão. No Puzzled, o modo de candidatos ajuda a separar rascunho e resposta final.",
        ],
      },
    ],
  },
  {
    slug: "sudoku-pointing-pairs",
    title: "Pointing Pairs no Sudoku: como eliminar candidatos que apontam para fora do bloco",
    description:
      "Aprenda a técnica Pointing Pairs/Triples: quando todos os candidatos de um número em um bloco ficam na mesma linha ou coluna, você pode eliminar candidatos fora do bloco.",
    category: "Tutorial de sudoku",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 6,
    keywords: ["pointing pairs", "pointing triples", "técnicas de sudoku", "candidatos sudoku"],
    callToAction: {
      href: "/sudoku",
      label: "Treinar Pointing Pairs",
    },
    sections: [
      {
        heading: "A ideia central",
        paragraphs: [
          "Pointing Pair acontece quando, dentro de um bloco 3x3, todos os candidatos possíveis de um número estão alinhados na mesma linha ou na mesma coluna. Pode haver duas casas, formando um par, ou três casas, formando um triple. O nome importa menos que a lógica.",
          "Se o número 6 precisa ficar em algum lugar daquele bloco e todos os lugares possíveis estão na linha 4, então o 6 daquele bloco obrigatoriamente ocupará a linha 4. Como a linha 4 só pode ter um 6, você pode remover o candidato 6 do restante da linha, fora do bloco.",
        ],
      },
      {
        heading: "Passo a passo",
        paragraphs: [
          "Olhe bloco por bloco. Escolha um número e marque mentalmente onde ele ainda pode entrar. Se as posições se espalham pelo bloco, não há Pointing Pair. Se ficam todas no mesmo trilho horizontal ou vertical, siga esse trilho para fora do bloco e elimine o mesmo candidato.",
          "Depois de eliminar, revise as regiões afetadas. Às vezes a remoção cria um single em outra coluna; às vezes prepara uma técnica maior. O valor da técnica está na limpeza do tabuleiro, mesmo quando ela não preenche uma casa imediatamente.",
        ],
      },
      {
        heading: "Erro comum",
        paragraphs: [
          "Não basta ver dois candidatos iguais alinhados dentro do bloco. Eles precisam ser todos os candidatos daquele número dentro do bloco. Se houver um terceiro candidato do mesmo número em outra linha do mesmo bloco, a conclusão desaparece.",
        ],
      },
    ],
  },
  {
    slug: "sudoku-x-wing",
    title: "X-Wing no Sudoku: encontre o retângulo que remove candidatos",
    description:
      "Entenda a técnica X-Wing para Sudoku: quatro candidatos em duas linhas e duas colunas que travam a posição de um número e liberam eliminações.",
    category: "Tutorial de sudoku",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 7,
    keywords: ["x-wing sudoku", "técnica x-wing", "sudoku avançado", "eliminar candidatos"],
    callToAction: {
      href: "/sudoku",
      label: "Treinar X-Wing",
    },
    sections: [
      {
        heading: "O padrão",
        paragraphs: [
          "Um X-Wing ocorre quando um candidato aparece exatamente em duas casas de uma linha, e o mesmo candidato aparece exatamente nas mesmas duas colunas de outra linha. Essas quatro casas formam os cantos de um retângulo.",
          "Imagine o candidato 7 em L2C3 e L2C8; na linha 6, o 7 também só aparece em C3 e C8. O 7 da linha 2 precisa escolher uma dessas colunas; o 7 da linha 6 ficará na outra. Em qualquer cenário, as colunas 3 e 8 já estão reservadas para esses dois 7.",
        ],
      },
      {
        heading: "A eliminação",
        paragraphs: [
          "Depois de confirmar o retângulo, remova o mesmo candidato das outras casas dessas duas colunas. O raciocínio também funciona invertido: se o padrão começa em duas colunas e usa as mesmas duas linhas, você elimina das outras casas dessas linhas.",
          "O X-Wing raramente coloca um número diretamente. Ele destrava o puzzle por remoção. Após aplicar a técnica, procure singles, pares nus, pares ocultos e interações bloco-linha; o efeito costuma aparecer alguns passos depois.",
        ],
      },
      {
        heading: "Como procurar",
        paragraphs: [
          "Escolha um candidato, por exemplo o 4, e varra as linhas procurando linhas onde o 4 apareça apenas duas vezes. Anote mentalmente as colunas. Quando duas linhas compartilham o mesmo par de colunas, investigue o retângulo.",
          "No Sudoku do Puzzled, o filtro pode ajudar a destacar candidatos. Use esse destaque como apoio visual, mas mantenha a regra na cabeça: duas regiões de base, duas posições por região, mesmas regiões de cobertura.",
        ],
      },
    ],
  },
  {
    slug: "sudoku-xy-wing",
    title: "X-Y-Wing no Sudoku: a asa que conecta três casas com dois candidatos",
    description:
      "Aprenda X-Y-Wing: um padrão com pivô XY, duas asas XZ e YZ, e eliminações do candidato Z nas casas que enxergam as duas asas.",
    category: "Tutorial de sudoku",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 7,
    keywords: ["x-y-wing sudoku", "xy-wing", "sudoku avançado", "pivô sudoku", "asas sudoku"],
    callToAction: {
      href: "/sudoku",
      label: "Treinar X-Y-Wing",
    },
    sections: [
      {
        heading: "Pivô e asas",
        paragraphs: [
          "X-Y-Wing usa três casas com exatamente dois candidatos cada. A casa pivô tem candidatos X e Y. Uma asa, que enxerga o pivô, tem X e Z. A outra asa, que também enxerga o pivô, tem Y e Z. O candidato comum às asas é Z.",
          "As asas não precisam enxergar uma à outra. O requisito é que cada asa enxergue o pivô por linha, coluna ou bloco. A eliminação atinge casas que enxergam simultaneamente as duas asas.",
        ],
      },
      {
        heading: "Por que funciona",
        paragraphs: [
          "Se o pivô virar X, a asa XZ não pode ser X, então vira Z. Se o pivô virar Y, a asa YZ não pode ser Y, então vira Z. Em todos os cenários, pelo menos uma asa será Z.",
          "Portanto, qualquer casa que enxergue as duas asas não pode manter Z como candidato. Se ela fosse Z, entraria em conflito com a asa que inevitavelmente precisa conter Z.",
        ],
      },
      {
        heading: "Uma forma prática de encontrar",
        paragraphs: [
          "Filtre mentalmente as casas com dois candidatos. Escolha uma como pivô e procure duas casas relacionadas: uma compartilhando o primeiro candidato, outra compartilhando o segundo. Se as duas asas têm um terceiro candidato igual, teste as interseções.",
          "O X-Y-Wing é uma técnica de precisão. Não elimine candidatos que veem apenas uma asa. A casa alvo precisa estar na zona de influência das duas asas ao mesmo tempo.",
        ],
      },
    ],
  },
  {
    slug: "sudoku-swordfish",
    title: "Swordfish no Sudoku: o peixe de três linhas que limpa candidatos",
    description:
      "Guia da técnica Swordfish: reconheça candidatos distribuídos em três linhas e três colunas para fazer eliminações seguras em puzzles difíceis.",
    category: "Tutorial de sudoku",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 7,
    keywords: ["swordfish sudoku", "técnicas avançadas de sudoku", "fish sudoku", "candidatos"],
    callToAction: {
      href: "/sudoku",
      label: "Treinar Swordfish",
    },
    sections: [
      {
        heading: "Um X-Wing maior",
        paragraphs: [
          "Swordfish é parente do X-Wing. Em vez de duas linhas e duas colunas, ele usa três linhas e três colunas para um mesmo candidato. Nas três linhas escolhidas, todas as aparições possíveis daquele candidato devem ficar confinadas às mesmas três colunas.",
          "Quando isso acontece, os três exemplares do número ocuparão aquelas três colunas em alguma ordem. Logo, o mesmo candidato pode ser removido das outras casas dessas colunas.",
        ],
      },
      {
        heading: "Nem sempre são nove candidatos",
        paragraphs: [
          "Um Swordfish pode ter seis, sete, oito ou nove marcas, dependendo de quantas possibilidades aparecem nas linhas de base. O ponto é o confinamento: cada linha da formação tem duas ou três posições, e a união dessas posições usa exatamente três colunas.",
          "Também existe a versão por colunas. Se você encontra três colunas em que um candidato fica restrito às mesmas três linhas, elimina esse candidato das outras casas dessas linhas.",
        ],
      },
      {
        heading: "Quando procurar",
        paragraphs: [
          "Procure Swordfish depois que singles, pares, interações bloco-linha e X-Wing não renderem. A técnica é poderosa, mas exige candidatos organizados. Sem anotações limpas, o padrão fica quase invisível.",
          "Ao encontrar um possível peixe, valide antes de eliminar: é o mesmo candidato? São exatamente três regiões de base? As posições de cobertura são exatamente três? Existe candidato fora dessas posições em alguma região de base? Essas perguntas evitam a maioria dos erros.",
        ],
      },
    ],
  },
  {
    slug: "sudoku-candidatos-e-singles",
    title: "Candidatos, naked singles e hidden singles: o alicerce do Sudoku",
    description:
      "Aprenda a usar candidatos sem poluir o tabuleiro e domine os dois singles mais importantes: casa com uma possibilidade e número com uma única posição.",
    category: "Tutorial de sudoku",
    publishedAt: "2026-04-09",
    updatedAt: "2026-04-09",
    readingMinutes: 6,
    keywords: ["candidatos sudoku", "naked single", "hidden single", "tutorial sudoku"],
    callToAction: {
      href: "/sudoku",
      label: "Praticar candidatos",
    },
    sections: [
      {
        heading: "Candidatos são hipóteses controladas",
        paragraphs: [
          "Uma casa vazia pode aceitar alguns números e rejeitar outros por causa da linha, da coluna e do bloco. Anotar essas possibilidades cria o conjunto de candidatos. O objetivo não é encher a grade de marcas, e sim registrar informação suficiente para enxergar padrões.",
          "Sempre que inserir uma resposta definitiva, faça uma limpeza: o número colocado sai dos candidatos das casas relacionadas. Essa manutenção é mais importante que a velocidade.",
        ],
      },
      {
        heading: "Naked single",
        paragraphs: [
          "Um naked single aparece quando uma casa tem apenas um candidato. Se a casa só pode ser 9, ela é 9. É direto, visível e costuma surgir depois de uma sequência de eliminações.",
          "Antes de resolver técnicas avançadas, passe pelo tabuleiro procurando casas com um único candidato. Ignorar um single pode transformar um puzzle simples em uma investigação desnecessária.",
        ],
      },
      {
        heading: "Hidden single",
        paragraphs: [
          "Um hidden single aparece quando um número só tem uma posição possível dentro de uma região, mesmo que aquela casa tenha outros candidatos anotados. Por exemplo: em um bloco, apenas uma casa aceita o 4. Então essa casa é 4.",
          "Para encontrá-lo, mude a pergunta. Não olhe apenas casa por casa; olhe número por número dentro de cada linha, coluna e bloco. Onde o 1 pode entrar? Onde o 2 pode entrar? Essa varredura revela candidatos únicos escondidos.",
        ],
      },
    ],
  },
  {
    slug: "historia-dos-jogos-de-raquete",
    title: "Dos osciloscópios aos fliperamas: a história dos jogos de raquete",
    description:
      "Como uma bolinha quicando em uma tela de laboratório virou o primeiro grande sucesso dos videogames, e o que separa uma rebatida segura de um ponto vencedor.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    keywords: ["história dos videogames", "jogo de raquete", "tennis for two", "magnavox odyssey", "jogos de fliperama", "estratégia"],
    callToAction: {
      href: "/paddle",
      label: "Jogar Rebatida",
    },
    sections: [
      {
        heading: "Uma bola em um laboratório",
        paragraphs: [
          "Em 1958, o físico William Higinbotham queria deixar mais interessante o dia de visitação do Laboratório Nacional de Brookhaven, nos Estados Unidos. Com um computador analógico e a tela redonda de um osciloscópio, ele montou o Tennis for Two: uma quadra vista de lado, uma rede no meio e uma bola que obedecia à gravidade. Cada visitante girava um botão para escolher o ângulo e apertava outro para rebater.",
          "O aparelho foi desmontado pouco depois, e a ideia ficou anos esquecida. Mesmo assim, ele já tinha o essencial do gênero: dois lados, um objeto que vai e volta e a tensão de reagir a tempo. Não havia placar nem tela de vitória; bastava não deixar a bola cair.",
        ],
      },
      {
        heading: "A raquete chega à sala de casa",
        paragraphs: [
          "No fim dos anos 1960, o engenheiro Ralph Baer construiu protótipos de um aparelho que ligava na televisão da sala. Um dos jogos era justamente uma partida de tênis de mesa: dois blocos verticais e um ponto luminoso. O projeto virou o Magnavox Odyssey, lançado em 1972 e considerado o primeiro console doméstico.",
          "No mesmo ano, um jogo de raquetes em gabinete de fliperama colocado em um bar da Califórnia fez tanto sucesso que, segundo a história contada pelos criadores, a máquina parou porque a caixa de moedas encheu. Aquilo mostrou que videogame podia ser negócio, e a década seguinte encheu bares, shoppings e salas de estar de versões e imitações.",
        ],
      },
      {
        heading: "Por que a ideia nunca envelheceu",
        paragraphs: [
          "Jogos de raquete se explicam em segundos. Não há menus complicados nem regras escondidas: a bola vem, você rebate. Essa clareza fez deles a porta de entrada de uma geração inteira e explica por que o formato continua sendo usado para ensinar programação de jogos até hoje.",
          "Outro motivo é o duelo. Jogar contra outra pessoa ao lado, no mesmo aparelho, cria uma conversa que nenhum placar online substitui. A Rebatida do Puzzled mantém esse espírito com o modo para 2 jogadores no mesmo teclado ou celular, além de um computador com três níveis para quem joga sozinho.",
        ],
      },
      {
        heading: "Estratégia: onde a bola bate importa",
        paragraphs: [
          "Na Rebatida, o ponto da raquete que toca a bola decide o ângulo de volta. No centro, a bola volta quase reta e fácil de defender. Nas pontas, ela sai inclinada, bate na parede e chega ao outro lado por um caminho mais difícil de prever. Rebater com a ponta é arriscado, mas é assim que se ganha ponto.",
          "A bola também acelera a cada rebatida. Em trocas longas, quem volta para o meio do campo depois de cada jogada tem mais tempo para reagir do que quem fica parado no canto. Mover a raquete no momento da batida dá um pouco de efeito, o que ajuda a surpreender o computador no nível difícil.",
          "Por fim, observe o adversário. O computador nos níveis fácil e médio demora a reagir e erra mais quando a bola chega rápida e inclinada. Contra uma pessoa, vale variar: algumas bolas retas e calmas deixam o rival confortável antes da rebatida de ponta que decide a partida.",
        ],
      },
    ],
  },
  {
    slug: "historia-do-apague-as-luzes",
    title: "Apague as luzes: a história do jogo e como resolver qualquer fase",
    description:
      "Conheça a origem do jogo, entenda por que nem todo tabuleiro tem solução e aprenda o método de perseguir as luzes, linha por linha, até o tabuleiro ficar escuro.",
    category: "História dos jogos",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-31",
    readingMinutes: 7,
    keywords: ["apague as luzes", "como resolver apague as luzes", "jogo de lógica", "álgebra linear"],
    callToAction: {
      href: "/lights",
      label: "Jogar Apague as luzes",
    },
    sections: [
      {
        heading: "Uma regra que cabe em uma frase",
        paragraphs: [
          "Apague as luzes é jogado em uma grade de casas que podem estar acesas ou apagadas. Ao tocar em uma casa, ela troca de estado, e as vizinhas de cima, de baixo e dos lados trocam junto. O objetivo é deixar o tabuleiro inteiro escuro.",
          "A graça está no efeito colateral. Apagar uma luz quase sempre acende outra, então não adianta atacar as casas acesas uma por uma. É preciso pensar em grupos de toques que, somados, se anulam onde não devem mexer e apagam o que precisa ser apagado.",
        ],
      },
      {
        heading: "De brinquedo eletrônico a clássico de bolso",
        paragraphs: [
          "A ideia é mais antiga do que parece. No fim dos anos 1970, brinquedos eletrônicos de botões luminosos, como o Merlin da Parker Brothers, já traziam um modo em que cada botão invertia um grupo de luzes. Nos anos 1980 surgiram outras versões portáteis com grades de luzes que seguiam a mesma lógica.",
          "A forma mais conhecida veio com um brinquedo lançado em 1995: uma grade de 5x5 botões, fases prontas na memória e um contador de jogadas. O aparelho fez sucesso, ganhou continuações com mais cores e tabuleiros maiores e virou referência para as versões digitais que vieram depois, em celulares, navegadores e coletâneas de quebra-cabeças.",
        ],
      },
      {
        heading: "A matemática por trás das luzes",
        paragraphs: [
          "O jogo esconde duas propriedades simples. A primeira: a ordem dos toques não importa, porque cada toque só inverte casas, e inverter é a mesma coisa em qualquer momento. A segunda: tocar duas vezes na mesma casa é igual a não tocar. Por isso toda solução se resume a escolher um conjunto de casas para tocar uma única vez.",
          "Com isso, o tabuleiro vira um sistema de equações em que cada casa vale 0 ou 1 e a soma funciona como o ou-exclusivo: 1 mais 1 dá 0. Matemáticos usaram álgebra linear para estudar o jogo e mostraram que, no 5x5, só um quarto das combinações possíveis de luzes tem solução. Também existem padrões silenciosos, conjuntos de toques que não mudam nada no tabuleiro, e por isso uma mesma fase pode ter mais de uma resposta.",
          "No Puzzled, cada fase nasce de um tabuleiro apagado em que aplicamos toques aleatórios. Como ela foi construída de trás para frente, sempre existe um caminho de volta. O jogo resolve o sistema na hora para mostrar a meta, que é o menor número de toques possível, e para a dica, que aponta uma casa da solução mais curta.",
        ],
      },
      {
        heading: "Estratégia: persiga as luzes",
        paragraphs: [
          "O método mais conhecido para resolver qualquer fase sem decorar nada se chama perseguir as luzes. Olhe a primeira linha. Para cada luz acesa nela, toque na casa logo abaixo, na segunda linha. Isso apaga a luz de cima sem mexer no resto da primeira linha. Depois repita com a segunda linha, tocando na terceira, e assim por diante até a penúltima linha.",
          "No fim, todas as luzes acesas ficam concentradas na última linha. Em tabuleiros como o 3x3, o 6x6 e o 7x7, existe uma única forma de corrigir isso, e vale a pena descobri-la por tentativa: toque em algumas casas da primeira linha, persiga as luzes de novo e veja o que muda embaixo.",
          "No 5x5 clássico, a última linha só pode terminar em sete padrões. Lendo da esquerda para a direita, com X para acesa e _ para apagada, o que tocar na primeira linha antes de perseguir de novo é: XXX__ pede _X___; XX_XX pede __X__; X_XX_ pede ____X; X___X pede XX___; _XX_X pede X____; _X_X_ pede X__X_; e __XXX pede ___X_. Depois do segundo ciclo de perseguição, o tabuleiro fica escuro.",
        ],
      },
      {
        heading: "Dicas para gastar menos toques",
        paragraphs: [
          "Perseguir as luzes sempre funciona, mas raramente é o caminho mais curto. Para chegar perto da meta, procure formas que se resolvem com um toque só: uma cruz de cinco luzes acesas some com um toque no centro, e um canto com três luzes some com um toque no próprio canto.",
          "Também ajuda lembrar que tocar duas vezes na mesma casa desfaz o que foi feito. Se perceber que um toque piorou o tabuleiro, toque de novo na mesma casa em vez de tentar consertar em outro lugar. E, quando a contagem estiver longe da meta, use o botão Recomeçar para voltar ao início da fase e tentar outra ordem de raciocínio.",
        ],
      },
    ],
  },
];

/** Artigos publicados: ficam de fora os dos jogos escondidos (lib/hidden-games.ts). */
export const articles = allArticles.filter((article) => !isHiddenArticle(article.slug));

export function getArticle(slug: string) {
  return allArticles.find((article) => article.slug === slug);
}
