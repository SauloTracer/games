import type { NextConfig } from "next";
import { HIDDEN_GAMES } from "./lib/hidden-games";

// Endereços antigos dos jogos e artigos que mudaram de nome (permanentes: há links e buscas apontando para eles).
const renamedPaths = [
  ["/tetris", "/falling-blocks"],
  ["/ligue4", "/four-in-a-row"],
  ["/articles/historia-do-tetris", "/articles/historia-dos-jogos-de-blocos-em-queda"],
  ["/articles/historia-do-ligue-4", "/articles/historia-do-quatro-em-linha"],
  ["/articles/historia-do-flood-it", "/articles/historia-dos-jogos-de-inundar-cores"],
];

// Jogos fora do ar por enquanto: temporário, para os endereços voltarem a valer quando o jogo voltar.
const hiddenRedirects = HIDDEN_GAMES.flatMap(({ path, article }) => [
  { source: path, destination: "/", permanent: false },
  { source: `/:lang(en|es)${path}`, destination: "/:lang", permanent: false },
  { source: `/articles/${article}`, destination: "/articles", permanent: false },
  { source: `/:lang(en|es)/articles/${article}`, destination: "/:lang/articles", permanent: false },
]);

const nextConfig: NextConfig = {
  async redirects() {
    const renamedRedirects = renamedPaths.flatMap(([from, to]) => [
      { source: from, destination: to, permanent: true },
      { source: `/:lang(en|es)${from}`, destination: `/:lang${to}`, permanent: true },
    ]);
    return [...renamedRedirects, ...hiddenRedirects];
  },
  async rewrites() {
    return [{ source: "/ceja/bateosino", destination: "/ceja/bateosino.html" }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "http2.mlstatic.com",
      },
    ],
  },
};

export default nextConfig;
