"use client";

import { Stat, StatRow } from "@/components/game-layout";

type MemoryHudProps = {
  timeTitle: string;
  movesTitle: string;
  time: string;
  moves: number;
};

export function MemoryHud({ timeTitle, movesTitle, time, moves }: MemoryHudProps) {
  return (
    <StatRow>
      <Stat label={timeTitle} value={time} />
      <Stat label={movesTitle} value={moves} align="end" />
    </StatRow>
  );
}
