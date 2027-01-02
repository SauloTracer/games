/* Service worker do aplicativo instalado. Servido por app/sw.js/route.ts, que coloca antes deste
 * arquivo a linha `const CONFIG = { version, pages, offline, images }`.
 *
 * Só é registrado quando o site está instalado (components/install-app.tsx). Quem só visita o
 * site no navegador não passa por aqui.
 *
 * Regra que mantém tudo coerente: uma página só entra no cache depois de todos os arquivos
 * (/_next/static) que ela usa. Assim, toda página guardada abre sem internet. */
/* global CONFIG */

const PAGES = "puzzled-pages";
const ASSETS = "puzzled-assets";
const DATA = "puzzled-data";
/** Imagens dos jogos. Uma imagem que mudar precisa de um nome novo: a guardada nunca é baixada de novo. */
const IMAGES = "puzzled-images";
const NETWORK_TIMEOUT = 4000;
const PARALLEL_PAGES = 4;

const knownPages = new Set(Object.values(CONFIG.pages).flat());
const keyFor = (path) => new URL(path, self.location.origin).href;

function pagePath(url) {
  return url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
}

/** O mesmo arquivo aparece como "[lang]" e como "%5Blang%5D": guarda sempre do mesmo jeito. */
function assetKey(url) {
  return keyFor(decodeURIComponent(new URL(url, self.location.origin).pathname));
}

function assetsIn(html) {
  const found = html.match(/static\/(?:chunks|css|media)\/[^"'\\\s?]+?\.(?:js|css|woff2)/g) ?? [];
  return new Set(found.map((path) => assetKey(`/_next/${path}`)));
}

async function storeAsset(cache, key) {
  if (await cache.match(key)) return;
  const response = await fetch(key);
  if (!response.ok) throw new Error(`${response.status} ${key}`);
  await cache.put(key, response);
}

async function storePage(path, response) {
  if (!response.ok || response.redirected) throw new Error(`${response.status} ${path}`);
  const html = await response.clone().text();
  const assets = await caches.open(ASSETS);
  await Promise.all([...assetsIn(html)].map((key) => storeAsset(assets, key)));
  await (await caches.open(PAGES)).put(keyFor(path), response);
}

/** Apaga as páginas que saíram do ar e os arquivos que nenhuma página guardada usa mais. */
async function prune() {
  const pages = await caches.open(PAGES);
  const used = new Set();
  for (const request of await pages.keys()) {
    if (!knownPages.has(pagePath(new URL(request.url)))) {
      await pages.delete(request);
      continue;
    }
    const page = await pages.match(request);
    for (const key of assetsIn(await page.text())) used.add(key);
  }
  const assets = await caches.open(ASSETS);
  for (const request of await assets.keys()) {
    if (!used.has(assetKey(request.url))) await assets.delete(request);
  }
  const images = await caches.open(IMAGES);
  for (const request of await images.keys()) {
    if (!CONFIG.images.includes(new URL(request.url).pathname)) await images.delete(request);
  }
}

const downloads = new Map();

/** Guarda todos os jogos de um idioma. Cada versão do site é baixada uma vez só. */
function download(language) {
  if (!CONFIG.pages[language]) return Promise.resolve();
  if (!downloads.has(language)) {
    downloads.set(language, runDownload(language).finally(() => downloads.delete(language)));
  }
  return downloads.get(language);
}

async function runDownload(language) {
  const data = await caches.open(DATA);
  const marker = keyFor(`/__downloaded/${language}`);
  const done = await data.match(marker);
  if (done && (await done.text()) === CONFIG.version) return;

  for (const path of CONFIG.offline) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${response.status} ${path}`);
    await data.put(keyFor(path), response);
  }

  const queue = [...CONFIG.pages[language]];
  let failed = 0;
  await Promise.all(
    Array.from({ length: PARALLEL_PAGES }, async () => {
      for (let path = queue.shift(); path; path = queue.shift()) {
        try {
          await storePage(path, await fetch(path, { cache: "no-cache" }));
        } catch {
          failed += 1;
        }
      }
    }),
  );
  const images = await caches.open(IMAGES);
  for (const path of CONFIG.images) {
    try {
      await storeAsset(images, keyFor(path));
    } catch {
      failed += 1;
    }
  }
  // Se algo falhou, a próxima abertura do aplicativo tenta de novo.
  if (failed) return;
  await data.put(marker, new Response(CONFIG.version));
  await prune();
}

const OFFLINE_TEXT = {
  pt: ["Sem internet", "Esta página precisa de internet. Os jogos continuam funcionando.", "Ver os jogos", "/"],
  en: ["You're offline", "This page needs an internet connection. The games still work.", "See the games", "/en"],
  es: ["Sin internet", "Esta página necesita internet. Los juegos siguen funcionando.", "Ver los juegos", "/es"],
};

function offlinePage(path) {
  const language = path.match(/^\/(en|es)(?=\/|$)/)?.[1] ?? "pt";
  const [title, body, action, home] = OFFLINE_TEXT[language];
  return new Response(
    `<!doctype html><html lang="${language}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Puzzled</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;padding:24px;text-align:center;background:#F4F5F9;color:#16233F;font-family:system-ui,sans-serif}h1,p{margin:0}p{color:#4A5568;line-height:1.5}a{justify-self:center;margin-top:12px;padding:14px 24px;border-radius:12px;background:#16233F;color:#fff;font-weight:700;text-decoration:none}</style><h1>${title}</h1><p>${body}</p><a href="${home}">${action}</a></html>`,
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

/** Páginas: internet primeiro (sempre a versão nova); sem resposta em 4 s, usa a guardada. */
async function handlePage(event, path) {
  const network = fetch(event.request);
  if (knownPages.has(path)) {
    event.waitUntil(
      network.then((response) => (response.ok ? storePage(path, response.clone()) : undefined)).catch(() => {}),
    );
  }
  const saved = await (await caches.open(PAGES)).match(keyFor(path));
  if (!saved) return network.catch(() => offlinePage(path));

  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT, saved));
  return Promise.race([network.catch(() => saved), timeout]);
}

/** /_next/static tem o conteúdo no nome do arquivo: se está guardado, é o certo. */
async function handleAsset(event) {
  const saved = await (await caches.open(ASSETS)).match(assetKey(event.request.url));
  return saved ?? fetch(event.request);
}

async function handleImage(event, path) {
  const saved = await (await caches.open(IMAGES)).match(keyFor(path));
  return saved ?? fetch(event.request);
}

async function handleData(event, path) {
  try {
    return await fetch(event.request);
  } catch (error) {
    const saved = await (await caches.open(DATA)).match(keyFor(path));
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("message", (event) => {
  if (event.data?.type === "download") {
    event.waitUntil(download(event.data.language).catch(() => {}));
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Anúncios, estatísticas e outros sites passam direto, sem cache.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") event.respondWith(handlePage(event, pagePath(url)));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(handleAsset(event));
  else if (CONFIG.images.includes(url.pathname)) event.respondWith(handleImage(event, url.pathname));
  else if (CONFIG.offline.includes(url.pathname)) event.respondWith(handleData(event, url.pathname));
});
