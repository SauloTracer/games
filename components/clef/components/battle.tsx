"use client";

import { Shield } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Enemy, Mina, PALETTES, Wall } from "@/components/clef/components/figures";
import { Staff, type NoteMark } from "@/components/clef/components/staff";
import { MAX_FLAME, type Battle } from "@/components/clef/game/engine";
import type { RegionId } from "@/components/clef/game/world";

const SPELL_COLOR = { lumen: "bg-[#FFF1D1]", lullaby: "bg-[#FBE3E8]", shield: "bg-[#DCEFF8]", thunder: "bg-[#ECE8FC]" } as const;

export function BattleView({
  battle,
  region,
  flame,
  seconds,
  narrow,
  short,
  maxWidth,
  hint,
  error,
  onBack,
}: {
  battle: Battle;
  region: RegionId;
  flame: number;
  seconds: number | null;
  narrow: boolean;
  /** Tela baixa: o desenho sai para a pauta e o teclado caberem. */
  short: boolean;
  maxWidth: number;
  hint: number[];
  /** Explicação do último erro, no lugar do aviso do golpe. */
  error: string | null;
  onBack: () => void;
}) {
  const { t } = useLanguage();
  const bare = narrow && short;
  const palette = PALETTES[region];
  const enemy = t(`clef.battle.enemies.${battle.kind}`);
  const label = (count: number) => t("clef.staffLabel").replace("{count}", String(count));
  const attackMarks = battle.attack.map((_, i): NoteMark =>
    i < battle.blocked.length ? (battle.blocked[i] ? "done" : "bad") : i === battle.attackIndex ? "next" : "idle",
  );

  return (
    <div className="flex w-full flex-col gap-2 sm:gap-3">
      <style>{`@keyframes clef-drain { from { transform: scaleX(1); } to { transform: scaleX(0); } }`}</style>
      <div className={bare ? "flex flex-row-reverse justify-between" : "relative"}>
        <svg viewBox={narrow ? "0 0 400 124" : "0 0 700 170"} aria-hidden="true" className={`h-auto w-full rounded-2xl ${bare ? "hidden" : "block"}`}>
          <rect width="700" height="170" fill={palette.ground} />
          {Array.from({ length: narrow ? 5 : 8 }, (_, i) => (
            <g key={i} transform={`translate(${i * 92 - 12} ${narrow ? -24 : -14})`} opacity="0.55">
              <Wall region={region} v={(i * 2) % 3} tint={(hex) => hex} />
            </g>
          ))}
          <rect y={narrow ? 78 : 104} width="700" height="80" fill={palette.path} />
          <g transform={narrow ? "translate(34 28) scale(1.15)" : "translate(150 46) scale(1.4)"}>
            <Mina flame={flame / MAX_FLAME} />
            {battle.shield ? <circle cx="30" cy="42" r="45" fill="#3BA7D9" fillOpacity="0.22" stroke="#3BA7D9" strokeWidth="3" /> : null}
          </g>
          <g
            key={`${battle.hp}`}
            className={battle.hp < battle.maxHp ? "animate-[clef-hit_.45s_ease-out] motion-reduce:animate-none" : ""}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <g transform={narrow ? "translate(138 8) scale(1.1)" : "translate(440 8) scale(1.55)"}>
              <Enemy kind={battle.kind} />
            </g>
          </g>
        </svg>
        <div
          className={`flex gap-x-2 gap-y-1 rounded-lg bg-white/95 px-2.5 py-1.5 ${bare ? "items-center" : "absolute right-2 top-2 flex-col sm:flex-row sm:items-center"}`}
        >
          <span className="text-[13px] font-bold text-ink">{enemy}</span>
          <span
            role="img"
            aria-label={t("clef.battle.hp").replace("{enemy}", enemy).replace("{value}", String(battle.hp)).replace("{max}", String(battle.maxHp))}
            className="flex gap-1"
          >
            {Array.from({ length: battle.maxHp }, (_, i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < battle.hp ? "bg-[#C8323F]" : "bg-line-strong"}`} />
            ))}
          </span>
        </div>
        {battle.shield ? (
          <span
            className={`inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-[13px] font-bold text-ink ${bare ? "" : "absolute bottom-2 right-2"}`}
          >
            <Shield size={15} aria-hidden="true" />
            {t("clef.battle.shielded")}
          </span>
        ) : null}
      </div>

      <div className="flex min-h-[44px] items-center justify-between gap-3">
        <p role="status" className="text-[15px] font-semibold leading-snug text-ink">
          {error ? (
            <span className="text-[#A3222E]">{error} </span>
          ) : battle.last ? (
            <span className="text-muted">{t(`clef.battle.last.${battle.last}`)} </span>
          ) : null}
          {t(battle.phase === "cast" ? "clef.battle.cast" : "clef.battle.defend")}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 shrink-0 rounded-xl border border-line-strong px-3 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("clef.battle.back")}
        </button>
      </div>

      {battle.phase === "cast" ? (
        <ul
          className={`grid gap-2 ${narrow ? "" : battle.spells.length === 1 ? "mx-auto w-full max-w-[420px]" : battle.spells.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}
        >
          {battle.spells.map((spell) => {
            const active = battle.active === spell.id;
            const waiting = battle.active !== null && !active;
            return (
              <li
                key={spell.id}
                className={`flex items-center gap-2 rounded-2xl border-2 px-2.5 py-1 transition ${narrow ? "" : "flex-col"} ${SPELL_COLOR[spell.id]} ${
                  active ? "border-ink" : "border-transparent"
                } ${waiting ? "opacity-40" : ""}`}
              >
                <span className={`flex shrink-0 flex-col ${narrow ? "w-[92px]" : "items-center pt-1 text-center"}`}>
                  <span className="font-display text-base font-extrabold leading-tight text-ink">{t(`clef.battle.spells.${spell.id}`)}</span>
                  <span className="text-xs leading-tight text-ink/75">{t(`clef.battle.effects.${spell.id}`)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <Staff
                    phrase={{ notes: spell.notes }}
                    index={active ? battle.index : !battle.active && hint.includes(spell.notes[0].midi) ? 0 : -1}
                    scale={narrow ? 1.02 : 1.15}
                    label={label(spell.notes.length)}
                  />
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-[#FDECEC] p-3">
          <Staff phrase={{ notes: battle.attack }} marks={attackMarks} scale={1.45} maxWidth={maxWidth} label={label(battle.attack.length)} />
          {seconds !== null ? (
            <div aria-hidden="true" className="h-2.5 w-full max-w-[420px] overflow-hidden rounded-full bg-white">
              <div key={battle.turn} className="h-full origin-left bg-[#C8323F]" style={{ animation: `clef-drain ${seconds}s linear forwards` }} />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
