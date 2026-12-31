"use client";

import { Download, Share, SquarePlus, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLanguage } from "@/components/language-provider";

/** Evento do Chrome/Edge/Samsung que permite abrir a janela de instalação a partir de um botão. */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    __puzzledInstallPrompt?: InstallPromptEvent | null;
  }
}

const CHANGE_EVENT = "puzzled-install";
const DISMISSED_KEY = "puzzled-install-dismissed";

/** none: já instalado ou sem suporte; prompt: o botão abre a instalação; ios/android: mostra o passo a passo. */
type InstallMode = "none" | "prompt" | "ios" | "android";

let installedNow = false;
let guideOpen = false;

const notify = () => window.dispatchEvent(new Event(CHANGE_EVENT));

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function readMode(): InstallMode {
  if (installedNow || isStandalone()) return "none";
  if (window.__puzzledInstallPrompt) return "prompt";
  const agent = navigator.userAgent;
  // O iPad se apresenta como Mac; a tela de toque é o que diferencia.
  if (/iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/.test(agent) && /Firefox|SamsungBrowser/.test(agent)) return "android";
  return "none";
}

export function useInstallApp() {
  const mode = useSyncExternalStore<InstallMode>(subscribe, readMode, () => "none");

  const install = async () => {
    const event = window.__puzzledInstallPrompt;
    if (!event) {
      guideOpen = true;
      notify();
      return;
    }
    // Cada evento só serve para uma tentativa; se a pessoa recusar, o navegador manda outro depois.
    window.__puzzledInstallPrompt = null;
    await event.prompt();
    await event.userChoice;
    notify();
  };

  return { mode, install };
}

function registerOffline(language: string) {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  const download = () =>
    navigator.serviceWorker.ready.then((registration) =>
      registration.active?.postMessage({ type: "download", language }),
    );
  // Versão nova do site: o service worker é trocado e os jogos são baixados de novo.
  navigator.serviceWorker.addEventListener("controllerchange", download);
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then(download)
    .catch(() => {
      // Sem service worker o aplicativo funciona igual, só que precisa de internet.
    });
  return () => navigator.serviceWorker.removeEventListener("controllerchange", download);
}

/** Fica uma vez no site: prepara o uso sem internet quando instalado e mostra o passo a passo. */
export function InstallAppHost() {
  const { language } = useLanguage();
  const mode = useSyncExternalStore<InstallMode>(subscribe, readMode, () => "none");
  const open = useSyncExternalStore(subscribe, () => guideOpen, () => false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());
    const onInstalled = () => {
      installedNow = true;
      window.__puzzledInstallPrompt = null;
      setInstalled(true);
      notify();
    };
    window.addEventListener("appinstalled", onInstalled);
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);

  useEffect(() => (installed ? registerOffline(language) : undefined), [installed, language]);

  if (!open || (mode !== "ios" && mode !== "android")) return null;
  return (
    <InstallGuide
      mode={mode}
      onClose={() => {
        guideOpen = false;
        notify();
      }}
    />
  );
}

function InstallGuide({ mode, onClose }: { mode: "ios" | "android"; onClose: () => void }) {
  const { t } = useLanguage();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
    // onClose só altera o estado do módulo: não precisa refazer o efeito quando ela muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const steps = [1, 2, 3].map((step) => t(`install.${mode}.step${step}`));
  const icons = [Share, SquarePlus, Download];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
        className="relative w-full max-w-md rounded-t-[20px] bg-surface px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-4 shadow-card sm:rounded-[20px]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="install-title" className="font-display text-xl font-extrabold">
            {t("install.guideTitle")}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("chrome.close")}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-ink hover:bg-chip"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <ol className="mt-3 flex flex-col gap-3">
          {steps.map((text, index) => {
            const Icon = mode === "ios" ? icons[index] : null;
            return (
              <li key={text} className="flex items-center gap-3 text-base leading-snug text-ink">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-chip font-bold"
                >
                  {Icon ? <Icon size={20} /> : index + 1}
                </span>
                {text}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/** Convite na página inicial, só no celular. Some depois de instalar ou de fechar. */
export function InstallCard() {
  const { t } = useLanguage();
  const { mode, install } = useInstallApp();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(DISMISSED_KEY) !== null);
    } catch {
      setDismissed(false);
    }
  }, []);

  if (mode === "none" || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Sem storage: o convite volta na próxima visita.
    }
  };

  return (
    <section aria-label={t("install.action")} className="pb-8 md:hidden">
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl" />
        <p className="min-w-0 flex-1 text-sm leading-snug text-muted">
          <strong className="block text-[15px] text-ink">{t("install.cardTitle")}</strong>
          {t("install.cardBody")}
        </p>
        <button
          type="button"
          onClick={() => void install()}
          className="h-11 shrink-0 rounded-[10px] bg-ink px-4 text-sm font-bold text-white transition hover:bg-ink-soft"
        >
          {t("install.short")}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("chrome.close")}
          className="-ml-2 -mr-1 inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-[10px] text-subtle hover:bg-chip"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
