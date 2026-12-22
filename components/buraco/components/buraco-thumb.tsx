import { BuracoCard } from "@/components/buraco/components/buraco-card";

/** Miniatura do card da home: uma sequência limpa em leque. */
export function BuracoThumb() {
  return (
    <span aria-hidden="true" className="flex scale-[0.62] items-end sm:scale-100">
      {[9, 10, 11, 12].map((rank, index) => (
        <span key={rank} className="block" style={{ marginLeft: index ? -26 : 0, transform: `rotate(${(index - 1.5) * 9}deg) translateY(${Math.abs(index - 1.5) * 5}px)` }}>
          <BuracoCard card={13 + rank} width={56} />
        </span>
      ))}
    </span>
  );
}
