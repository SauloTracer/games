import type { NextConfig } from "next";

// Endereços antigos dos jogos e artigos que mudaram de nome (permanentes: há links e buscas apontando para eles).
const renamedPaths = [
  ["/tetris", "/falling-blocks"],
  ["/ligue4", "/four-in-a-row"],
  ["/articles/historia-do-tetris", "/articles/historia-dos-jogos-de-blocos-em-queda"],
  ["/articles/historia-do-ligue-4", "/articles/historia-do-quatro-em-linha"],
  ["/articles/historia-do-flood-it", "/articles/historia-dos-jogos-de-inundar-cores"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return renamedPaths.flatMap(([from, to]) => [
      { source: from, destination: to, permanent: true },
      { source: `/:lang(en|es)${from}`, destination: `/:lang${to}`, permanent: true },
    ]);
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
