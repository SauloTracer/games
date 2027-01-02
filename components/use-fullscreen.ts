"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export type Fullscreen = { active: boolean; enter: () => void; exit: () => void };

/**
 * No iPhone não há tela cheia para páginas, e no iPad deslizar para baixo sai dela, o que
 * atrapalharia os jogos. Nesses aparelhos o jogo só cobre a página.
 */
function isAppleTouch() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

/**
 * Modo tela cheia: trava a rolagem da página e, onde o navegador permite, esconde também as
 * barras dele. A tela cheia é pedida para o documento inteiro, e não para o jogo, para que as
 * janelas abertas direto no <body> (resultado, ajuda) continuem aparecendo.
 */
export function useFullscreen(): Fullscreen {
  const [active, setActive] = useState(false);

  const enter = useCallback(() => {
    setActive(true);
    const root = document.documentElement;
    if (root.requestFullscreen && !isAppleTouch()) {
      root.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    }
  }, []);
  const exit = useCallback(() => setActive(false), []);

  useEffect(() => {
    if (!active) return;
    const { style } = document.documentElement;
    const previous = { overflow: style.overflow, overscroll: style.overscrollBehavior };
    style.overflow = "hidden";
    style.overscrollBehavior = "none";

    // O gesto de voltar do Android e o Esc saem da tela cheia pelo navegador.
    const onChange = () => {
      if (!document.fullscreenElement) setActive(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      style.overflow = previous.overflow;
      style.overscrollBehavior = previous.overscroll;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [active]);

  return useMemo(() => ({ active, enter, exit }), [active, enter, exit]);
}
