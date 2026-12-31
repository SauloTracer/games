/**
 * Anúncios da Playgama (https://wiki.playgama.com/playgama-ad/integration/standalone-sdk).
 *
 * O CLID é o Client ID da conta em ads.playgama.com (é público: também aparece no ads.txt).
 * Para desligar os anúncios, deixe-o vazio: nenhum script é carregado e nenhum espaço aparece.
 */
const PLAYGAMA_CLID = "p_8fc2fb45-6ab0-436c-8070-404de55d347a";

/** A variável de ambiente só existe para testar sem mexer no código. */
const clid = (process.env.NEXT_PUBLIC_PLAYGAMA_CLID || PLAYGAMA_CLID).trim();

export const playgamaEnabled = clid !== "";

export type PlaygamaPlacement = "game" | "content";

/** `type` é o nome do bloco na conta da Playgama (há banner_1 a banner_4); os tamanhos precisam caber no espaço reservado. */
export const PLAYGAMA_UNITS: Record<PlaygamaPlacement, { type: string; width: number; height: number }> = {
  /** Painel lateral dos jogos (abaixo do painel no celular). */
  game: { type: "banner_1", width: 300, height: 250 },
  /** Página inicial e fim dos artigos. */
  content: { type: "banner_2", width: 300, height: 250 },
};

/**
 * Páginas sem anúncios da Playgama: os termos proíbem anúncios em conteúdo de jogos de azar e
 * não dizem se fichas fictícias contam. Só libere depois de confirmar com eles.
 */
const EXCLUDED_PATHS = ["/poker", "/blackjack", "/articles/historia-do-poker", "/articles/historia-do-blackjack"];

/** `path` sem o prefixo de idioma. */
export function playgamaAllowed(path: string) {
  return playgamaEnabled && !EXCLUDED_PATHS.some((excluded) => path === excluded || path.startsWith(`${excluded}/`));
}

/** Os termos só permitem anúncios no site aprovado, não nos endereços de teste da Vercel. */
const APPROVED_HOSTS = ["puzzled.com.br", "www.puzzled.com.br"];

/** Territórios sob o GDPR (ou regra equivalente) cujo fuso não começa com "Europe/". */
const GDPR_TIME_ZONES = new Set([
  "Atlantic/Azores", "Atlantic/Madeira", "Atlantic/Canary", "Atlantic/Reykjavik", "Iceland",
  "Atlantic/Faroe", "Atlantic/Faeroe", "Arctic/Longyearbyen", "Atlantic/Jan_Mayen", "Africa/Ceuta",
  "Asia/Nicosia", "Asia/Famagusta", "America/Guadeloupe", "America/Martinique", "America/Cayenne",
  "America/Marigot", "Indian/Reunion", "Indian/Mayotte", "GB", "Eire", "Portugal", "Poland", "WET", "CET", "MET", "EET",
]);

/**
 * Regras que dependem do visitante, então só rodam no navegador. Enquanto o site não tiver uma
 * mensagem de consentimento (CMP) própria, a Playgama não é carregada para quem parece estar na
 * Europa (pelo fuso horário, uma aproximação) nem para quem liga o Global Privacy Control.
 */
export function playgamaAllowedForVisitor() {
  const testing = Boolean(process.env.NEXT_PUBLIC_PLAYGAMA_CLID);
  if (!testing && !APPROVED_HOSTS.includes(window.location.hostname)) return false;
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return false;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  return !timeZone.startsWith("Europe/") && !GDPR_TIME_ZONES.has(timeZone);
}

export type PlaygamaBanner = {
  state?: string;
  /** Existe no SDK v0.3, mas não está na documentação; por isso é opcional. */
  destroy?: () => void;
  addEventListener: (event: "ready" | "rendered" | "empty" | "closed", listener: () => void) => void;
};

type PlaygamaSdk = {
  init: () => Promise<void>;
  setGameId: (id: string | undefined) => void;
  requestPageAd: (options: { el: string; type: string; sizes: [number, number][] }) => Promise<PlaygamaBanner>;
};

declare global {
  interface Window {
    pgAds?: PlaygamaSdk;
    pgAdsCallbacks?: (() => void)[];
  }
}

let sdkPromise: Promise<PlaygamaSdk> | null = null;

/** Carrega e inicia o SDK uma única vez, só quando o primeiro anúncio vai aparecer. */
export function loadPlaygama(): Promise<PlaygamaSdk> {
  sdkPromise ??= new Promise<PlaygamaSdk>((resolve, reject) => {
    window.pgAdsCallbacks = window.pgAdsCallbacks || [];
    window.pgAdsCallbacks.push(() => {
      const sdk = window.pgAds;
      if (!sdk) {
        reject(new Error("Playgama SDK indisponível"));
        return;
      }
      sdk.init().then(() => resolve(sdk), reject);
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://playgama.com/ads/v0.3.js?clid=${encodeURIComponent(clid)}`;
    script.onerror = () => reject(new Error("Playgama SDK bloqueado ou fora do ar"));
    document.head.appendChild(script);
  });
  return sdkPromise;
}
