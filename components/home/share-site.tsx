"use client";

import { Check, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { absoluteUrl } from "@/lib/i18n";

type ShareState = "idle" | "copied" | "failed";

/** Abre o compartilhamento do aparelho; onde ele não existe, copia o link do site. */
export function ShareSiteButton() {
  const { language, t } = useLanguage();
  const [state, setState] = useState<ShareState>("idle");
  const url = absoluteUrl("/", language);
  const copied = state === "copied";

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setState("idle"), 3000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Puzzled", text: t("home.shareText"), url });
        return;
      } catch (error) {
        // A pessoa fechou a janela. Qualquer outro erro: ainda dá para copiar o link.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  const Icon = copied ? Check : Share2;

  return (
    <>
      <button
        type="button"
        onClick={() => void share()}
        className="inline-flex h-12 items-center gap-2 rounded-xl border-[1.5px] border-line-strong bg-surface px-5 text-base font-bold text-ink transition hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:h-[52px]"
      >
        <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
        {copied ? t("home.shareCopied") : t("home.share")}
      </button>
      <span role="status" className={state === "failed" ? "basis-full text-sm text-muted" : "sr-only"}>
        {copied ? t("home.shareCopied") : null}
        {state === "failed" ? (
          <>
            {t("home.shareFailed")} <strong className="select-all text-ink">{url}</strong>
          </>
        ) : null}
      </span>
    </>
  );
}
