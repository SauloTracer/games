"use client";

import { useEffect, useState } from "react";

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[27, 27], [73, 73]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[27, 27], [73, 27], [27, 73], [73, 73]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[27, 23], [73, 23], [27, 50], [73, 50], [27, 77], [73, 77]],
};

export function LudoDie({ value, rolling, color, className }: { value: number | null; rolling: boolean; color: string; className: string }) {
  const [face, setFace] = useState(1);

  useEffect(() => {
    if (!rolling) return;
    const timer = window.setInterval(() => setFace((current) => (current % 6) + 1), 70);
    return () => window.clearInterval(timer);
  }, [rolling]);

  const shown = rolling ? face : (value ?? 6);
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={`${className} ${rolling ? "motion-safe:animate-spin" : ""}`}>
      <rect x="4" y="4" width="92" height="92" rx="20" fill="#FFFFFF" stroke={color} strokeWidth="7" />
      {PIPS[shown].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="9.5" fill="#16233F" />
      ))}
    </svg>
  );
}
