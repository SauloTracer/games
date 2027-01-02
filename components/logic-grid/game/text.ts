import { PEOPLE, THEMES, type CategoryText } from "@/components/logic-grid/game/themes";
import type { Clue, Entity, LogicGridPuzzle } from "@/components/logic-grid/game/types";
import type { Language } from "@/lib/i18n";

/** Transforma o problema em texto: rótulos da tabela e frases das dicas. */
export function createPuzzleText(puzzle: LogicGridPuzzle, language: Language, peopleLabel: string) {
  const { size } = puzzle;
  const theme = THEMES[puzzle.theme][language];

  const categoryText = (category: number): CategoryText | null => {
    const source = puzzle.themeCategories[category];
    return source === -1 ? null : source === 2 ? theme.ordered : theme.groups[source];
  };

  const rawItem = (entity: Entity) => {
    const category = Math.floor(entity / size);
    const item = puzzle.items[category][entity % size];
    return (categoryText(category)?.items ?? PEOPLE)[item];
  };
  const label = (entity: Entity) => rawItem(entity).split("|")[0];
  const slot = (entity: Entity) => rawItem(entity).split("|").at(-1) ?? "";
  const isPerson = (entity: Entity) => entity < size;
  const phraseOf = (entity: Entity) => categoryText(Math.floor(entity / size));

  /** "adotou o gato" */
  const does = (entity: Entity, text = slot(entity)) => (phraseOf(entity)?.phrase ?? "%").replace("%", text);
  /** "não adotou o gato" */
  const doesNot = (entity: Entity) => {
    if (language === "en") return (phraseOf(entity)?.not ?? "%").replace("%", slot(entity));
    return `${language === "pt" ? "não" : "no"} ${does(entity)}`;
  };
  /** "Ana" ou "quem adotou o gato" */
  const who = (entity: Entity) => {
    if (isPerson(entity)) return label(entity);
    return `${language === "en" ? "the person who" : language === "es" ? "quien" : "quem"} ${does(entity)}`;
  };

  const or = (left: string, right: string) => {
    if (language === "en") return `${left} or ${right}`;
    // Em espanhol, "o" vira "u" antes de som de "o" (inclusive em 8 e 11).
    const word = language === "es" && /^(h?o|8|11)/i.test(right) ? "u" : language === "es" ? "o" : "ou";
    return `${left} ${word} ${right}`;
  };
  const and = (left: string, right: string) => {
    if (language === "en") return `${left} and ${right}`;
    const word = language === "es" && /^h?[ií]/i.test(right) ? "e" : language === "es" ? "y" : "e";
    return `${left} ${word} ${right}`;
  };
  const sentence = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

  const clueText = (clue: Clue): string => {
    switch (clue.type) {
      case "yes":
        return sentence(`${who(clue.a)} ${does(clue.b)}`);
      case "no":
        return sentence(`${who(clue.a)} ${doesNot(clue.b)}`);
      case "nor": {
        const [left, right] = [who(clue.a1), who(clue.a2)];
        if (language === "en") return sentence(`neither ${left} nor ${right} ${does(clue.b)}`);
        return sentence(language === "es" ? `ni ${left} ni ${right} ${does(clue.b)}` : `nem ${left} nem ${right} ${does(clue.b)}`);
      }
      case "either":
        return sentence(`${who(clue.a)} ${does(clue.b, or(slot(clue.b), slot(clue.c)))}`);
      case "diff": {
        const list = and(`${who(clue.a)}, ${who(clue.b)}`, who(clue.c));
        const tail = language === "en" ? "are three different people" : language === "es" ? "son tres personas distintas" : "são três pessoas diferentes";
        return sentence(`${list} ${tail}`);
      }
      case "less": {
        const ordered = theme.ordered;
        const templates = clue.flip
          ? clue.by ? ordered.moreBy[clue.by - 1] : ordered.more
          : clue.by ? ordered.lessBy[clue.by - 1] : ordered.less;
        const [subject, other] = clue.flip ? [clue.b, clue.a] : [clue.a, clue.b];
        return sentence(`${who(subject)} ${templates.replace("{b}", () => who(other))}`);
      }
      case "pair": {
        const two = and(who(clue.a1), who(clue.a2));
        if (language === "en") return sentence(`of ${two}, one ${does(clue.b1)} and the other ${does(clue.b2)}`);
        if (language === "es") return sentence(`entre ${two}, una persona ${does(clue.b1)} y la otra ${does(clue.b2)}`);
        return sentence(`entre ${two}, uma pessoa ${does(clue.b1)} e a outra ${does(clue.b2)}`);
      }
    }
  };

  return {
    title: theme.title,
    intro: theme.intro,
    label,
    categoryName: (category: number) => categoryText(category)?.name ?? peopleLabel,
    clues: puzzle.clues.map(clueText),
  };
}

export type PuzzleText = ReturnType<typeof createPuzzleText>;
