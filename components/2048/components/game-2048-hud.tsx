"use client";

import { Stat, StatRow } from "@/components/game-layout";

type Props = {
  scoreTitle: string;
  bestTitle: string;
  score: number;
  best: number;
  gain: { value: number; key: number } | null;
  formatNumber: (value: number) => string;
};

export function Game2048Hud({ scoreTitle, bestTitle, score, best, gain, formatNumber }: Props) {
  return (
    <StatRow>
      <div className="relative">
        <Stat label={scoreTitle} value={formatNumber(score)} />
        {gain ? (
          <span
            key={gain.key}
            aria-hidden="true"
            className="pointer-events-none absolute left-full top-0 ml-1.5 whitespace-nowrap text-sm font-bold text-game2048-ink"
            style={{ animation: "g2048-gain 700ms ease-out forwards" }}
          >
            +{formatNumber(gain.value)}
            <style>{`@keyframes g2048-gain { from { opacity: 1; transform: translateY(4px); } to { opacity: 0; transform: translateY(-12px); } }`}</style>
          </span>
        ) : null}
      </div>
      <Stat label={bestTitle} value={formatNumber(best)} align="end" />
    </StatRow>
  );
}
