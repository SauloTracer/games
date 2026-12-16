"use client";

import { Stat, StatRow } from "@/components/game-layout";

type BreakoutHudProps = {
  scoreTitle: string;
  bestTitle: string;
  levelTitle: string;
  livesTitle: string;
  score: number;
  bestScore: number;
  level: string;
  lives: number;
};

export function BreakoutHud({ scoreTitle, bestTitle, levelTitle, livesTitle, score, bestScore, level, lives }: BreakoutHudProps) {
  return (
    <div className="flex flex-col gap-3">
      <StatRow>
        <Stat label={scoreTitle} value={score} />
        <Stat label={bestTitle} value={bestScore} align="end" />
      </StatRow>
      <StatRow>
        <Stat label={levelTitle} value={level} />
        <Stat label={livesTitle} value={lives} align="end" />
      </StatRow>
    </div>
  );
}
