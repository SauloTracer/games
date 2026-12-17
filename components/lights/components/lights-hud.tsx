"use client";

import { Stat, StatRow } from "@/components/game-layout";

type LightsHudProps = {
  timeTitle: string;
  movesTitle: string;
  litTitle: string;
  time: string;
  moves: number;
  lit: number;
};

export function LightsHud({ timeTitle, movesTitle, litTitle, time, moves, lit }: LightsHudProps) {
  return (
    <StatRow>
      <Stat label={timeTitle} value={time} />
      <Stat label={movesTitle} value={moves} />
      <Stat label={litTitle} value={lit} align="end" />
    </StatRow>
  );
}
