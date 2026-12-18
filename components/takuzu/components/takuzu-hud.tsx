"use client";

import { Stat, StatRow } from "@/components/game-layout";

type TakuzuHudProps = {
  timeTitle: string;
  filledTitle: string;
  time: string;
  filled: string;
};

export function TakuzuHud({ timeTitle, filledTitle, time, filled }: TakuzuHudProps) {
  return (
    <StatRow>
      <Stat label={timeTitle} value={time} />
      <Stat label={filledTitle} value={filled} align="end" />
    </StatRow>
  );
}
