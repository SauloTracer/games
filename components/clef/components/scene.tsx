"use client";

import { Diapa, Enemy, faded, Mina, PALETTES, TileArt, Wall } from "@/components/clef/components/figures";
import { NoteCard } from "@/components/clef/components/staff";
import { cellKey, MAX_FLAME, type Run } from "@/components/clef/game/engine";
import { getLevel, type EnemyKind } from "@/components/clef/game/world";

const OBSTACLES = "DBMCX";
/** Quantas casas de cenário existem além da borda do mapa, para a câmera nunca ver o vazio. */
const MARGIN = 4;

function enemyAt(run: Run, key: string, tile: string): EnemyKind {
  if (tile === "X") return "silence";
  const level = getLevel(run.levelId);
  const cells: string[] = [];
  level.map.forEach((row, y) => [...row].forEach((value, x) => value === "C" && cells.push(`${x},${y}`)));
  // O desenho antecipa quem vai aparecer: a próxima criatura da lista da fase.
  const beaten = cells.filter((cell) => run.cleared[cell]).length;
  return key && level.enemies.length ? level.enemies[beaten % level.enemies.length] : "blot";
}

/** O mapa visto de perto: a câmera segue Mina e cada caminho vizinho mostra a sua nota. */
export function Scene({ run, narrow, short, label }: { run: Run; narrow: boolean; short: boolean; label: string }) {
  const level = getLevel(run.levelId);
  const palette = PALETTES[level.region];
  const width = narrow ? 410 : 700;
  const height = narrow ? (short ? 316 : 400) : 420;
  const [px, py] = run.pos;
  const columns = level.map[0].length;
  const won = run.mode === "won" || (run.mode === "talk" && run.talk?.kind === "ending");

  const isLit = (x: number, y: number) => {
    if (won) return true;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (run.visited[`${x + dx},${y + dy}`]) return true;
      }
    }
    return false;
  };

  const cells: React.ReactNode[] = [];
  const spanX = Math.ceil(width / 200) + 1;
  const spanY = Math.ceil(height / 200) + 1;
  for (let y = Math.max(-MARGIN, py - spanY); y <= Math.min(level.map.length + MARGIN, py + spanY); y++) {
    for (let x = Math.max(-MARGIN, px - spanX); x <= Math.min(columns + MARGIN, px + spanX); x++) {
      const tile = level.map[y]?.[x] ?? "#";
      const key = cellKey([x, y]);
      const lit = isLit(x, y);
      const tint = lit ? (hex: string) => hex : faded;
      const open = Boolean(run.cleared[key]);
      const variant = Math.abs(x * 7 + y * 13 + x * y * 3) % 3;
      cells.push(
        <g key={key} transform={`translate(${x * 100} ${y * 100})`}>
          {tile === "#" ? (
            <Wall region={level.region} v={variant} tint={tint} />
          ) : (
            <>
              <rect x="-3" y="-3" width="106" height="106" rx="18" fill={tint(palette.edge)} />
              <rect x="4" y="4" width="92" height="92" rx="14" fill={tint(palette.path)} />
              <TileArt tile={tile} open={open} tint={tint} />
              {(tile === "C" || tile === "X") && !open ? <Enemy kind={enemyAt(run, key, tile)} /> : null}
            </>
          )}
        </g>,
      );
    }
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="block h-auto w-full rounded-2xl">
      <rect width={width} height={height} fill={won || run.flame > 0 ? palette.ground : faded(palette.ground)} />
      <g
        style={{ transform: `translate(${width / 2 - px * 100 - 50}px, ${height / 2 - py * 100 - 50}px)` }}
        className="transition-transform duration-300 ease-out motion-reduce:transition-none"
      >
        {cells}
        {run.mode === "walk"
          ? run.steps.map(({ dir, to, note }) => {
              const tile = level.map[to[1]][to[0]];
              const closed = OBSTACLES.includes(tile) && !run.cleared[cellKey(to)];
              const special = closed || ((tile === "N" || tile === "P") && !run.cleared[cellKey(to)]) || tile === "E" || tile === "F";
              // A placa se afasta um pouco de Mina para o caminho continuar visível.
              const ox = dir === "left" ? -6 : dir === "right" ? 6 : 0;
              const oy = dir === "up" ? -6 : dir === "down" ? 6 : 0;
              return (
                <g key={dir} transform={`translate(${to[0] * 100 + 4 + ox} ${to[1] * 100 + 6 + oy})`}>
                  <NoteCard note={note} lit={run.hint.includes(note.midi)} />
                  {special ? (
                    <g transform="translate(66 -16) scale(.42)">
                      <circle cx="50" cy="50" r="56" fill="#fff" stroke="#16233F" strokeWidth="5" />
                      <g transform="translate(14 12) scale(.72)">
                        <TileArt tile={tile} open={false} tint={(hex) => hex} />
                        {tile === "C" || tile === "X" ? <Enemy kind={enemyAt(run, cellKey(to), tile)} /> : null}
                      </g>
                    </g>
                  ) : null}
                </g>
              );
            })
          : null}
      </g>
      <g transform={`translate(${width / 2 - 33} ${height / 2 - 46}) scale(1.1)`}>
        <Mina flame={run.flame / MAX_FLAME} />
        <g transform="translate(4 2)">
          <g className="animate-[clef-hover_2.4s_ease-in-out_infinite] motion-reduce:animate-none">
            <Diapa />
          </g>
        </g>
      </g>
    </svg>
  );
}
