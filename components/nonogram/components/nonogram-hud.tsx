"use client";

import { Stat, StatRow } from "@/components/game-layout";

type NonogramHudProps = {
  timeTitle: string;
  hintsTitle: string;
  time: string;
  hints: number;
};

export function NonogramHud({ timeTitle, hintsTitle, time, hints }: NonogramHudProps) {
  return (
    <StatRow>
      <Stat label={timeTitle} value={time} />
      <Stat label={hintsTitle} value={hints} align="end" />
    </StatRow>
  );
}
