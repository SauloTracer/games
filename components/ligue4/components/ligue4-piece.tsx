import type { Player } from "@/components/ligue4/game/types";

/** Classes das peças: vermelho para o jogador 1, amarelo para o jogador 2. */
export const pieceClass: Record<Player, string> = {
  1: "bg-[#E5484D] shadow-[inset_0_-4px_0_rgba(0,0,0,0.18)]",
  2: "bg-[#F5B83D] shadow-[inset_0_-4px_0_rgba(0,0,0,0.15)]",
};

export function PieceDot({ player, className = "h-4 w-4" }: { player: Player; className?: string }) {
  return <span aria-hidden="true" className={`inline-block shrink-0 rounded-full ${pieceClass[player]} ${className}`} />;
}
