import { SuitIcon } from "@/components/solitaire/components/playing-card";

/** Miniatura do card da home (mesmo formato das outras em components/home/game-thumbs.tsx). */
export function BlackjackThumb() {
  const card =
    "absolute flex h-[60px] w-[44px] flex-col items-center justify-center gap-0.5 rounded-lg bg-white shadow-md sm:h-[92px] sm:w-[66px] sm:gap-1";
  return (
    <span aria-hidden="true" className="relative block h-20 w-[86px] sm:h-[120px] sm:w-[128px]">
      <span className={`${card} left-0 top-2.5 -rotate-[9deg] text-ink sm:top-4`}>
        <span className="font-display text-2xl font-extrabold leading-none sm:text-4xl">A</span>
        <SuitIcon suit="spades" className="h-5 w-5 sm:h-8 sm:w-8" />
      </span>
      <span className={`${card} right-0 top-2 rotate-[9deg] text-[#D23C3C] sm:top-3`}>
        <span className="font-display text-2xl font-extrabold leading-none sm:text-4xl">K</span>
        <SuitIcon suit="hearts" className="h-5 w-5 sm:h-8 sm:w-8" />
      </span>
    </span>
  );
}
