"use client";

import { useEffect, useRef } from "react";

/**
 * Pauta e teclado precisam caber juntos na tela. Quando `key` muda (nova etapa, nova canção),
 * sobe ou desce a página se um pedaço ficou atrás do cabeçalho ou da barra de baixo.
 * Com `onlyTop`, só corrige o topo: serve para telas longas, que nunca caberiam inteiras.
 */
export function useFit(key: string, narrow: boolean, onlyTop = false) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const root = ref.current;
      if (!root) return;
      const box = root.getBoundingClientRect();
      const bottomBar = narrow ? 76 : 0;
      if (box.top >= 60 && (onlyTop || box.bottom <= window.innerHeight - bottomBar)) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      root.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [key, narrow, onlyTop]);
  return ref;
}
