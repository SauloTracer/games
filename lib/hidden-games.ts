/**
 * Jogos fora do ar por enquanto. O código continua no projeto, mas o jogo e o artigo dele somem das
 * listagens, menus, rodapé e sitemap, e os endereços levam à página inicial ou à lista de artigos
 * (redirecionamento temporário, em next.config.ts).
 *
 * Para trazer um jogo de volta, apague a linha dele aqui e devolva o nome aos textos escritos à mão:
 * "about" em locales/*.json e a descrição e as palavras-chave de "home" em lib/page-meta.ts.
 */
export const HIDDEN_GAMES = [
  { path: "/poker", article: "historia-do-poker" },
  { path: "/blackjack", article: "historia-do-blackjack" },
  { path: "/falling-blocks", article: "historia-dos-jogos-de-blocos-em-queda" },
];

/** `path` sem o prefixo de idioma. */
export function isHiddenGame(path: string) {
  return HIDDEN_GAMES.some((game) => game.path === path);
}

export function isHiddenArticle(slug: string) {
  return HIDDEN_GAMES.some((game) => game.article === slug);
}
