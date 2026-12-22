"use client";

import { useEffect, useState } from "react";
import { Play, RotateCcw, Settings, Share2 } from "lucide-react";

type FreecellMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  playLabel: string;
  continueLabel: string;
  settingsLabel: string;
  shareLabel: string;
  stats: string[];
  canContinue: boolean;
  /** Procurando uma partida com solução: os botões de jogar esperam. */
  preparing: boolean;
  dealLabel: string;
  dealHint: string;
  dealOpenLabel: string;
  message: string;
  onPlay: () => void;
  onOpenDeal: (deal: number) => void;
  onContinue: () => void;
  onSettings: () => void;
  onShare: () => void;
};

export function FreecellMenu({
  subtitle,
  tagline,
  playLabel,
  continueLabel,
  settingsLabel,
  shareLabel,
  stats,
  canContinue,
  preparing,
  dealLabel,
  dealHint,
  dealOpenLabel,
  message,
  onPlay,
  onOpenDeal,
  onContinue,
  onSettings,
  onShare,
}: FreecellMenuProps) {
  const [deal, setDeal] = useState("");

  // Um link compartilhado (?deal=123) já chega com o número preenchido.
  useEffect(() => {
    setDeal((new URLSearchParams(window.location.search).get("deal") ?? "").replace(/\D/g, "").slice(0, 6));
  }, []);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {stats.map((stat, index) => (
          <span key={stat} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${index === 0 ? "bg-freecell-soft text-freecell-ink" : "bg-chip text-ink"}`}>
            {stat}
          </span>
        ))}
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        {canContinue ? (
          <button
            type="button"
            onClick={onContinue}
            disabled={preparing}
            className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-freecell px-6 text-base font-bold disabled:opacity-60 text-white transition hover:brightness-110 min-[900px]:col-span-1"
          >
            <RotateCcw size={18} aria-hidden="true" />
            {continueLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onPlay}
          disabled={preparing}
          className={`col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-base font-bold disabled:opacity-60 transition min-[900px]:col-span-1 ${
            canContinue ? "border border-line-strong bg-surface text-ink hover:bg-chip" : "bg-freecell text-white hover:brightness-110"
          }`}
        >
          <Play size={18} aria-hidden="true" />
          {playLabel}
        </button>
        <button
          type="button"
          onClick={onSettings}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
        <button
          type="button"
          onClick={onShare}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Share2 size={18} aria-hidden="true" />
          {shareLabel}
        </button>
      </div>

      <form
        className="flex w-full max-w-sm flex-col gap-2 rounded-2xl border border-line bg-ground p-4 text-left"
        onSubmit={(event) => {
          event.preventDefault();
          onOpenDeal(Number(deal));
        }}
      >
        <label htmlFor="freecell-deal" className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">
          {dealLabel}
        </label>
        <div className="flex gap-2">
          <input
            id="freecell-deal"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={6}
            placeholder="1 - 999999"
            value={deal}
            onChange={(event) => setDeal(event.target.value.replace(/\D/g, ""))}
            className="h-11 min-w-0 flex-1 rounded-xl border border-line-strong bg-surface px-3 text-base font-semibold tabular-nums text-ink"
          />
          <button
            type="submit"
            disabled={preparing || !deal}
            className="h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {dealOpenLabel}
          </button>
        </div>
        <p className="text-sm leading-6 text-muted">{dealHint}</p>
      </form>

      {message ? (
        <p className="max-w-sm text-sm font-semibold leading-6 text-freecell-ink" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}
