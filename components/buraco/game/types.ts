/**
 * Carta como número, para o estado ser leve de copiar e salvar:
 * 0 a 103 são dois baralhos (baralho * 52 + naipe * 13 + valor - 1) e 104 a 107 são os curingões.
 */
export type Card = number;
/** 0 espadas, 1 copas, 2 paus, 3 ouros. */
export type Suit = 0 | 1 | 2 | 3;
/** Lugar na mesa, em ordem de jogada. 0 é sempre a pessoa; no 2x2 o parceiro é o 2. */
export type Seat = number;
/** 0 é a dupla da pessoa, 1 a dos adversários. */
export type Team = 0 | 1;

export type BuracoMode = "solo" | "pairs";
export type BuracoDifficulty = "easy" | "hard";
export type BuracoSpeed = "normal" | "fast";
export type BuracoSort = "suit" | "rank";
export type BuracoScreen = "menu" | "settings" | "playing";
export type BuracoVariant = "open" | "closed" | "stbl";

/** Como se pega o lixo: livre, justificando a carta de cima com mão ou mesa, ou só com cartas da mão. */
export type PileRule = "free" | "table" | "hand";
/** Trincas permitidas: nenhuma, só de ás ou de qualquer valor. */
export type SetsRule = "none" | "aces" | "all";
/** Canastra exigida para bater e encerrar a rodada. */
export type GoOutRule = "clean" | "any" | "none";
/** Pontos para vencer; 0 é partida de uma rodada só. */
export type Target = 0 | 1500 | 3000;

export type BuracoRules = {
  pile: PileRule;
  /** Todas as cartas do lixo à vista, ou só a de cima. */
  pileVisible: boolean;
  sets: SetsRule;
  goOut: GoOutRule;
  /** A mesma dupla pode pegar os dois mortos. */
  bothMortos: boolean;
  /** Terminar a rodada sem ter jogado com um morto custa 100 pontos. */
  mortoPenalty: boolean;
  /** Cada morto pego e jogado soma 100 pontos. */
  mortoBonus: boolean;
  /** Quando o monte acaba, um morto que ninguém pegou vira o novo monte. */
  mortoToStock: boolean;
  /** Quem abre a rodada pode recusar a primeira carta e comprar outra. */
  firstRefusal: boolean;
  /** Quatro curingões além dos 2. */
  jokers: boolean;
  /** Canastra real (500) e de ás a ás (1000). */
  royal: boolean;
  /** Dupla com metade dos pontos da partida precisa de 75 pontos na primeira descida. */
  vulnerable: boolean;
  target: Target;
};

export type Meld = {
  kind: "run" | "set";
  /** Em ordem de mesa: a sequência já vem com o curinga no lugar. */
  cards: Card[];
  /** Índice da carta que está valendo como curinga, ou -1 se o jogo é limpo. */
  wild: number;
};

export type BuracoEvent =
  | { type: "deal"; seat: Seat }
  | { type: "draw"; seat: Seat }
  | { type: "refuse"; seat: Seat; card: Card }
  | { type: "pile"; seat: Seat; count: number }
  | { type: "meld"; seat: Seat }
  | { type: "add"; seat: Seat }
  | { type: "canasta"; seat: Seat }
  | { type: "discard"; seat: Seat; card: Card }
  | { type: "morto"; seat: Seat }
  | { type: "out"; seat: Seat }
  | { type: "stockOut"; seat: Seat };

/** Estado do começo de cada descida da vez, para poder desfazer antes do descarte. */
export type TurnSnapshot = { hand: Card[]; melds: Meld[]; pile: Card[]; phase: "draw" | "play" };

export type BuracoState = {
  mode: BuracoMode;
  rules: BuracoRules;
  hands: Card[][];
  stock: Card[];
  /** O último item é a carta de cima. */
  pile: Card[];
  mortos: Card[][];
  melds: [Meld[], Meld[]];
  /** Quantos mortos cada dupla já pegou. */
  mortosTaken: [number, number];
  /** Quem pegou um morto na batida indireta e ainda não jogou com ele. */
  idleMortos: Seat[];
  scores: [number, number];
  round: number;
  starter: Seat;
  turn: Seat;
  phase: "draw" | "play" | "over";
  /** A dupla da vez ainda precisa somar o mínimo da primeira descida. */
  opening: boolean;
  /** Lixo devolvido nesta vez: agora só dá para comprar do monte. */
  pileBlocked: boolean;
  /** Carta única do lixo que acabou de ser pega e não pode voltar direto para ele. */
  returnBlocked: Card | null;
  /** Primeira carta da rodada, que quem abriu ainda pode recusar. */
  refusable: Card | null;
  undo: TurnSnapshot[];
  /** Cartas compradas ou baixadas na vez mais recente, para destacar na tela. */
  fresh: Card[];
  event: BuracoEvent;
  /** Quem bateu, se a rodada acabou com batida. */
  outSeat: Seat | null;
};

/** Destino de cartas: um jogo novo ou um que já está na mesa. */
export type MeldUse = { cards: Card[]; meld?: number };

export type BuracoAction =
  | { type: "draw" }
  | { type: "refuse" }
  | { type: "pile"; use?: MeldUse }
  | ({ type: "meld" } & MeldUse)
  | { type: "discard"; card: Card }
  | { type: "undo" };

export type BuracoError =
  | "phase"
  | "invalidMeld"
  | "needCanasta"
  | "needMinimum"
  | "justify"
  | "pileEmpty"
  | "pileBlocked"
  | "returnBlocked";

export type RoundScore = {
  cards: number;
  canastas: number;
  hand: number;
  morto: number;
  out: number;
  total: number;
};

export type BuracoSettings = {
  mode: BuracoMode;
  rules: BuracoRules;
  difficulty: BuracoDifficulty;
  speed: BuracoSpeed;
  sort: BuracoSort;
  soundEnabled: boolean;
};

export type BuracoRecord = { wins: number; losses: number; streak: number; bestStreak: number; bestScore: number };
