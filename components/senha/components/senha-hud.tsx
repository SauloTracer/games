"use client";

import { Stat, StatRow } from "@/components/game-layout";

type SenhaHudProps = {
  timeTitle: string;
  attemptsTitle: string;
  time: string;
  attempts: string;
};

export function SenhaHud({ timeTitle, attemptsTitle, time, attempts }: SenhaHudProps) {
  return (
    <StatRow>
      <Stat label={timeTitle} value={time} />
      <Stat label={attemptsTitle} value={attempts} align="end" />
    </StatRow>
  );
}
