/**
 * Anúncios da Playgama (https://wiki.playgama.com/playgama-ad/integration/standalone-sdk).
 *
 * Para ativar: preencha PLAYGAMA_CLID com o Client ID da conta em ads.playgama.com, confira
 * em PLAYGAMA_UNITS os nomes liberados na conta e cole em public/ads.txt as linhas que ela
 * fornece. Com o CLID vazio nada muda no site: nenhum script é carregado e nenhum espaço aparece.
 */
const PLAYGAMA_CLID = "";

/** A variável de ambiente só existe para testar sem mexer no código. */
const clid = (process.env.NEXT_PUBLIC_PLAYGAMA_CLID || PLAYGAMA_CLID).trim();

export const playgamaEnabled = clid !== "";

export type PlaygamaPlacement = "game" | "content";

/** `type` é o nome do bloco criado na conta da Playgama; os tamanhos precisam caber no espaço reservado. */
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
const EXCLUDED_PATHS = ["/poker", "/blackjack"];

/** `path` sem o prefixo de idioma. */
export function playgamaAllowed(path: string) {
  return playgamaEnabled && !EXCLUDED_PATHS.some((excluded) => path === excluded || path.startsWith(`${excluded}/`));
}

export type PlaygamaBanner = {
  state?: string;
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
