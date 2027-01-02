import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ARTWORK_FILES } from "@/components/jigsaw/game/artworks";
import { locales, localizePath } from "@/lib/i18n";
import { OFFLINE_PUZZLES_PATH } from "@/lib/offline-puzzles";
import { pagePaths } from "@/lib/page-meta";

// Gerado uma vez, no build. A versão muda a cada publicação, e é isso que faz o aplicativo
// instalado baixar os jogos de novo. Jogos novos entram sozinhos, por estarem em pagePaths.
export const dynamic = "force-static";

export function GET() {
  const config = {
    version: process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now()),
    pages: Object.fromEntries(
      locales.map((language) => [language, Object.values(pagePaths).map((path) => localizePath(path, language))]),
    ),
    offline: [OFFLINE_PUZZLES_PATH, ...locales.map((language) => `/words/${language}.json`)],
    images: ARTWORK_FILES,
  };
  const source = readFileSync(join(process.cwd(), "pwa/sw.js"), "utf8");

  return new Response(`const CONFIG = ${JSON.stringify(config)};\n${source}`, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
