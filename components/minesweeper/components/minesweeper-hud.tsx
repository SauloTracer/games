"use client";

import { Stat, StatRow } from "@/components/game-layout";

type MinesweeperHudProps = {
  timeTitle: string;
  minesTitle: string;
  time: string;
  minesLeft: number;
};

export function MinesweeperHud({ timeTitle, minesTitle, time, minesLeft }: MinesweeperHudProps) {
  return (
    <StatRow>
      <Stat label={timeTitle} value={time} />
      <Stat label={minesTitle} value={minesLeft} align="end" />
    </StatRow>
  );
}
