import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import { LanguageProvider } from "@/components/language-provider";
import { SiteChrome } from "@/components/site-chrome";
import { htmlLang, type Language } from "@/lib/i18n";
import "@/app/globals.css";

/** Conta do Google AdSense (a mesma do ads.txt). */
export const ADSENSE_CLIENT = "ca-pub-8041117169271031";

/** Vai no <head>: o evento pode disparar antes de o React carregar, e só dispara uma vez. */
const INSTALL_PROMPT_SCRIPT =
  'addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__puzzledInstallPrompt=e;dispatchEvent(new Event("puzzled-install"))})';

// As fontes ficam no repositório (Google Fonts, licença OFL). Com next/font/google o build baixava
// os arquivos e quebrava quando o Google devolvia endereços sem extensão (/l/font?kit=...).
const display = localFont({
  src: [
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "600" },
    { path: "./fonts/bricolage-grotesque-latin.woff2", weight: "800" },
  ],
  display: "swap",
  variable: "--font-display",
});

const sans = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-sans",
});

/**
 * Estrutura raiz (<html>/<body>) compartilhada pelos layouts de cada idioma.
 * O português usa app/(pt)/layout.tsx e inglês/espanhol usam app/(intl)/[lang]/layout.tsx;
 * cada um é um layout raiz próprio para o <html lang> já sair certo do servidor.
 */
export function RootShell({ language, children }: { language: Language; children: ReactNode }) {
  return (
    <html lang={htmlLang[language]} className={`${display.variable} ${sans.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INSTALL_PROMPT_SCRIPT }} />
        {/* Verificação do site e anúncios automáticos do AdSense. Script puro (não next/script),
            porque o AdSense não aceita o atributo data-nscript que o next/script adiciona. */}
        <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-ground font-sans text-ink antialiased">
        <LanguageProvider language={language}>
          <SiteChrome>{children}</SiteChrome>
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  );
}
