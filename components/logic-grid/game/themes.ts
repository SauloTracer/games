import type { Language } from "@/lib/i18n";

/**
 * Temas dos problemas, escritos para o Puzzled nos três idiomas.
 *
 * Cada categoria traz uma frase no formato "tem %", que serve para tudo: "Ana tem o gato",
 * "Ana não tem o gato", "quem tem o gato". Assim o texto nunca depende do gênero da pessoa.
 * Os itens são "rótulo|trecho da frase" (ou só um texto, quando os dois são iguais) e precisam
 * estar na mesma ordem nos três idiomas: a mesma semente gera o mesmo problema em todos.
 */
export type CategoryText = {
  name: string;
  phrase: string;
  /** Só no inglês, em que a negação muda o verbo. */
  not?: string;
  items: string[];
};

/** Última categoria do tema: os itens têm ordem e permitem comparar. */
export type OrderedText = CategoryText & {
  /** "a vem antes de {b}" e o inverso. */
  less: string;
  more: string;
  /** Diferença exata de 1 ou 2 posições. */
  lessBy: [string, string];
  moreBy: [string, string];
};

export type ThemeText = { title: string; intro: string; groups: [CategoryText, CategoryText]; ordered: OrderedText };

export type Theme = Record<Language, ThemeText>;

/** Nomes que funcionam nos três idiomas, todos com inicial diferente. */
export const PEOPLE = [
  "Ana", "Bruno", "Clara", "Diego", "Elisa", "Fábio", "Gabriela", "Hugo", "Irene", "Júlia", "Kevin", "Laura",
  "Marcos", "Nina", "Oscar", "Paula", "Rafael", "Sofia", "Tiago", "Vera",
];

const numbers = (values: number[], label: (value: number) => string) => values.map(label);
const ordinalEn = (value: number) => `${value}${value === 1 ? "st" : value === 2 ? "nd" : value === 3 ? "rd" : "th"}`;
const clockEn = (hour: number) => `${hour > 12 ? hour - 12 : hour} ${hour >= 12 ? "pm" : "am"}`;

const MORNING = [8, 9, 10, 11, 12, 13, 14];
const PRICES = [10, 12, 14, 16, 18, 20, 22];
const GIFT_PRICES = [30, 40, 50, 60, 70, 80, 90];
const FLOORS = [2, 3, 4, 5, 6, 7, 8];
const PLACES = [1, 2, 3, 4, 5];
const SCORES = [4, 5, 6, 7, 8, 9, 10];
const HEIGHTS = [20, 30, 40, 50, 60, 70, 80];
const WINS = [2, 3, 4, 5, 6, 7];
const SLEEP = [4, 5, 6, 7, 8, 9];

export const THEMES: Theme[] = [
  {
    pt: {
      title: "Feira de adoção",
      intro: "Em um sábado de feira, cada pessoa adotou um bicho, escolheu uma coleira e chegou em um horário.",
      groups: [
        { name: "Bicho", phrase: "adotou %", items: ["Gato|o gato", "Cachorro|o cachorro", "Coelho|o coelho", "Tartaruga|a tartaruga", "Porquinho|o porquinho-da-índia", "Hamster|o hamster", "Papagaio|o papagaio"] },
        { name: "Coleira", phrase: "escolheu a coleira %", items: ["Azul|azul", "Verde|verde", "Amarela|amarela", "Roxa|roxa", "Laranja|laranja", "Branca|branca", "Preta|preta"] },
      ],
      ordered: {
        name: "Chegada", phrase: "chegou às %", items: numbers(MORNING, (h) => `${h}h`),
        less: "chegou antes de {b}", more: "chegou depois de {b}",
        lessBy: ["chegou exatamente 1 hora antes de {b}", "chegou exatamente 2 horas antes de {b}"],
        moreBy: ["chegou exatamente 1 hora depois de {b}", "chegou exatamente 2 horas depois de {b}"],
      },
    },
    en: {
      title: "Adoption fair",
      intro: "At a Saturday fair, each person adopted a pet, picked a collar and arrived at a different time.",
      groups: [
        { name: "Pet", phrase: "adopted %", not: "didn't adopt %", items: ["Cat|the cat", "Dog|the dog", "Rabbit|the rabbit", "Turtle|the turtle", "Guinea pig|the guinea pig", "Hamster|the hamster", "Parrot|the parrot"] },
        { name: "Collar", phrase: "picked the % collar", not: "didn't pick the % collar", items: ["Blue|blue", "Green|green", "Yellow|yellow", "Purple|purple", "Orange|orange", "White|white", "Black|black"] },
      ],
      ordered: {
        name: "Arrival", phrase: "arrived at %", not: "didn't arrive at %", items: numbers(MORNING, clockEn),
        less: "arrived before {b}", more: "arrived after {b}",
        lessBy: ["arrived exactly 1 hour before {b}", "arrived exactly 2 hours before {b}"],
        moreBy: ["arrived exactly 1 hour after {b}", "arrived exactly 2 hours after {b}"],
      },
    },
    es: {
      title: "Feria de adopción",
      intro: "En una feria de sábado, cada persona adoptó una mascota, eligió un collar y llegó a una hora distinta.",
      groups: [
        { name: "Mascota", phrase: "adoptó %", items: ["Gato|el gato", "Perro|el perro", "Conejo|el conejo", "Tortuga|la tortuga", "Cobaya|la cobaya", "Hámster|el hámster", "Loro|el loro"] },
        { name: "Collar", phrase: "eligió el collar %", items: ["Azul|azul", "Verde|verde", "Amarillo|amarillo", "Morado|morado", "Naranja|naranja", "Blanco|blanco", "Negro|negro"] },
      ],
      ordered: {
        name: "Llegada", phrase: "llegó a las %", items: numbers(MORNING, (h) => `${h} h`),
        less: "llegó antes que {b}", more: "llegó después que {b}",
        lessBy: ["llegó exactamente 1 hora antes que {b}", "llegó exactamente 2 horas antes que {b}"],
        moreBy: ["llegó exactamente 1 hora después que {b}", "llegó exactamente 2 horas después que {b}"],
      },
    },
  },
  {
    pt: {
      title: "Férias pelo mundo",
      intro: "Cada pessoa viajou para uma cidade, em um mês diferente, e levou na mala o seu item favorito.",
      groups: [
        { name: "Destino", phrase: "viajou para %", items: ["Lisboa", "Roma", "Paris", "Tóquio", "Cairo|o Cairo", "Londres", "Santiago"] },
        { name: "Na mala", phrase: "levou %", items: ["Câmera|a câmera", "Livro|o livro", "Violão|o violão", "Binóculo|o binóculo", "Baralho|o baralho", "Diário|o diário", "Patins|os patins"] },
      ],
      ordered: {
        name: "Mês", phrase: "viajou em %", items: ["Março|março", "Abril|abril", "Maio|maio", "Junho|junho", "Julho|julho", "Agosto|agosto", "Setembro|setembro"],
        less: "viajou antes de {b}", more: "viajou depois de {b}",
        lessBy: ["viajou exatamente 1 mês antes de {b}", "viajou exatamente 2 meses antes de {b}"],
        moreBy: ["viajou exatamente 1 mês depois de {b}", "viajou exatamente 2 meses depois de {b}"],
      },
    },
    en: {
      title: "Holidays around the world",
      intro: "Each person travelled to a city, in a different month, and packed a favourite item.",
      groups: [
        { name: "City", phrase: "went to %", not: "didn't go to %", items: ["Lisbon", "Rome", "Paris", "Tokyo", "Cairo", "London", "Santiago"] },
        { name: "Packed", phrase: "packed %", not: "didn't pack %", items: ["Camera|the camera", "Book|the book", "Guitar|the guitar", "Binoculars|the binoculars", "Cards|the deck of cards", "Diary|the diary", "Skates|the skates"] },
      ],
      ordered: {
        name: "Month", phrase: "travelled in %", not: "didn't travel in %", items: ["March", "April", "May", "June", "July", "August", "September"],
        less: "travelled before {b}", more: "travelled after {b}",
        lessBy: ["travelled exactly 1 month before {b}", "travelled exactly 2 months before {b}"],
        moreBy: ["travelled exactly 1 month after {b}", "travelled exactly 2 months after {b}"],
      },
    },
    es: {
      title: "Vacaciones por el mundo",
      intro: "Cada persona viajó a una ciudad, en un mes distinto, y llevó en la maleta su objeto favorito.",
      groups: [
        { name: "Destino", phrase: "viajó a %", items: ["Lisboa", "Roma", "París", "Tokio", "El Cairo", "Londres", "Santiago"] },
        { name: "Maleta", phrase: "llevó %", items: ["Cámara|la cámara", "Libro|el libro", "Guitarra|la guitarra", "Prismáticos|los prismáticos", "Baraja|la baraja", "Diario|el diario", "Patines|los patines"] },
      ],
      ordered: {
        name: "Mes", phrase: "viajó en %", items: ["Marzo|marzo", "Abril|abril", "Mayo|mayo", "Junio|junio", "Julio|julio", "Agosto|agosto", "Septiembre|septiembre"],
        less: "viajó antes que {b}", more: "viajó después que {b}",
        lessBy: ["viajó exactamente 1 mes antes que {b}", "viajó exactamente 2 meses antes que {b}"],
        moreBy: ["viajó exactamente 1 mes después que {b}", "viajó exactamente 2 meses después que {b}"],
      },
    },
  },
  {
    pt: {
      title: "Manhã na cafeteria",
      intro: "Na mesma manhã, cada cliente pediu uma bebida, comeu alguma coisa e pagou um valor diferente.",
      groups: [
        { name: "Bebida", phrase: "bebeu %", items: ["Café|o café", "Chá|o chá", "Chocolate|o chocolate quente", "Suco|o suco", "Limonada|a limonada", "Leite|o leite", "Água|a água de coco"] },
        { name: "Comida", phrase: "comeu %", items: ["Bolo|o bolo", "Torrada|a torrada", "Coxinha|a coxinha", "Tapioca|a tapioca", "Biscoito|o biscoito", "Empada|a empada", "Sanduíche|o sanduíche"] },
      ],
      ordered: {
        name: "Conta", phrase: "pagou %", items: numbers(PRICES, (v) => `R$ ${v}`),
        less: "pagou menos do que {b}", more: "pagou mais do que {b}",
        lessBy: ["pagou exatamente R$ 2 a menos do que {b}", "pagou exatamente R$ 4 a menos do que {b}"],
        moreBy: ["pagou exatamente R$ 2 a mais do que {b}", "pagou exatamente R$ 4 a mais do que {b}"],
      },
    },
    en: {
      title: "Morning at the café",
      intro: "On the same morning, each customer had a drink, ate something and paid a different amount.",
      groups: [
        { name: "Drink", phrase: "drank %", not: "didn't drink %", items: ["Coffee|the coffee", "Tea|the tea", "Chocolate|the hot chocolate", "Juice|the juice", "Lemonade|the lemonade", "Milk|the milk", "Water|the coconut water"] },
        { name: "Food", phrase: "ate %", not: "didn't eat %", items: ["Cake|the cake", "Toast|the toast", "Croquette|the croquette", "Pancake|the pancake", "Cookie|the cookie", "Pie|the pie", "Sandwich|the sandwich"] },
      ],
      ordered: {
        name: "Bill", phrase: "paid %", not: "didn't pay %", items: numbers(PRICES, (v) => `$${v}`),
        less: "paid less than {b}", more: "paid more than {b}",
        lessBy: ["paid exactly $2 less than {b}", "paid exactly $4 less than {b}"],
        moreBy: ["paid exactly $2 more than {b}", "paid exactly $4 more than {b}"],
      },
    },
    es: {
      title: "Mañana en la cafetería",
      intro: "La misma mañana, cada cliente tomó una bebida, comió algo y pagó una cantidad distinta.",
      groups: [
        { name: "Bebida", phrase: "bebió %", items: ["Café|el café", "Té|el té", "Chocolate|el chocolate caliente", "Jugo|el jugo", "Limonada|la limonada", "Leche|la leche", "Agua|el agua de coco"] },
        { name: "Comida", phrase: "comió %", items: ["Pastel|el pastel", "Tostada|la tostada", "Croqueta|la croqueta", "Panqueque|el panqueque", "Galleta|la galleta", "Empanada|la empanada", "Sándwich|el sándwich"] },
      ],
      ordered: {
        name: "Cuenta", phrase: "pagó %", items: numbers(PRICES, (v) => `$${v}`),
        less: "pagó menos que {b}", more: "pagó más que {b}",
        lessBy: ["pagó exactamente $2 menos que {b}", "pagó exactamente $4 menos que {b}"],
        moreBy: ["pagó exactamente $2 más que {b}", "pagó exactamente $4 más que {b}"],
      },
    },
  },
  {
    pt: {
      title: "Vizinhos do prédio",
      intro: "No mesmo prédio, cada pessoa mora em um andar, toca um instrumento e pintou a porta de uma cor.",
      groups: [
        { name: "Instrumento", phrase: "toca %", items: ["Violão|violão", "Piano|piano", "Flauta|flauta", "Bateria|bateria", "Violino|violino", "Saxofone|saxofone", "Cavaquinho|cavaquinho"] },
        { name: "Porta", phrase: "tem a porta %", items: ["Azul|azul", "Verde|verde", "Vermelha|vermelha", "Amarela|amarela", "Cinza|cinza", "Branca|branca", "Rosa|rosa"] },
      ],
      ordered: {
        name: "Andar", phrase: "mora no % andar", items: numbers(FLOORS, (v) => `${v}º`),
        less: "mora abaixo de {b}", more: "mora acima de {b}",
        lessBy: ["mora exatamente 1 andar abaixo de {b}", "mora exatamente 2 andares abaixo de {b}"],
        moreBy: ["mora exatamente 1 andar acima de {b}", "mora exatamente 2 andares acima de {b}"],
      },
    },
    en: {
      title: "Neighbours",
      intro: "In the same building, each person lives on a different floor, plays an instrument and has a coloured door.",
      groups: [
        { name: "Instrument", phrase: "plays the %", not: "doesn't play the %", items: ["Guitar|guitar", "Piano|piano", "Flute|flute", "Drums|drums", "Violin|violin", "Saxophone|saxophone", "Ukulele|ukulele"] },
        { name: "Door", phrase: "has the % door", not: "doesn't have the % door", items: ["Blue|blue", "Green|green", "Red|red", "Yellow|yellow", "Grey|grey", "White|white", "Pink|pink"] },
      ],
      ordered: {
        name: "Floor", phrase: "lives on the % floor", not: "doesn't live on the % floor", items: numbers(FLOORS, ordinalEn),
        less: "lives below {b}", more: "lives above {b}",
        lessBy: ["lives exactly 1 floor below {b}", "lives exactly 2 floors below {b}"],
        moreBy: ["lives exactly 1 floor above {b}", "lives exactly 2 floors above {b}"],
      },
    },
    es: {
      title: "Vecinos del edificio",
      intro: "En el mismo edificio, cada persona vive en un piso, toca un instrumento y pintó su puerta de un color.",
      groups: [
        { name: "Instrumento", phrase: "toca %", items: ["Guitarra|la guitarra", "Piano|el piano", "Flauta|la flauta", "Batería|la batería", "Violín|el violín", "Saxofón|el saxofón", "Ukelele|el ukelele"] },
        { name: "Puerta", phrase: "tiene la puerta %", items: ["Azul|azul", "Verde|verde", "Roja|roja", "Amarilla|amarilla", "Gris|gris", "Blanca|blanca", "Rosa|rosa"] },
      ],
      ordered: {
        name: "Piso", phrase: "vive en el piso %", items: numbers(FLOORS, (v) => `${v}`),
        less: "vive más abajo que {b}", more: "vive más arriba que {b}",
        lessBy: ["vive exactamente 1 piso más abajo que {b}", "vive exactamente 2 pisos más abajo que {b}"],
        moreBy: ["vive exactamente 1 piso más arriba que {b}", "vive exactamente 2 pisos más arriba que {b}"],
      },
    },
  },
  {
    pt: {
      title: "Corrida de domingo",
      intro: "Cada pessoa veio de uma cidade para a corrida, usou uma camiseta e terminou em uma posição.",
      groups: [
        { name: "Cidade", phrase: "veio de %", items: ["Recife", "Curitiba", "Salvador", "Belém", "Manaus", "Natal", "Goiânia"] },
        { name: "Camiseta", phrase: "correu com a camiseta %", items: ["Azul|azul", "Verde|verde", "Vermelha|vermelha", "Amarela|amarela", "Preta|preta", "Branca|branca", "Laranja|laranja"] },
      ],
      ordered: {
        name: "Posição", phrase: "terminou em % lugar", items: numbers(PLACES, (v) => `${v}º`),
        less: "terminou à frente de {b}", more: "terminou atrás de {b}",
        lessBy: ["terminou exatamente 1 posição à frente de {b}", "terminou exatamente 2 posições à frente de {b}"],
        moreBy: ["terminou exatamente 1 posição atrás de {b}", "terminou exatamente 2 posições atrás de {b}"],
      },
    },
    en: {
      title: "Sunday race",
      intro: "Each person came from a different city for the race, wore a T-shirt and finished in a different place.",
      groups: [
        { name: "City", phrase: "came from %", not: "didn't come from %", items: ["Recife", "Curitiba", "Salvador", "Belém", "Manaus", "Natal", "Goiânia"] },
        { name: "T-shirt", phrase: "wore the % T-shirt", not: "didn't wear the % T-shirt", items: ["Blue|blue", "Green|green", "Red|red", "Yellow|yellow", "Black|black", "White|white", "Orange|orange"] },
      ],
      ordered: {
        name: "Place", phrase: "finished in % place", not: "didn't finish in % place", items: numbers(PLACES, ordinalEn),
        less: "finished ahead of {b}", more: "finished behind {b}",
        lessBy: ["finished exactly 1 place ahead of {b}", "finished exactly 2 places ahead of {b}"],
        moreBy: ["finished exactly 1 place behind {b}", "finished exactly 2 places behind {b}"],
      },
    },
    es: {
      title: "Carrera de domingo",
      intro: "Cada persona vino de una ciudad para la carrera, usó una camiseta y terminó en una posición.",
      groups: [
        { name: "Ciudad", phrase: "vino de %", items: ["Recife", "Curitiba", "Salvador", "Belém", "Manaos", "Natal", "Goiânia"] },
        { name: "Camiseta", phrase: "corrió con la camiseta %", items: ["Azul|azul", "Verde|verde", "Roja|roja", "Amarilla|amarilla", "Negra|negra", "Blanca|blanca", "Naranja|naranja"] },
      ],
      ordered: {
        name: "Posición", phrase: "terminó en la posición %", items: numbers(PLACES, (v) => `${v}`),
        less: "terminó por delante de {b}", more: "terminó por detrás de {b}",
        lessBy: ["terminó exactamente 1 posición por delante de {b}", "terminó exactamente 2 posiciones por delante de {b}"],
        moreBy: ["terminó exactamente 1 posición por detrás de {b}", "terminó exactamente 2 posiciones por detrás de {b}"],
      },
    },
  },
  {
    pt: {
      title: "Empréstimos da biblioteca",
      intro: "Cada pessoa pegou um livro de um gênero, lê em um lugar preferido e vai devolver em um dia da semana.",
      groups: [
        { name: "Gênero", phrase: "pegou o livro de %", items: ["Terror|terror", "Romance|romance", "Poesia|poesia", "Aventura|aventura", "História|história", "Humor|humor", "Fantasia|fantasia"] },
        { name: "Lugar", phrase: "lê %", items: ["Sofá|no sofá", "Rede|na rede", "Praça|na praça", "Ônibus|no ônibus", "Varanda|na varanda", "Cama|na cama", "Praia|na praia"] },
      ],
      ordered: {
        name: "Devolução", phrase: "devolve na %", items: ["Segunda|segunda", "Terça|terça", "Quarta|quarta", "Quinta|quinta", "Sexta|sexta"],
        less: "devolve o livro antes de {b}", more: "devolve o livro depois de {b}",
        lessBy: ["devolve o livro exatamente 1 dia antes de {b}", "devolve o livro exatamente 2 dias antes de {b}"],
        moreBy: ["devolve o livro exatamente 1 dia depois de {b}", "devolve o livro exatamente 2 dias depois de {b}"],
      },
    },
    en: {
      title: "Library loans",
      intro: "Each person borrowed a book of a different genre, has a favourite reading spot and returns it on a different weekday.",
      groups: [
        { name: "Genre", phrase: "borrowed the % book", not: "didn't borrow the % book", items: ["Horror|horror", "Romance|romance", "Poetry|poetry", "Adventure|adventure", "History|history", "Humour|humour", "Fantasy|fantasy"] },
        { name: "Spot", phrase: "reads %", not: "doesn't read %", items: ["Sofa|on the sofa", "Hammock|in the hammock", "Park|in the park", "Bus|on the bus", "Balcony|on the balcony", "Bed|in bed", "Beach|on the beach"] },
      ],
      ordered: {
        name: "Return", phrase: "returns the book on %", not: "doesn't return the book on %", items: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        less: "returns the book before {b}", more: "returns the book after {b}",
        lessBy: ["returns the book exactly 1 day before {b}", "returns the book exactly 2 days before {b}"],
        moreBy: ["returns the book exactly 1 day after {b}", "returns the book exactly 2 days after {b}"],
      },
    },
    es: {
      title: "Préstamos de la biblioteca",
      intro: "Cada persona tomó un libro de un género, lee en un lugar preferido y lo devolverá un día de la semana.",
      groups: [
        { name: "Género", phrase: "tomó el libro de %", items: ["Terror|terror", "Romance|romance", "Poesía|poesía", "Aventura|aventuras", "Historia|historia", "Humor|humor", "Fantasía|fantasía"] },
        { name: "Lugar", phrase: "lee %", items: ["Sofá|en el sofá", "Hamaca|en la hamaca", "Plaza|en la plaza", "Autobús|en el autobús", "Balcón|en el balcón", "Cama|en la cama", "Playa|en la playa"] },
      ],
      ordered: {
        name: "Devolución", phrase: "devuelve el libro el %", items: ["Lunes|lunes", "Martes|martes", "Miércoles|miércoles", "Jueves|jueves", "Viernes|viernes"],
        less: "devuelve el libro antes que {b}", more: "devuelve el libro después que {b}",
        lessBy: ["devuelve el libro exactamente 1 día antes que {b}", "devuelve el libro exactamente 2 días antes que {b}"],
        moreBy: ["devuelve el libro exactamente 1 día después que {b}", "devuelve el libro exactamente 2 días después que {b}"],
      },
    },
  },
  {
    pt: {
      title: "Concurso de cozinha",
      intro: "Cada participante preparou um prato, usou um tempero secreto e recebeu uma nota do júri.",
      groups: [
        { name: "Prato", phrase: "preparou %", items: ["Lasanha|a lasanha", "Moqueca|a moqueca", "Risoto|o risoto", "Torta|a torta", "Sopa|a sopa", "Nhoque|o nhoque", "Feijoada|a feijoada"] },
        { name: "Tempero", phrase: "usou %", items: ["Manjericão|o manjericão", "Gengibre|o gengibre", "Páprica|a páprica", "Alecrim|o alecrim", "Cominho|o cominho", "Hortelã|a hortelã", "Coentro|o coentro"] },
      ],
      ordered: {
        name: "Nota", phrase: "tirou nota %", items: numbers(SCORES, (v) => `${v}`),
        less: "tirou nota menor do que {b}", more: "tirou nota maior do que {b}",
        lessBy: ["tirou exatamente 1 ponto a menos do que {b}", "tirou exatamente 2 pontos a menos do que {b}"],
        moreBy: ["tirou exatamente 1 ponto a mais do que {b}", "tirou exatamente 2 pontos a mais do que {b}"],
      },
    },
    en: {
      title: "Cooking contest",
      intro: "Each contestant made a dish, used a secret seasoning and got a different score from the judges.",
      groups: [
        { name: "Dish", phrase: "made %", not: "didn't make %", items: ["Lasagna|the lasagna", "Fish stew|the fish stew", "Risotto|the risotto", "Pie|the pie", "Soup|the soup", "Gnocchi|the gnocchi", "Bean stew|the bean stew"] },
        { name: "Seasoning", phrase: "used %", not: "didn't use %", items: ["Basil|the basil", "Ginger|the ginger", "Paprika|the paprika", "Rosemary|the rosemary", "Cumin|the cumin", "Mint|the mint", "Coriander|the coriander"] },
      ],
      ordered: {
        name: "Score", phrase: "scored %", not: "didn't score %", items: numbers(SCORES, (v) => `${v}`),
        less: "scored lower than {b}", more: "scored higher than {b}",
        lessBy: ["scored exactly 1 point less than {b}", "scored exactly 2 points less than {b}"],
        moreBy: ["scored exactly 1 point more than {b}", "scored exactly 2 points more than {b}"],
      },
    },
    es: {
      title: "Concurso de cocina",
      intro: "Cada participante preparó un plato, usó un condimento secreto y recibió una nota del jurado.",
      groups: [
        { name: "Plato", phrase: "preparó %", items: ["Lasaña|la lasaña", "Cazuela|la cazuela de pescado", "Risotto|el risotto", "Tarta|la tarta", "Sopa|la sopa", "Ñoquis|los ñoquis", "Frijoles|los frijoles"] },
        { name: "Condimento", phrase: "usó %", items: ["Albahaca|la albahaca", "Jengibre|el jengibre", "Pimentón|el pimentón", "Romero|el romero", "Comino|el comino", "Menta|la menta", "Cilantro|el cilantro"] },
      ],
      ordered: {
        name: "Nota", phrase: "sacó un %", items: numbers(SCORES, (v) => `${v}`),
        less: "sacó una nota más baja que {b}", more: "sacó una nota más alta que {b}",
        lessBy: ["sacó exactamente 1 punto menos que {b}", "sacó exactamente 2 puntos menos que {b}"],
        moreBy: ["sacó exactamente 1 punto más que {b}", "sacó exactamente 2 puntos más que {b}"],
      },
    },
  },
  {
    pt: {
      title: "Jardim comunitário",
      intro: "Cada pessoa plantou uma espécie, usou um vaso de uma cor e mediu a altura da sua planta.",
      groups: [
        { name: "Planta", phrase: "plantou %", items: ["Rosa|a rosa", "Girassol|o girassol", "Lavanda|a lavanda", "Tulipa|a tulipa", "Orquídea|a orquídea", "Cacto|o cacto", "Margarida|a margarida"] },
        { name: "Vaso", phrase: "usou o vaso %", items: ["Azul|azul", "Verde|verde", "Vermelho|vermelho", "Amarelo|amarelo", "Branco|branco", "Preto|preto", "Roxo|roxo"] },
      ],
      ordered: {
        name: "Altura", phrase: "tem a planta de %", items: numbers(HEIGHTS, (v) => `${v} cm`),
        less: "tem uma planta mais baixa que a de {b}", more: "tem uma planta mais alta que a de {b}",
        lessBy: ["tem uma planta exatamente 10 cm mais baixa que a de {b}", "tem uma planta exatamente 20 cm mais baixa que a de {b}"],
        moreBy: ["tem uma planta exatamente 10 cm mais alta que a de {b}", "tem uma planta exatamente 20 cm mais alta que a de {b}"],
      },
    },
    en: {
      title: "Community garden",
      intro: "Each person grew a different plant, used a coloured pot and measured how tall the plant was.",
      groups: [
        { name: "Plant", phrase: "planted %", not: "didn't plant %", items: ["Rose|the rose", "Sunflower|the sunflower", "Lavender|the lavender", "Tulip|the tulip", "Orchid|the orchid", "Cactus|the cactus", "Daisy|the daisy"] },
        { name: "Pot", phrase: "used the % pot", not: "didn't use the % pot", items: ["Blue|blue", "Green|green", "Red|red", "Yellow|yellow", "White|white", "Black|black", "Purple|purple"] },
      ],
      ordered: {
        name: "Height", phrase: "has the % plant", not: "doesn't have the % plant", items: numbers(HEIGHTS, (v) => `${v} cm`),
        less: "has a plant shorter than that of {b}", more: "has a plant taller than that of {b}",
        lessBy: ["has a plant exactly 10 cm shorter than that of {b}", "has a plant exactly 20 cm shorter than that of {b}"],
        moreBy: ["has a plant exactly 10 cm taller than that of {b}", "has a plant exactly 20 cm taller than that of {b}"],
      },
    },
    es: {
      title: "Jardín comunitario",
      intro: "Cada persona plantó una especie, usó una maceta de un color y midió la altura de su planta.",
      groups: [
        { name: "Planta", phrase: "plantó %", items: ["Rosa|la rosa", "Girasol|el girasol", "Lavanda|la lavanda", "Tulipán|el tulipán", "Orquídea|la orquídea", "Cactus|el cactus", "Margarita|la margarita"] },
        { name: "Maceta", phrase: "usó la maceta %", items: ["Azul|azul", "Verde|verde", "Roja|roja", "Amarilla|amarilla", "Blanca|blanca", "Negra|negra", "Morada|morada"] },
      ],
      ordered: {
        name: "Altura", phrase: "tiene la planta de %", items: numbers(HEIGHTS, (v) => `${v} cm`),
        less: "tiene una planta más baja que la de {b}", more: "tiene una planta más alta que la de {b}",
        lessBy: ["tiene una planta exactamente 10 cm más baja que la de {b}", "tiene una planta exactamente 20 cm más baja que la de {b}"],
        moreBy: ["tiene una planta exactamente 10 cm más alta que la de {b}", "tiene una planta exactamente 20 cm más alta que la de {b}"],
      },
    },
  },
  {
    pt: {
      title: "Noite de jogos",
      intro: "Cada pessoa levou um jogo e um lanche para o encontro e venceu um número diferente de partidas.",
      groups: [
        { name: "Jogo", phrase: "levou %", items: ["Xadrez|o xadrez", "Damas|as damas", "Dominó|o dominó", "Ludo|o ludo", "Baralho|o baralho", "Dados|os dados", "Gamão|o gamão"] },
        { name: "Lanche", phrase: "dividiu %", items: ["Pizza|a pizza", "Pipoca|a pipoca", "Frutas|as frutas", "Amendoim|o amendoim", "Pastel|o pastel", "Sorvete|o sorvete", "Queijo|o queijo"] },
      ],
      ordered: {
        name: "Vitórias", phrase: "venceu % partidas", items: numbers(WINS, (v) => `${v}`),
        less: "venceu menos partidas do que {b}", more: "venceu mais partidas do que {b}",
        lessBy: ["venceu exatamente 1 partida a menos do que {b}", "venceu exatamente 2 partidas a menos do que {b}"],
        moreBy: ["venceu exatamente 1 partida a mais do que {b}", "venceu exatamente 2 partidas a mais do que {b}"],
      },
    },
    en: {
      title: "Game night",
      intro: "Each person brought a game and a snack to the meet-up and won a different number of matches.",
      groups: [
        { name: "Game", phrase: "brought %", not: "didn't bring %", items: ["Chess|the chess set", "Checkers|the checkers", "Dominoes|the dominoes", "Ludo|the ludo board", "Cards|the deck of cards", "Dice|the dice", "Backgammon|the backgammon set"] },
        { name: "Snack", phrase: "shared %", not: "didn't share %", items: ["Pizza|the pizza", "Popcorn|the popcorn", "Fruit|the fruit", "Peanuts|the peanuts", "Pasties|the pasties", "Ice cream|the ice cream", "Cheese|the cheese"] },
      ],
      ordered: {
        name: "Wins", phrase: "won % matches", not: "didn't win % matches", items: numbers(WINS, (v) => `${v}`),
        less: "won fewer matches than {b}", more: "won more matches than {b}",
        lessBy: ["won exactly 1 match fewer than {b}", "won exactly 2 matches fewer than {b}"],
        moreBy: ["won exactly 1 match more than {b}", "won exactly 2 matches more than {b}"],
      },
    },
    es: {
      title: "Noche de juegos",
      intro: "Cada persona llevó un juego y algo para picar al encuentro y ganó un número distinto de partidas.",
      groups: [
        { name: "Juego", phrase: "llevó %", items: ["Ajedrez|el ajedrez", "Damas|las damas", "Dominó|el dominó", "Ludo|el ludo", "Baraja|la baraja", "Dados|los dados", "Backgammon|el backgammon"] },
        { name: "Comida", phrase: "compartió %", items: ["Pizza|la pizza", "Palomitas|las palomitas", "Fruta|la fruta", "Cacahuetes|los cacahuetes", "Empanadas|las empanadas", "Helado|el helado", "Queso|el queso"] },
      ],
      ordered: {
        name: "Victorias", phrase: "ganó % partidas", items: numbers(WINS, (v) => `${v}`),
        less: "ganó menos partidas que {b}", more: "ganó más partidas que {b}",
        lessBy: ["ganó exactamente 1 partida menos que {b}", "ganó exactamente 2 partidas menos que {b}"],
        moreBy: ["ganó exactamente 1 partida más que {b}", "ganó exactamente 2 partidas más que {b}"],
      },
    },
  },
  {
    pt: {
      title: "Acampamento na serra",
      intro: "No acampamento, cada pessoa avistou um animal, esqueceu um objeto em casa e dormiu por um tempo diferente.",
      groups: [
        { name: "Animal", phrase: "viu %", items: ["Coruja|a coruja", "Tatu|o tatu", "Tucano|o tucano", "Raposa|a raposa", "Capivara|a capivara", "Esquilo|o esquilo", "Veado|o veado"] },
        { name: "Esqueceu", phrase: "esqueceu %", items: ["Lanterna|a lanterna", "Bússola|a bússola", "Cantil|o cantil", "Boné|o boné", "Cobertor|o cobertor", "Mapa|o mapa", "Repelente|o repelente"] },
      ],
      ordered: {
        name: "Sono", phrase: "dormiu %", items: numbers(SLEEP, (v) => `${v} h|${v} horas`),
        less: "dormiu menos do que {b}", more: "dormiu mais do que {b}",
        lessBy: ["dormiu exatamente 1 hora a menos do que {b}", "dormiu exatamente 2 horas a menos do que {b}"],
        moreBy: ["dormiu exatamente 1 hora a mais do que {b}", "dormiu exatamente 2 horas a mais do que {b}"],
      },
    },
    en: {
      title: "Camping in the hills",
      intro: "At the campsite, each person spotted an animal, left something at home and slept for a different time.",
      groups: [
        { name: "Animal", phrase: "saw %", not: "didn't see %", items: ["Owl|the owl", "Armadillo|the armadillo", "Toucan|the toucan", "Fox|the fox", "Capybara|the capybara", "Squirrel|the squirrel", "Deer|the deer"] },
        { name: "Forgot", phrase: "forgot %", not: "didn't forget %", items: ["Torch|the torch", "Compass|the compass", "Flask|the flask", "Cap|the cap", "Blanket|the blanket", "Map|the map", "Bug spray|the bug spray"] },
      ],
      ordered: {
        name: "Sleep", phrase: "slept %", not: "didn't sleep %", items: numbers(SLEEP, (v) => `${v} h|${v} hours`),
        less: "slept less than {b}", more: "slept more than {b}",
        lessBy: ["slept exactly 1 hour less than {b}", "slept exactly 2 hours less than {b}"],
        moreBy: ["slept exactly 1 hour more than {b}", "slept exactly 2 hours more than {b}"],
      },
    },
    es: {
      title: "Campamento en la sierra",
      intro: "En el campamento, cada persona vio un animal, olvidó un objeto en casa y durmió un tiempo distinto.",
      groups: [
        { name: "Animal", phrase: "vio %", items: ["Búho|el búho", "Armadillo|el armadillo", "Tucán|el tucán", "Zorro|el zorro", "Capibara|la capibara", "Ardilla|la ardilla", "Ciervo|el ciervo"] },
        { name: "Olvidó", phrase: "olvidó %", items: ["Linterna|la linterna", "Brújula|la brújula", "Termo|el termo", "Gorra|la gorra", "Manta|la manta", "Mapa|el mapa", "Repelente|el repelente"] },
      ],
      ordered: {
        name: "Sueño", phrase: "durmió %", items: numbers(SLEEP, (v) => `${v} h|${v} horas`),
        less: "durmió menos que {b}", more: "durmió más que {b}",
        lessBy: ["durmió exactamente 1 hora menos que {b}", "durmió exactamente 2 horas menos que {b}"],
        moreBy: ["durmió exactamente 1 hora más que {b}", "durmió exactamente 2 horas más que {b}"],
      },
    },
  },
  {
    pt: {
      title: "Compras de presente",
      intro: "Cada pessoa comprou um presente para alguém da família, e cada presente teve um preço.",
      groups: [
        { name: "Presente", phrase: "comprou %", items: ["Relógio|o relógio", "Perfume|o perfume", "Livro|o livro", "Cachecol|o cachecol", "Caneca|a caneca", "Vinil|o disco de vinil", "Mochila|a mochila"] },
        { name: "Para quem", phrase: "escolheu um presente para %", items: ["Avó|a avó", "Pai|o pai", "Irmã|a irmã", "Tio|o tio", "Prima|a prima", "Mãe|a mãe", "Sobrinho|o sobrinho"] },
      ],
      ordered: {
        name: "Preço", phrase: "gastou %", items: numbers(GIFT_PRICES, (v) => `R$ ${v}`),
        less: "gastou menos do que {b}", more: "gastou mais do que {b}",
        lessBy: ["gastou exatamente R$ 10 a menos do que {b}", "gastou exatamente R$ 20 a menos do que {b}"],
        moreBy: ["gastou exatamente R$ 10 a mais do que {b}", "gastou exatamente R$ 20 a mais do que {b}"],
      },
    },
    en: {
      title: "Gift shopping",
      intro: "Each person bought a gift for a different relative, and each gift had a different price.",
      groups: [
        { name: "Gift", phrase: "bought %", not: "didn't buy %", items: ["Watch|the watch", "Perfume|the perfume", "Book|the book", "Scarf|the scarf", "Mug|the mug", "Vinyl|the vinyl record", "Backpack|the backpack"] },
        { name: "For", phrase: "chose a gift for a %", not: "didn't choose a gift for a %", items: ["Grandma|grandmother", "Father|father", "Sister|sister", "Uncle|uncle", "Cousin|cousin", "Mother|mother", "Nephew|nephew"] },
      ],
      ordered: {
        name: "Price", phrase: "spent %", not: "didn't spend %", items: numbers(GIFT_PRICES, (v) => `$${v}`),
        less: "spent less than {b}", more: "spent more than {b}",
        lessBy: ["spent exactly $10 less than {b}", "spent exactly $20 less than {b}"],
        moreBy: ["spent exactly $10 more than {b}", "spent exactly $20 more than {b}"],
      },
    },
    es: {
      title: "Compras de regalos",
      intro: "Cada persona compró un regalo para alguien de la familia, y cada regalo tuvo un precio.",
      groups: [
        { name: "Regalo", phrase: "compró %", items: ["Reloj|el reloj", "Perfume|el perfume", "Libro|el libro", "Bufanda|la bufanda", "Taza|la taza", "Vinilo|el disco de vinilo", "Mochila|la mochila"] },
        { name: "Para quién", phrase: "eligió un regalo para %", items: ["Abuela|la abuela", "Padre|el padre", "Hermana|la hermana", "Tío|el tío", "Prima|la prima", "Madre|la madre", "Sobrino|el sobrino"] },
      ],
      ordered: {
        name: "Precio", phrase: "gastó %", items: numbers(GIFT_PRICES, (v) => `$${v}`),
        less: "gastó menos que {b}", more: "gastó más que {b}",
        lessBy: ["gastó exactamente $10 menos que {b}", "gastó exactamente $20 menos que {b}"],
        moreBy: ["gastó exactamente $10 más que {b}", "gastó exactamente $20 más que {b}"],
      },
    },
  },
];
