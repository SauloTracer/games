import type { EnemyKind, RegionId } from "@/components/clef/game/world";

const INK = "#16233F";

/** Cor sem vida: o mesmo brilho, quase sem matiz. É como Pentária fica onde o Silêncio passou. */
export function faded(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  const r = value >> 16;
  const g = (value >> 8) & 255;
  const b = value & 255;
  const gray = 0.3 * r + 0.59 * g + 0.11 * b;
  const mix = (channel: number, tint: number) => Math.round((channel * 0.1 + gray * 0.9) * 0.72 + tint * 0.28);
  return `rgb(${mix(r, 196)} ${mix(g, 200)} ${mix(b, 212)})`;
}

export type Palette = { ground: string; path: string; edge: string; a: string; b: string; c: string; d: string };

export const PALETTES: Record<RegionId, Palette> = {
  village: { ground: "#8CCB8A", path: "#F4DFB0", edge: "#D9B676", a: "#E9785B", b: "#FFF3DA", c: "#5C7FC4", d: "#F7C64B" },
  forest: { ground: "#4E9E6B", path: "#CFE3A4", edge: "#9CBF6C", a: "#2F7D55", b: "#7A5237", c: "#66B77A", d: "#F2A65A" },
  mine: { ground: "#4B3F72", path: "#B9A7D9", edge: "#8C78B8", a: "#6A5A9C", b: "#372D57", c: "#4FD1D9", d: "#F08FC0" },
  peaks: { ground: "#A9D3EE", path: "#FFFFFF", edge: "#C4DDF0", a: "#6C8FB8", b: "#FFFFFF", c: "#48698F", d: "#F29E9E" },
  tower: { ground: "#8A5A6B", path: "#F0D3B8", edge: "#CF9F86", a: "#B4636B", b: "#6E3F52", c: "#F3B63F", d: "#3FA6A0" },
  hall: { ground: "#2C2350", path: "#D8B46A", edge: "#A98344", a: "#A32D45", b: "#6F1B33", c: "#F0CE82", d: "#57468F" },
};

/** Cada casa de parede, em 100 × 100. `v` varia o desenho para o cenário não parecer carimbado. */
export function Wall({ region, v, tint }: { region: RegionId; v: number; tint: (hex: string) => string }) {
  const p = PALETTES[region];
  const a = tint(p.a);
  const b = tint(p.b);
  const c = tint(p.c);
  const d = tint(p.d);
  if (region === "village") {
    if (v === 0) {
      return (
        <g>
          <ellipse cx="50" cy="88" rx="38" ry="7" fill={INK} fillOpacity="0.14" />
          <rect x="20" y="44" width="60" height="44" rx="3" fill={b} />
          <path d="M12 48L50 14L88 48z" fill={a} strokeLinejoin="round" stroke={a} strokeWidth="5" />
          <rect x="42" y="62" width="16" height="26" rx="8" fill={c} />
          <rect x="26" y="56" width="11" height="12" rx="2" fill={d} />
          <rect x="63" y="56" width="11" height="12" rx="2" fill={d} />
        </g>
      );
    }
    if (v === 1) {
      return (
        <g>
          <ellipse cx="50" cy="84" rx="30" ry="6" fill={INK} fillOpacity="0.14" />
          <rect x="45" y="58" width="10" height="26" rx="3" fill={tint("#8A6242")} />
          <circle cx="50" cy="42" r="27" fill={tint("#5DB06B")} />
          <circle cx="40" cy="35" r="5" fill={a} />
          <circle cx="60" cy="46" r="5" fill={a} />
          <circle cx="56" cy="28" r="4" fill={a} />
        </g>
      );
    }
    return (
      <g>
        <g fill={tint("#6FBA72")}>
          <circle cx="28" cy="66" r="15" />
          <circle cx="50" cy="60" r="19" />
          <circle cx="72" cy="67" r="14" />
        </g>
        <g fill={d}>
          <circle cx="36" cy="62" r="4" />
          <circle cx="58" cy="54" r="4" />
          <circle cx="70" cy="66" r="4" />
        </g>
      </g>
    );
  }
  if (region === "forest") {
    return v === 2 ? (
      <g>
        <ellipse cx="52" cy="82" rx="26" ry="6" fill={INK} fillOpacity="0.14" />
        <rect x="44" y="52" width="13" height="30" rx="5" fill={tint("#F6E7C8")} />
        <path d="M22 56Q26 24 51 24T80 56Q51 66 22 56z" fill={d} />
        <circle cx="42" cy="42" r="5" fill={tint("#FFF3DA")} />
        <circle cx="62" cy="38" r="4" fill={tint("#FFF3DA")} />
      </g>
    ) : (
      <g transform={v === 1 ? "translate(8 6) scale(.9)" : undefined}>
        <ellipse cx="50" cy="92" rx="32" ry="6" fill={INK} fillOpacity="0.16" />
        <rect x="43" y="68" width="14" height="25" rx="3" fill={b} />
        <path d="M50 -8L82 42H18z" fill={v === 1 ? c : a} />
        <path d="M50 18L90 76H10z" fill={v === 1 ? a : c} />
      </g>
    );
  }
  if (region === "mine") {
    return v === 0 ? (
      <g>
        <path d="M8 88L18 46L40 26L66 32L90 60L94 88z" fill={a} />
        <path d="M40 26L48 58L18 46zM66 32L48 58L90 60z" fill={b} fillOpacity="0.45" />
      </g>
    ) : (
      <g>
        <path d="M6 90L20 66H82L96 90z" fill={a} />
        <path d="M34 76L28 38L40 20L52 38L48 76z" fill={v === 1 ? c : d} />
        <path d="M40 20L42 76H48L52 38z" fill="#fff" fillOpacity="0.35" />
        <path d="M56 78L60 50L70 38L79 52L74 78z" fill={v === 1 ? d : c} />
        <path d="M70 38L68 78H74L79 52z" fill="#fff" fillOpacity="0.3" />
      </g>
    );
  }
  if (region === "peaks") {
    return v === 2 ? (
      <g fill={b} fillOpacity="0.95">
        <circle cx="30" cy="62" r="17" />
        <circle cx="52" cy="52" r="22" />
        <circle cx="74" cy="63" r="16" />
        <rect x="16" y="62" width="74" height="17" rx="8" />
      </g>
    ) : (
      <g>
        <path d={v === 0 ? "M2 94L48 4L98 94z" : "M6 94L36 30L58 62L70 42L96 94z"} fill={a} />
        <path d={v === 0 ? "M48 4L98 94H56z" : "M36 30L58 62L50 94H40zM70 42L96 94H74z"} fill={c} />
        <path d={v === 0 ? "M48 4L32 36L42 30L50 40L58 30L66 36z" : "M36 30L26 51L35 46L42 54L48 47z"} fill={b} />
      </g>
    );
  }
  if (region === "tower") {
    return v === 1 ? (
      <g>
        <rect x="3" y="3" width="94" height="94" rx="4" fill={b} />
        <path d="M26 90V42a24 24 0 0 1 48 0V90z" fill={c} />
        <path d="M26 90V42a24 24 0 0 1 24-24V90z" fill={d} />
        <path d="M50 18V90M26 56H74" stroke={b} strokeWidth="5" />
        <circle cx="50" cy="46" r="9" fill={a} />
      </g>
    ) : (
      <g>
        <rect x="3" y="3" width="94" height="94" rx="4" fill={b} />
        <g fill={a}>
          <rect x="8" y="9" width="40" height="22" rx="3" />
          <rect x="53" y="9" width="39" height="22" rx="3" />
          <rect x="8" y="37" width="18" height="22" rx="3" />
          <rect x="31" y="37" width="40" height="22" rx="3" />
          <rect x="76" y="37" width="16" height="22" rx="3" />
          <rect x="8" y="65" width="40" height="24" rx="3" />
          <rect x="53" y="65" width="39" height="24" rx="3" />
        </g>
      </g>
    );
  }
  return v === 0 ? (
    <g>
      <rect x="2" y="0" width="96" height="98" fill={b} />
      <path d="M8 0H26Q28 50 20 96H6zM38 0H60Q64 50 58 96H40zM72 0H92L96 96H76z" fill={a} />
      <path d="M0 0H100V12Q88 24 75 12Q62 24 50 12Q38 24 25 12Q12 24 0 12z" fill={c} />
    </g>
  ) : (
    <g>
      <rect x="18" y="20" width="64" height="48" rx="14" fill={a} />
      <rect x="26" y="28" width="48" height="32" rx="9" fill={b} />
      <rect x="12" y="54" width="76" height="28" rx="9" fill={a} />
      <rect x="10" y="46" width="13" height="40" rx="6" fill={c} />
      <rect x="77" y="46" width="13" height="40" rx="6" fill={c} />
    </g>
  );
}

/** Mina, aprendiz de copista, com a lanterna. Cabe em 60 × 80, pés em y = 78. */
export function Mina({ flame = 1 }: { flame?: number }) {
  return (
    <g>
      <ellipse cx="30" cy="77" rx="19" ry="4.5" fill={INK} fillOpacity="0.22" />
      <path d="M22 62V76M37 62V76" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M30 30Q48 36 50 68Q30 76 10 68Q12 36 30 30z" fill="#C73E54" />
      <path d="M30 32L36 70Q30 72 24 70z" fill="#FFF3DA" />
      <path d="M26.5 44h7M26 52h8M25.5 60h9" stroke={INK} strokeOpacity="0.55" strokeWidth="1.6" />
      <circle cx="30" cy="20" r="15" fill="#4A2B22" />
      <path d="M14 20Q9 34 14 40Q20 36 20 26zM46 20Q51 34 46 40Q40 36 40 26z" fill="#4A2B22" />
      <ellipse cx="30" cy="23" rx="11" ry="11.5" fill="#D9A07A" />
      <path d="M18 21Q20 8 32 9Q42 11 42 21Q36 17 32 14Q26 20 18 21z" fill="#4A2B22" />
      <circle cx="26" cy="24" r="1.8" fill={INK} />
      <circle cx="35" cy="24" r="1.8" fill={INK} />
      <path d="M27 29.5Q30.5 32 34 29.5" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M20 9Q29 1 41 9L39 13Q29 7 21 13z" fill="#2B4C8C" />
      <g>
        <circle cx="54" cy="55" r={7 + flame * 7} fill="#F5B83D" fillOpacity="0.3" />
        <path d="M46 44Q51 40 54 47" stroke={INK} strokeWidth="2" fill="none" />
        <rect x="49" y="47" width="10" height="14" rx="3" fill={INK} />
        <rect x="51" y="50" width="6" height="8" rx="2" fill={flame > 0.2 ? "#FFD76A" : "#8A93A6"} />
      </g>
    </g>
  );
}

/** Diapa, a vaga-lume com corpo de diapasão. Centro em 0,0. */
export function Diapa() {
  return (
    <g>
      <circle r="17" fill="#FFD76A" fillOpacity="0.35" />
      <ellipse cx="-8" cy="-5" rx="8" ry="4" transform="rotate(28 -8 -5)" fill="#fff" fillOpacity="0.9" />
      <ellipse cx="8" cy="-5" rx="8" ry="4" transform="rotate(-28 8 -5)" fill="#fff" fillOpacity="0.9" />
      <circle r="6.5" fill="#FFC93C" stroke={INK} strokeWidth="1.5" />
      <circle cx="-2.2" cy="-1" r="1.1" fill={INK} />
      <circle cx="2.2" cy="-1" r="1.1" fill={INK} />
      <path d="M-4 -6V-13M4 -6V-13" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

/** Criaturas do Silêncio, em 100 × 100. */
export function Enemy({ kind }: { kind: EnemyKind }) {
  if (kind === "blot") {
    return (
      <g>
        <ellipse cx="50" cy="90" rx="34" ry="6" fill={INK} fillOpacity="0.2" />
        <path d="M18 62Q10 34 34 26Q44 8 62 20Q90 24 84 50Q98 74 74 82Q66 94 50 86Q30 94 26 80Q10 78 18 62z" fill="#2A2F45" />
        <circle cx="88" cy="24" r="6" fill="#2A2F45" />
        <circle cx="12" cy="40" r="4.5" fill="#2A2F45" />
        <ellipse cx="39" cy="48" rx="8" ry="10" fill="#fff" />
        <ellipse cx="62" cy="48" rx="8" ry="10" fill="#fff" />
        <circle cx="37" cy="50" r="4" fill={INK} />
        <circle cx="60" cy="50" r="4" fill={INK} />
        <path d="M40 68Q50 62 61 68" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  if (kind === "echo") {
    return (
      <g>
        <ellipse cx="50" cy="92" rx="26" ry="5" fill={INK} fillOpacity="0.2" />
        <g fill="none" stroke="#7C88B8" strokeWidth="4" strokeLinecap="round">
          <path d="M14 28Q4 48 14 70" strokeOpacity="0.5" />
          <path d="M86 28Q96 48 86 70" strokeOpacity="0.5" />
        </g>
        <path d="M24 84V44a26 26 0 0 1 52 0V84L67 76L58 86L50 76L41 86L33 76z" fill="#5E6BA3" />
        <path d="M24 84V44a26 26 0 0 1 26-26V76L41 86L33 76z" fill="#7C88B8" />
        <ellipse cx="41" cy="45" rx="5" ry="8" fill={INK} />
        <ellipse cx="60" cy="45" rx="5" ry="8" fill={INK} />
        <ellipse cx="50" cy="63" rx="7" ry="8" fill={INK} />
      </g>
    );
  }
  if (kind === "creak") {
    return (
      <g>
        <ellipse cx="50" cy="92" rx="34" ry="5" fill={INK} fillOpacity="0.2" />
        <path d="M30 76L22 92M44 80L42 93M58 80L60 93M71 76L79 92" stroke="#5B3A2A" strokeWidth="7" strokeLinecap="round" />
        <path d="M14 58L22 30L34 42L42 18L54 38L68 16L72 42L88 34L86 62L76 82H26z" fill="#9A5B3C" strokeLinejoin="round" />
        <path d="M24 62H78M28 72H74" stroke="#5B3A2A" strokeWidth="3" />
        <path d="M34 46L46 52M68 46L56 52" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx="42" cy="56" r="4.5" fill="#FFD76A" />
        <circle cx="61" cy="56" r="4.5" fill="#FFD76A" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx="50" cy="95" rx="38" ry="5" fill={INK} fillOpacity="0.3" />
      <path d="M50 2Q84 8 86 50Q88 80 96 96Q50 84 4 96Q12 80 14 50Q16 8 50 2z" fill="#F7F7FB" stroke="#B8C0D8" strokeWidth="2" />
      <path d="M50 14Q70 18 71 44Q71 62 50 66Q29 62 29 44Q30 18 50 14z" fill="#16203A" />
      <circle cx="41" cy="40" r="3.6" fill="#fff" />
      <circle cx="59" cy="40" r="3.6" fill="#fff" />
      <g stroke="#B8C0D8" strokeWidth="1.5" fill="none">
        <path d="M17 72Q50 62 83 72M15 78Q50 68 85 78M13 84Q50 74 87 84" />
      </g>
    </g>
  );
}

/** O que há em cada casa especial, em 100 × 100. */
export function TileArt({ tile, open, tint }: { tile: string; open: boolean; tint: (hex: string) => string }) {
  if (tile === "D") {
    return (
      <g>
        <path d="M10 94V40a40 36 0 0 1 80 0V94z" fill={tint("#6B4A34")} />
        {open ? (
          <path d="M22 94V42a28 26 0 0 1 56 0V94z" fill="#FFF1D1" />
        ) : (
          <>
            <path d="M20 94V42a30 27 0 0 1 60 0V94z" fill={tint("#C98B4E")} />
            <path d="M24 46H76M22 55H78M22 64H78M22 73H78M22 82H78" stroke={INK} strokeOpacity="0.5" strokeWidth="2" />
            <circle cx="50" cy="64" r="13" fill="#F5B83D" stroke={INK} strokeWidth="2.5" />
            <path d="M50 58a4 4 0 0 1 2 7l2 7h-8l2-7a4 4 0 0 1 2-7z" fill={INK} />
          </>
        )}
      </g>
    );
  }
  if (tile === "B") {
    return (
      <g>
        <rect width="100" height="100" fill={tint("#2F6FA8")} />
        <path d="M6 30q11-8 22 0t22 0t22 0t22 0M6 74q11-8 22 0t22 0t22 0t22 0" stroke="#fff" strokeOpacity="0.45" strokeWidth="4" fill="none" />
        {open ? (
          <g fill={tint("#C98B4E")} stroke={INK} strokeOpacity="0.35" strokeWidth="2">
            {[2, 22, 42, 62, 82].map((x) => (
              <rect key={x} x={x} y="16" width="16" height="68" rx="3" />
            ))}
          </g>
        ) : (
          <g fill={tint("#C98B4E")}>
            <rect x="-2" y="18" width="13" height="64" rx="3" />
            <rect x="89" y="18" width="13" height="64" rx="3" />
          </g>
        )}
      </g>
    );
  }
  if (tile === "M") {
    return (
      <g transform="translate(50 50)" fill={open ? tint("#F5B83D") : tint("#8A93A6")} opacity={open ? 0.45 : 1}>
        {[0, 45, 90, 135].map((angle) => (
          <rect key={angle} x="-8" y="-42" width="16" height="84" rx="4" transform={`rotate(${angle})`} />
        ))}
        <circle r="31" />
        <circle r="19" fill="#fff" />
        <path d="M0 -13V0L9 6" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  if (tile === "F") {
    return (
      <g>
        <path d="M24 78L76 62M24 62L76 78" stroke="#6B4A34" strokeWidth="10" strokeLinecap="round" />
        <path d="M50 14Q76 42 66 60Q60 70 50 70Q40 70 34 60Q28 44 42 36Q46 30 50 14z" fill="#F0703C" />
        <path d="M51 38Q62 52 57 62Q50 69 43 61Q40 52 47 48z" fill="#FFD76A" />
      </g>
    );
  }
  if (tile === "N" && !open) {
    return (
      <g>
        <ellipse cx="50" cy="86" rx="20" ry="5" fill={INK} fillOpacity="0.2" />
        <path d="M50 40Q72 46 72 84H28Q28 46 50 40z" fill="#3F7F8C" />
        <circle cx="50" cy="32" r="15" fill="#B97F5A" />
        <path d="M34 30Q36 12 52 13Q68 16 66 32Q58 22 50 22Q40 22 34 30z" fill="#E6E8F0" />
        <circle cx="45" cy="33" r="2" fill={INK} />
        <circle cx="56" cy="33" r="2" fill={INK} />
        <path d="M66 4h26q4 0 4 4v14q0 4-4 4H80l-8 8v-8h-6q-4 0-4-4V8q0-4 4-4z" fill="#fff" stroke={INK} strokeWidth="2" />
        <circle cx="72" cy="15" r="2" fill={INK} />
        <circle cx="79" cy="15" r="2" fill={INK} />
        <circle cx="86" cy="15" r="2" fill={INK} />
      </g>
    );
  }
  if (tile === "P" && !open) {
    return (
      <g transform="rotate(-10 50 50)">
        <circle cx="50" cy="50" r="40" fill="#FFD76A" fillOpacity="0.35" />
        <rect x="28" y="20" width="44" height="58" rx="4" fill="#fff" stroke={INK} strokeWidth="2.5" />
        <path d="M34 34H66M34 40H66M34 46H66M34 58H66M34 64H66" stroke={INK} strokeOpacity="0.5" strokeWidth="1.6" />
        <circle cx="44" cy="44" r="4" fill={INK} />
        <circle cx="57" cy="36" r="4" fill={INK} />
      </g>
    );
  }
  if (tile === "E") {
    return (
      <g>
        <ellipse cx="50" cy="52" rx="38" ry="44" fill="#F5B83D" fillOpacity="0.35" />
        <ellipse cx="50" cy="52" rx="28" ry="36" fill="#FFF1D1" stroke="#F5B83D" strokeWidth="6" />
        <ellipse cx="44" cy="67" rx="9" ry="6.5" transform="rotate(-20 44 67)" fill={INK} />
        <path d="M52 64V30Q60 38 63 48" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>
    );
  }
  return null;
}
