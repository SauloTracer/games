// Gera as listas do jogo Palavra secreta:
//   components/secret-word/game/answers.ts  respostas possíveis (escolhidas à mão, em scripts/word-answers/*.txt)
//   public/words/{pt,en,es}.json            vocabulário aceito como tentativa
//
// Uso: node scripts/build-word-lists.mjs <pasta com os pacotes npm abertos>
// A pasta precisa ter dictionary-pt, an-array-of-spanish-words e an-array-of-english-words
// (npm pack <nome> e tar xzf, cada um na própria subpasta). Licenças em public/words/LICENSE.txt.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const source = process.argv[2];
if (!source) throw new Error("Informe a pasta com os pacotes de dicionário.");
const LENGTHS = [4, 5, 6];
const read = (...path) => readFileSync(join(source, ...path), "utf8");

/** Sem acentos e em minúsculas; só o ñ continua sendo uma letra à parte. */
const plain = (word) =>
  word
    .toLowerCase()
    .replace(/ñ/g, "\u0001")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0001/g, "ñ");

/** Abre um dicionário Hunspell: cada radical com as suas flexões (um prefixo e/ou um sufixo). */
function expandHunspell(aff, dic) {
  const rules = new Map();
  for (const line of aff.split("\n")) {
    const [kind, flag, strip, add, condition] = line.trim().split(/\s+/);
    if ((kind !== "PFX" && kind !== "SFX") || condition === undefined) continue;
    const ending = condition === "." ? "" : condition;
    const rule = {
      prefix: kind === "PFX",
      strip: strip === "0" ? "" : strip,
      add: add.split("/")[0].replace(/^0$/, ""),
      test: new RegExp(kind === "PFX" ? `^${ending}` : `${ending}$`, "u"),
    };
    if (!rules.has(flag)) rules.set(flag, []);
    rules.get(flag).push(rule);
  }
  const words = new Set();
  for (const line of dic.split("\n").slice(1)) {
    const [word, flags = ""] = line.trim().split(/\s/)[0].split("/");
    // Nomes próprios e siglas ficam de fora.
    if (!/^\p{Ll}+$/u.test(word)) continue;
    words.add(word);
    for (const flag of flags) {
      for (const rule of rules.get(flag) ?? []) {
        if (rule.prefix || !rule.test.test(word) || !word.endsWith(rule.strip)) continue;
        words.add(word.slice(0, word.length - rule.strip.length) + rule.add);
      }
    }
  }
  return words;
}

const vocabularies = {
  pt: expandHunspell(read("dictionary-pt/package/index.aff"), read("dictionary-pt/package/index.dic")),
  en: JSON.parse(read("an-array-of-english-words/package/index.json")),
  es: JSON.parse(read("an-array-of-spanish-words/package/index.json")),
};

const answers = {};
for (const [language, words] of Object.entries(vocabularies)) {
  const known = new Set([...words].map(plain).filter((word) => /^[a-zñ]{4,6}$/.test(word)));
  const chosen = new Map();
  const unknown = [];
  for (const word of readFileSync(`scripts/word-answers/${language}.txt`, "utf8").split(/\s+/).filter(Boolean)) {
    const key = plain(word);
    if (!LENGTHS.includes(key.length) || chosen.has(key)) continue;
    chosen.set(key, word);
    // O dicionário não conhece tudo; a resposta vale assim mesmo, mas aparece no aviso para revisão.
    if (!known.has(key)) unknown.push(word);
    known.add(key);
  }
  answers[language] = Object.fromEntries(
    LENGTHS.map((length) => [length, [...chosen].filter(([key]) => key.length === length).map(([, word]) => word).sort().join(" ")]),
  );
  // Sem separador: o jogo corta a cada `length` letras.
  const lists = Object.fromEntries(LENGTHS.map((length) => [length, [...known].filter((word) => word.length === length).sort().join("")]));
  writeFileSync(`public/words/${language}.json`, `${JSON.stringify(lists)}\n`);
  console.log(language, LENGTHS.map((n) => `${n}: ${lists[n].length / n} aceitas, ${answers[language][n].split(" ").length} respostas`).join(" | "));
  if (unknown.length) console.log("  fora do dicionário:", unknown.join(" "));
}

writeFileSync(
  "components/secret-word/game/answers.ts",
  `// Gerado por scripts/build-word-lists.mjs a partir de scripts/word-answers/. Não edite à mão.
import type { Language } from "@/lib/i18n";
import type { WordLength } from "@/components/secret-word/game/types";

export const ANSWERS: Record<Language, Record<WordLength, string>> = ${JSON.stringify(answers, null, 2)};
`,
);
