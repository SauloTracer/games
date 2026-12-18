import type { Language } from "@/lib/i18n";
import type { WordsearchThemeId } from "@/components/wordsearch/game/types";

/**
 * Listas de palavras por tema e idioma. Acentos, "ç" e "ñ" ficam na lista mostrada ao
 * jogador; na grade as letras aparecem sem acento (ver normalizeWord).
 * Palavras com mais letras que a grade (10 no fácil) são ignoradas naquele nível.
 */
export const WORDSEARCH_THEMES: WordsearchThemeId[] = [
  "animals",
  "fruits",
  "countries",
  "sports",
  "professions",
  "body",
  "home",
  "nature",
];

export const WORD_LISTS: Record<WordsearchThemeId, Record<Language, string[]>> = {
  animals: {
    pt: [
      "Gato", "Cachorro", "Cavalo", "Elefante", "Girafa", "Leão", "Tigre", "Macaco", "Coelho", "Tartaruga",
      "Baleia", "Golfinho", "Coruja", "Pinguim", "Jacaré", "Zebra", "Raposa", "Urso", "Formiga", "Abelha",
      "Tucano", "Onça", "Capivara", "Camelo", "Lobo", "Esquilo",
    ],
    en: [
      "Cat", "Dog", "Horse", "Elephant", "Giraffe", "Lion", "Tiger", "Monkey", "Rabbit", "Turtle",
      "Whale", "Dolphin", "Owl", "Penguin", "Alligator", "Zebra", "Fox", "Bear", "Ant", "Bee",
      "Toucan", "Jaguar", "Camel", "Wolf", "Squirrel", "Kangaroo",
    ],
    es: [
      "Gato", "Perro", "Caballo", "Elefante", "Jirafa", "León", "Tigre", "Mono", "Conejo", "Tortuga",
      "Ballena", "Delfín", "Búho", "Pingüino", "Cocodrilo", "Cebra", "Zorro", "Oso", "Hormiga", "Abeja",
      "Tucán", "Jaguar", "Camello", "Lobo", "Ardilla", "Canguro",
    ],
  },
  fruits: {
    pt: [
      "Maçã", "Banana", "Laranja", "Uva", "Morango", "Abacaxi", "Manga", "Melancia", "Melão", "Pera",
      "Limão", "Kiwi", "Goiaba", "Mamão", "Caju", "Cereja", "Ameixa", "Pêssego", "Coco", "Acerola",
      "Maracujá", "Jabuticaba", "Figo", "Tangerina",
    ],
    en: [
      "Apple", "Banana", "Orange", "Grape", "Strawberry", "Pineapple", "Mango", "Watermelon", "Melon", "Pear",
      "Lemon", "Kiwi", "Guava", "Papaya", "Cherry", "Plum", "Peach", "Coconut", "Fig", "Blueberry",
      "Apricot", "Lime", "Raspberry", "Tangerine",
    ],
    es: [
      "Manzana", "Plátano", "Naranja", "Uva", "Fresa", "Piña", "Mango", "Sandía", "Melón", "Pera",
      "Limón", "Kiwi", "Guayaba", "Papaya", "Cereza", "Ciruela", "Durazno", "Coco", "Higo", "Arándano",
      "Mandarina", "Frambuesa", "Granada", "Lima",
    ],
  },
  countries: {
    pt: [
      "Brasil", "Portugal", "Angola", "Argentina", "Chile", "Peru", "México", "Canadá", "Espanha", "França",
      "Itália", "Alemanha", "Japão", "China", "Índia", "Egito", "Grécia", "Rússia", "Uruguai", "Paraguai",
      "Colômbia", "Cuba", "Noruega", "Austrália",
    ],
    en: [
      "Brazil", "Portugal", "Angola", "Argentina", "Chile", "Peru", "Mexico", "Canada", "Spain", "France",
      "Italy", "Germany", "Japan", "China", "India", "Egypt", "Greece", "Russia", "Uruguay", "Paraguay",
      "Colombia", "Cuba", "Norway", "Australia",
    ],
    es: [
      "Brasil", "Portugal", "Angola", "Argentina", "Chile", "Perú", "México", "Canadá", "España", "Francia",
      "Italia", "Alemania", "Japón", "China", "India", "Egipto", "Grecia", "Rusia", "Uruguay", "Paraguay",
      "Colombia", "Cuba", "Noruega", "Australia",
    ],
  },
  sports: {
    pt: [
      "Futebol", "Vôlei", "Basquete", "Tênis", "Natação", "Atletismo", "Judô", "Boxe", "Surfe", "Ciclismo",
      "Xadrez", "Handebol", "Remo", "Golfe", "Esgrima", "Rúgbi", "Karatê", "Skate", "Polo", "Corrida",
      "Ginástica", "Beisebol",
    ],
    en: [
      "Soccer", "Volleyball", "Basketball", "Tennis", "Swimming", "Athletics", "Judo", "Boxing", "Surfing", "Cycling",
      "Chess", "Handball", "Rowing", "Golf", "Fencing", "Rugby", "Karate", "Skating", "Polo", "Running",
      "Gymnastics", "Baseball",
    ],
    es: [
      "Fútbol", "Voleibol", "Baloncesto", "Tenis", "Natación", "Atletismo", "Judo", "Boxeo", "Surf", "Ciclismo",
      "Ajedrez", "Balonmano", "Remo", "Golf", "Esgrima", "Rugby", "Kárate", "Patinaje", "Polo", "Carrera",
      "Gimnasia", "Béisbol",
    ],
  },
  professions: {
    pt: [
      "Médico", "Professor", "Bombeiro", "Policial", "Advogado", "Dentista", "Cozinheiro", "Pintor", "Piloto", "Músico",
      "Padeiro", "Carteiro", "Juiz", "Ator", "Escritor", "Engenheiro", "Arquiteto", "Garçom", "Pedreiro", "Fotógrafo",
      "Jardineiro", "Enfermeiro",
    ],
    en: [
      "Doctor", "Teacher", "Firefighter", "Police", "Lawyer", "Dentist", "Cook", "Painter", "Pilot", "Musician",
      "Baker", "Postman", "Judge", "Actor", "Writer", "Engineer", "Architect", "Waiter", "Builder", "Photographer",
      "Gardener", "Nurse",
    ],
    es: [
      "Médico", "Profesor", "Bombero", "Policía", "Abogado", "Dentista", "Cocinero", "Pintor", "Piloto", "Músico",
      "Panadero", "Cartero", "Juez", "Actor", "Escritor", "Ingeniero", "Arquitecto", "Camarero", "Albañil", "Fotógrafo",
      "Jardinero", "Enfermero",
    ],
  },
  body: {
    pt: [
      "Cabeça", "Olho", "Nariz", "Boca", "Orelha", "Braço", "Mão", "Dedo", "Perna", "Joelho",
      "Coração", "Pulmão", "Cérebro", "Ombro", "Pescoço", "Costas", "Barriga", "Unha", "Dente", "Língua",
      "Cotovelo", "Tornozelo",
    ],
    en: [
      "Head", "Eye", "Nose", "Mouth", "Ear", "Arm", "Hand", "Finger", "Leg", "Knee",
      "Heart", "Lung", "Brain", "Shoulder", "Neck", "Back", "Belly", "Nail", "Tooth", "Tongue",
      "Elbow", "Ankle",
    ],
    es: [
      "Cabeza", "Ojo", "Nariz", "Boca", "Oreja", "Brazo", "Mano", "Dedo", "Pierna", "Rodilla",
      "Corazón", "Pulmón", "Cerebro", "Hombro", "Cuello", "Espalda", "Barriga", "Uña", "Diente", "Lengua",
      "Codo", "Tobillo",
    ],
  },
  home: {
    pt: [
      "Mesa", "Cadeira", "Sofá", "Cama", "Armário", "Janela", "Porta", "Tapete", "Espelho", "Geladeira",
      "Fogão", "Panela", "Prato", "Garfo", "Colher", "Toalha", "Lâmpada", "Travesseiro", "Escada", "Cortina",
      "Gaveta", "Chuveiro",
    ],
    en: [
      "Table", "Chair", "Sofa", "Bed", "Closet", "Window", "Door", "Carpet", "Mirror", "Fridge",
      "Stove", "Pan", "Plate", "Fork", "Spoon", "Towel", "Lamp", "Pillow", "Stairs", "Curtain",
      "Drawer", "Shower",
    ],
    es: [
      "Mesa", "Silla", "Sofá", "Cama", "Armario", "Ventana", "Puerta", "Alfombra", "Espejo", "Nevera",
      "Estufa", "Olla", "Plato", "Tenedor", "Cuchara", "Toalla", "Lámpara", "Almohada", "Escalera", "Cortina",
      "Cajón", "Ducha",
    ],
  },
  nature: {
    pt: [
      "Árvore", "Flor", "Folha", "Rio", "Mar", "Montanha", "Floresta", "Chuva", "Nuvem", "Vento",
      "Sol", "Lua", "Estrela", "Areia", "Pedra", "Lago", "Cachoeira", "Vulcão", "Neve", "Arco-íris",
      "Ilha", "Deserto",
    ],
    en: [
      "Tree", "Flower", "Leaf", "River", "Sea", "Mountain", "Forest", "Rain", "Cloud", "Wind",
      "Sun", "Moon", "Star", "Sand", "Stone", "Lake", "Waterfall", "Volcano", "Snow", "Rainbow",
      "Island", "Desert",
    ],
    es: [
      "Árbol", "Flor", "Hoja", "Río", "Mar", "Montaña", "Bosque", "Lluvia", "Nube", "Viento",
      "Sol", "Luna", "Estrella", "Arena", "Piedra", "Lago", "Cascada", "Volcán", "Nieve", "Arcoíris",
      "Isla", "Desierto",
    ],
  },
};
