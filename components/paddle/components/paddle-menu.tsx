"use client";

import { Bot, Settings, Users } from "lucide-react";

type PaddleMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  recordLabel: string;
  cpuLabel: string;
  versusLabel: string;
  settingsLabel: string;
  onPlayCpu: () => void;
  onPlayVersus: () => void;
  onSettings: () => void;
};

export function PaddleMenu({
  subtitle,
  tagline,
  recordLabel,
  cpuLabel,
  versusLabel,
  settingsLabel,
  onPlayCpu,
  onPlayVersus,
  onSettings,
}: PaddleMenuProps) {
  const secondary =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base";
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>
      <span className="inline-flex rounded-lg bg-paddle-soft px-3 py-1.5 text-sm font-semibold text-paddle-ink">{recordLabel}</span>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        <button
          type="button"
          onClick={onPlayCpu}
          className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-paddle px-6 text-base font-bold text-ink transition hover:brightness-95 min-[900px]:col-span-1"
        >
          <Bot size={18} aria-hidden="true" />
          {cpuLabel}
        </button>
        <button type="button" onClick={onPlayVersus} className={secondary}>
          <Users size={18} aria-hidden="true" />
          {versusLabel}
        </button>
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
      </div>
    </div>
  );
}
