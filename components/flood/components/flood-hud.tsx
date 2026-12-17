"use client";

import { Stat, StatRow } from "@/components/game-layout";

type FloodHudProps = {
  movesTitle: string;
  timeTitle: string;
  moves: number;
  moveLimit: number;
  time: string;
  progressLabel: string;
  progress: number;
};

export function FloodHud({ movesTitle, timeTitle, moves, moveLimit, time, progressLabel, progress }: FloodHudProps) {
  const percent = Math.round(progress * 100);
  const left = moveLimit - moves;
  return (
    <div className="flex flex-col gap-3">
      <StatRow>
        <Stat
          label={movesTitle}
          value={
            <>
              <span className={left <= 3 && left > 0 ? "text-slide-ink" : undefined}>{moves}</span>
              <span className="text-subtle">/{moveLimit}</span>
            </>
          }
        />
        <Stat label={timeTitle} value={time} align="end" />
      </StatRow>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.08em] text-subtle">
          <span>{progressLabel}</span>
          <span className="tabular-nums text-ink">{percent}%</span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-chip"
          role="progressbar"
          aria-label={progressLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="h-full rounded-full bg-flood transition-[width] duration-300 ease-out" style={{ width: `${percent}%` }} />
        </div>
      </div>
    </div>
  );
}
