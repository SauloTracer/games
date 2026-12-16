"use client";

import { Stat, StatRow } from "@/components/game-layout";

type PaddleHudProps = {
  leftName: string;
  rightName: string;
  left: number;
  right: number;
};

/** Placar da partida: cada lado com a cor da sua raquete. */
export function PaddleHud({ leftName, rightName, left, right }: PaddleHudProps) {
  return (
    <StatRow>
      <Stat
        label={leftName}
        value={
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-[#FF8FC0]" />
            {left}
          </span>
        }
      />
      <Stat
        label={rightName}
        value={
          <span className="inline-flex items-center gap-2">
            {right}
            <span aria-hidden="true" className="h-6 w-1.5 rounded-full bg-[#F5C842]" />
          </span>
        }
        align="end"
      />
    </StatRow>
  );
}
