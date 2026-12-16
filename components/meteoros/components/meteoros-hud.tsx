"use client";

import { Stat, StatRow } from "@/components/game-layout";

type MeteorosHudProps = {
  scoreTitle: string;
  bestTitle: string;
  livesTitle: string;
  waveTitle: string;
  score: number;
  bestScore: number;
  lives: number;
  wave: number;
};

export function MeteorosHud({ scoreTitle, bestTitle, livesTitle, waveTitle, score, bestScore, lives, wave }: MeteorosHudProps) {
  return (
    <>
      <StatRow>
        <Stat label={scoreTitle} value={score} />
        <Stat label={bestTitle} value={bestScore} align="end" />
      </StatRow>
      <StatRow>
        <Stat
          label={livesTitle}
          value={
            <span className="flex h-[38px] items-center gap-1.5" aria-label={String(lives)}>
              {Array.from({ length: Math.max(0, lives) }, (_, index) => (
                <ShipIcon key={index} />
              ))}
            </span>
          }
        />
        <Stat label={waveTitle} value={wave} align="end" />
      </StatRow>
    </>
  );
}

function ShipIcon() {
  return (
    <svg aria-hidden="true" width="18" height="20" viewBox="0 0 18 20">
      <path d="M9 1l7 18-7-4-7 4z" fill="#9D8CF5" stroke="#16233F" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
