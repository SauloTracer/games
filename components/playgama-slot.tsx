"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { loadPlaygama, PLAYGAMA_UNITS, playgamaAllowed, playgamaAllowedForVisitor, type PlaygamaBanner, type PlaygamaPlacement } from "@/lib/playgama";

/**
 * Espaço de anúncio da Playgama. Só pede o anúncio quando ele está visível, reserva a
 * altura para nada pular e some se não houver anúncio ou se o script for bloqueado.
 */
export function PlaygamaSlot({ placement, className = "" }: { placement: PlaygamaPlacement; className?: string }) {
  const { path } = useLanguage();
  // A chave recria o espaço ao trocar de página, já que o SDK escreve dentro dele.
  return playgamaAllowed(path) ? <Slot key={path} placement={placement} path={path} className={className} /> : null;
}

let nextId = 0;

function Slot({ placement, path, className }: { placement: PlaygamaPlacement; path: string; className: string }) {
  const { t } = useLanguage();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef<HTMLDivElement | null>(null);
  const [hidden, setHidden] = useState(false);
  const { type, width, height } = PLAYGAMA_UNITS[placement];

  useEffect(() => {
    const box = boxRef.current;
    const target = targetRef.current;
    if (!box || !target) return;
    if (!playgamaAllowedForVisitor()) {
      setHidden(true);
      return;
    }
    let cancelled = false;
    let banner: PlaygamaBanner | undefined;
    // Sem isso, o SDK seguiria tentando atualizar um anúncio que já saiu da página.
    const destroy = () => {
      banner?.destroy?.();
      banner = undefined;
    };
    const hide = () => {
      if (cancelled) return;
      destroy();
      setHidden(true);
    };

    const request = async () => {
      try {
        const sdk = await loadPlaygama();
        if (cancelled) return;
        sdk.setGameId(placement === "game" ? path.slice(1) : undefined);
        // O id é dado aqui, e não com useId, que pode sair diferente no HTML do servidor.
        target.id = `playgama-ad-${(nextId += 1)}`;
        banner = await sdk.requestPageAd({ el: target.id, type, sizes: [[width, height]] });
        if (cancelled) {
          destroy();
          return;
        }
        banner.addEventListener("empty", hide);
        banner.addEventListener("closed", hide);
        if (banner.state === "empty" || banner.state === "closed") hide();
      } catch {
        hide();
      }
    };

    // Os termos da Playgama exigem anúncio visível: espera o centro do espaço estar na tela e
    // sem nada por cima (ex.: o menu inicial de um jogo) antes de pedir.
    const uncovered = () => {
      const rect = box.getBoundingClientRect();
      return box.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
    };
    let timer: number | undefined;
    const observer = new IntersectionObserver((entries) => {
      window.clearInterval(timer);
      if (!entries[entries.length - 1].isIntersecting) return;
      timer = window.setInterval(() => {
        if (!uncovered()) return;
        window.clearInterval(timer);
        observer.disconnect();
        void request();
      }, 300);
    });
    observer.observe(box);

    return () => {
      cancelled = true;
      destroy();
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [height, path, placement, type, width]);

  if (hidden) return null;

  return (
    <div ref={boxRef} className={`flex flex-col items-center gap-1 ${className}`}>
      <span className="text-xs font-medium text-subtle">{t("ads.label")}</span>
      <div ref={targetRef} data-playgama={placement} className="max-w-full overflow-hidden" style={{ width, height }} />
    </div>
  );
}
