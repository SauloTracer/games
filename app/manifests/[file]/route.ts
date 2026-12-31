import { htmlLang, locales, localizePath } from "@/lib/i18n";
import { getPageText, manifestPath } from "@/lib/page-meta";

// /manifests/pt.webmanifest, en e es: o que o celular usa para instalar o site como aplicativo.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((language) => ({ file: manifestPath(language).split("/").pop()! }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const language = locales.find((locale) => manifestPath(locale).endsWith(`/${file}`)) ?? "pt";

  const manifest = {
    // O mesmo id nos três idiomas: é um aplicativo só.
    id: "/",
    name: "Puzzled",
    short_name: "Puzzled",
    description: getPageText("home", language).description,
    lang: htmlLang[language],
    start_url: localizePath("/", language),
    scope: "/",
    display: "standalone",
    background_color: "#F4F5F9",
    theme_color: "#FFFFFF",
    categories: ["games", "entertainment"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };

  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8" },
  });
}
