"use client";

import { SenhaFeedback } from "@/components/senha/components/senha-feedback";
import { SenhaPeg } from "@/components/senha/components/senha-peg";
import type { SenhaAttempt, SenhaLevel, SenhaPeg as PegValue } from "@/components/senha/game/types";

type SenhaBoardProps = {
  level: SenhaLevel;
  attempts: SenhaAttempt[];
  current: PegValue[];
  cursor: number;
  secret: number[];
  revealed: boolean;
  showNumbers: boolean;
  active: boolean;
  onSelectSlot: (index: number) => void;
  secretLabel: string;
  attemptLabel: (row: number) => string;
  slotLabel: (index: number, value: PegValue) => string;
  feedbackLabel: (exact: number, partial: number) => string;
  colorName: (color: number) => string;
};

export function SenhaBoard({
  level,
  attempts,
  current,
  cursor,
  secret,
  revealed,
  showNumbers,
  active,
  onSelectSlot,
  secretLabel,
  attemptLabel,
  slotLabel,
  feedbackLabel,
  colorName,
}: SenhaBoardProps) {
  const rows = Array.from({ length: level.maxAttempts }, (_, index) => index);
  const currentRow = active ? attempts.length : -1;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center justify-between gap-3 rounded-xl bg-ink px-3 py-2.5 sm:px-4">
        <span className="text-xs font-bold uppercase tracking-[0.08em] text-white/80">{secretLabel}</span>
        <span
          className="flex gap-1.5 sm:gap-2"
          role="img"
          aria-label={revealed ? `${secretLabel}: ${secret.map(colorName).join(", ")}` : secretLabel}
        >
          {(secret.length ? secret : new Array<number>(level.length).fill(0)).map((value, index) => (
            <SenhaPeg key={index} value={value} showNumber={showNumbers} hidden={!revealed} />
          ))}
        </span>
      </div>

      <ol className="flex flex-col gap-1.5">
        {rows.map((row) => {
          const attempt = attempts[row];
          const isCurrent = row === currentRow;
          const pegs: PegValue[] = attempt ? attempt.guess : isCurrent ? current : new Array<PegValue>(level.length).fill(null);
          return (
            <li
              key={row}
              aria-label={attemptLabel(row + 1)}
              aria-current={isCurrent ? "step" : undefined}
              className={`flex items-center gap-2 rounded-xl px-2 py-1.5 sm:gap-3 sm:px-3 ${
                isCurrent ? "bg-senha-soft" : attempt ? "bg-surface" : "bg-surface opacity-60"
              }`}
            >
              <span className="w-5 shrink-0 text-right text-xs font-bold tabular-nums text-subtle">{row + 1}</span>
              <span className="flex flex-1 justify-center gap-1.5 sm:gap-2.5">
                {pegs.map((value, index) =>
                  isCurrent ? (
                    <button
                      key={index}
                      type="button"
                      onClick={() => onSelectSlot(index)}
                      aria-label={slotLabel(index + 1, value)}
                      aria-pressed={index === cursor}
                      className="rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      <SenhaPeg value={value} showNumber={showNumbers} selected={index === cursor} />
                    </button>
                  ) : (
                    <span key={index} title={value === null ? undefined : colorName(value)}>
                      <SenhaPeg value={value} showNumber={showNumbers} />
                    </span>
                  ),
                )}
              </span>
              <SenhaFeedback
                feedback={attempt?.feedback ?? null}
                length={level.length}
                label={attempt ? feedbackLabel(attempt.feedback.exact, attempt.feedback.partial) : ""}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
