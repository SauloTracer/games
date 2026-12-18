import { memo } from "react";
import { ALL_FACES } from "@/components/mahjong/game/faces";
import type { MahjongFace } from "@/components/mahjong/game/types";

/** Cores dos naipes, tiradas da paleta dos outros jogos do site. */
const SUIT_COLOR = {
  dots: "#2B8FC2",
  bars: "#1F9A66",
  glyphs: "#D94C4C",
  winds: "#16233F",
} as const;
const GEM_COLORS = ["#7A55D6", "#E0A11F", "#1F9A66"];

/** Pontos 1–9 em arranjos de dado, numa área de 40x52. */
const DOT_LAYOUTS: Array<Array<[number, number]>> = [
  [[20, 26]],
  [[13, 15], [27, 37]],
  [[11, 12], [20, 26], [29, 40]],
  [[12, 15], [28, 15], [12, 37], [28, 37]],
  [[12, 13], [28, 13], [20, 26], [12, 39], [28, 39]],
  [[13, 12], [27, 12], [13, 26], [27, 26], [13, 40], [27, 40]],
  [[12, 11], [28, 11], [12, 26], [28, 26], [12, 41], [28, 41], [20, 18.5]],
  [[13, 9], [27, 9], [13, 20], [27, 20], [13, 32], [27, 32], [13, 43], [27, 43]],
  [[10, 12], [20, 12], [30, 12], [10, 26], [20, 26], [30, 26], [10, 40], [20, 40], [30, 40]],
];

function Dots({ rank }: { rank: number }) {
  const big = rank === 1;
  return (
    <g>
      {DOT_LAYOUTS[rank - 1].map(([cx, cy], index) => (
        <g key={index}>
          <circle cx={cx} cy={cy} r={big ? 11 : rank >= 8 ? 4.2 : 4.8} fill={SUIT_COLOR.dots} />
          <circle cx={cx} cy={cy} r={big ? 5 : 1.8} fill="#FFFFFF" />
        </g>
      ))}
    </g>
  );
}

function Bars({ rank }: { rank: number }) {
  // Até três barras por fileira; as fileiras ficam centradas na peça.
  const rows: number[] = [];
  let left = rank;
  while (left > 0) {
    const inRow = left === 4 ? 2 : Math.min(3, left);
    rows.push(inRow);
    left -= inRow;
  }
  const barHeight = rows.length === 1 ? 30 : rows.length === 2 ? 17 : 11;
  const gap = 3;
  const total = rows.length * barHeight + (rows.length - 1) * gap;
  let y = 26 - total / 2;
  return (
    <g fill={SUIT_COLOR.bars}>
      {rows.map((count, rowIndex) => {
        const rowY = y;
        y += barHeight + gap;
        return Array.from({ length: count }, (_, index) => {
          const x = 20 + (index - (count - 1) / 2) * 9 - 2.75;
          return <rect key={`${rowIndex}-${index}`} x={x} y={rowY} width={5.5} height={barHeight} rx={2.75} />;
        });
      })}
    </g>
  );
}

function Glyph({ rank }: { rank: number }) {
  return (
    <g>
      <circle cx={20} cy={22} r={13} fill="none" stroke={SUIT_COLOR.glyphs} strokeWidth={2.5} />
      <text
        x={20}
        y={29.5}
        textAnchor="middle"
        fontFamily="Bricolage Grotesque, sans-serif"
        fontWeight={800}
        fontSize={20}
        fill={SUIT_COLOR.glyphs}
      >
        {rank}
      </text>
      <path d="M11 43h18" stroke={SUIT_COLOR.glyphs} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** Ventos: uma seta para cada ponto cardeal (norte, leste, sul, oeste). */
function Wind({ rank }: { rank: number }) {
  const rotation = (rank - 1) * 90;
  return (
    <g transform={`rotate(${rotation} 20 26)`}>
      <circle cx={20} cy={26} r={15} fill="#EEF1F7" />
      <path d="M20 10 L29 24 H23.5 V40 H16.5 V24 H11 Z" fill={SUIT_COLOR.winds} />
    </g>
  );
}

function Gem({ rank }: { rank: number }) {
  const color = GEM_COLORS[rank - 1];
  if (rank === 1) {
    return (
      <g>
        <path d="M20 9 L33 26 L20 43 L7 26 Z" fill={color} />
        <path d="M20 9 L26 26 L20 43 L14 26 Z" fill="#FFFFFF" opacity={0.35} />
      </g>
    );
  }
  if (rank === 2) {
    const points = Array.from({ length: 10 }, (_, index) => {
      const angle = (Math.PI / 5) * index - Math.PI / 2;
      const radius = index % 2 === 0 ? 16 : 7;
      return `${20 + radius * Math.cos(angle)},${26 + radius * Math.sin(angle)}`;
    }).join(" ");
    return <polygon points={points} fill={color} />;
  }
  return (
    <g>
      <path d="M20 10 L33 18 V34 L20 42 L7 34 V18 Z" fill={color} />
      <path d="M20 17 L27 21 V31 L20 35 L13 31 V21 Z" fill="#FFFFFF" opacity={0.4} />
    </g>
  );
}

function FaceArt({ face }: { face: MahjongFace }) {
  switch (face.suit) {
    case "dots":
      return <Dots rank={face.rank} />;
    case "bars":
      return <Bars rank={face.rank} />;
    case "glyphs":
      return <Glyph rank={face.rank} />;
    case "winds":
      return <Wind rank={face.rank} />;
    default:
      return <Gem rank={face.rank} />;
  }
}

/** Desenho de uma peça (só a face), ocupando toda a área do pai. */
export const MahjongTileFace = memo(function MahjongTileFace({ face }: { face: number }) {
  return (
    <svg viewBox="0 0 40 52" className="h-full w-full" aria-hidden="true">
      <FaceArt face={ALL_FACES[face]} />
    </svg>
  );
});

/** Nome curto e acessível da peça, para leitores de tela (ex.: "pontos 3"). */
export function faceLabel(face: number, suitNames: Record<MahjongFace["suit"], string>) {
  const { suit, rank } = ALL_FACES[face];
  return `${suitNames[suit]} ${rank}`;
}
