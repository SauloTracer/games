import { FLEET, isSunk } from "@/components/naval/game/engine";
import type { Sea, ShipId } from "@/components/naval/game/types";

/** Resumo da frota: um bloquinho por casa de cada navio; os afundados ficam riscados. */
export function FleetRow({ sea, shipName, sunkLabel }: { sea: Sea; shipName: (id: ShipId) => string; sunkLabel: string }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
      {FLEET.map(({ id, size }) => {
        const ship = sea.ships.find((item) => item.id === id);
        const sunk = ship ? isSunk(ship, sea.shots) : false;
        const label = sunk ? `${shipName(id)} (${sunkLabel})` : shipName(id);
        return (
          <li key={id} title={label} className="relative flex gap-[2px]">
            <span className="sr-only">{label}</span>
            {Array.from({ length: size }, (_, i) => (
              <span key={i} aria-hidden="true" className={`block h-2 w-2 rounded-[2px] ${sunk ? "bg-[#E5384F]/40" : "bg-naval"}`} />
            ))}
            {sunk ? <span aria-hidden="true" className="absolute -inset-x-0.5 top-1/2 h-[2px] -translate-y-1/2 bg-[#B3203A]" /> : null}
          </li>
        );
      })}
    </ul>
  );
}
