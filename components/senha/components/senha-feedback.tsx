"use client";

import type { SenhaFeedback as Feedback } from "@/components/senha/game/types";

type SenhaFeedbackProps = {
  feedback: Feedback | null;
  length: number;
  label: string;
};

/**
 * Dica de uma tentativa: pinos cheios para cor e posição certas, anéis para cor certa em outro
 * lugar e pontinhos apagados para o resto. A ordem não diz qual pino é qual, como no jogo de mesa.
 */
export function SenhaFeedback({ feedback, length, label }: SenhaFeedbackProps) {
  const kinds: Array<"exact" | "partial" | "miss" | "empty"> = [];
  if (feedback) {
    for (let index = 0; index < feedback.exact; index += 1) kinds.push("exact");
    for (let index = 0; index < feedback.partial; index += 1) kinds.push("partial");
  }
  while (kinds.length < length) kinds.push(feedback ? "miss" : "empty");

  const columns = Math.ceil(length / 2);
  return (
    <span
      role={feedback ? "img" : undefined}
      aria-label={feedback ? label : undefined}
      aria-hidden={feedback ? undefined : true}
      className="grid shrink-0 gap-1"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {kinds.map((kind, index) => (
        <span
          key={index}
          className={`h-3 w-3 rounded-full sm:h-3.5 sm:w-3.5 ${
            kind === "exact"
              ? "bg-ink"
              : kind === "partial"
                ? "border-[2.5px] border-ink bg-surface"
                : kind === "miss"
                  ? "bg-line-strong"
                  : "bg-chip"
          }`}
        />
      ))}
    </span>
  );
}
