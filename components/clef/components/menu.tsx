"use client";

import { BookOpen, Lock, Music, Settings } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Diapa, faded, Mina, PALETTES, Wall } from "@/components/clef/components/figures";
import { GLYPHS } from "@/components/clef/game/glyphs";
import { LEVEL_IDS, REGIONS, type LevelId, type RegionId } from "@/components/clef/game/world";
import type { ClefGameState } from "@/components/clef/hooks/use-clef-game";

export function PanelHead({ title, back, onBack }: { title: string; back: string; onBack: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
      <button
        type="button"
        onClick={onBack}
        className="min-h-11 shrink-0 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
      >
        {back}
      </button>
    </div>
  );
}

export function Stars({ count, size = 14 }: { count: number; size?: number }) {
  return (
    <span aria-hidden="true" className="inline-flex gap-0.5">
      {[1, 2, 3].map((value) => (
        <svg key={value} viewBox="0 0 24 24" width={size} height={size}>
          <path
            d="M12 2.5l2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.900z"
            fill={value <= count ? "#F5B83D" : "#D5DAE5"}
          />
        </svg>
      ))}
    </span>
  );
}

/** A abertura: metade do reino ainda em cinza, metade com a cor de volta. */
function Banner() {
  const regions: RegionId[] = ["peaks", "village", "forest", "tower", "forest", "mine"];
  // O vão do meio é de Mina.
  const places = [-8, 82, 176, 384, 468, 552];
  return (
    <svg viewBox="0 0 640 210" aria-hidden="true" className="block h-auto w-full rounded-2xl">
      <rect width="640" height="210" fill="#1B2A55" />
      <circle cx="120" cy="52" r="26" fill="#FFF1D1" />
      <g fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2">
        {[0, 13, 26, 39, 52].map((y) => (
          <path key={y} d={`M0 ${70 + y}C160 ${10 + y} 300 ${120 + y} 640 ${36 + y}`} />
        ))}
      </g>
      <path d={GLYPHS.gClef} transform="translate(212 62) scale(1.25)" fill="#F5B83D" />
      <g fill="#FFFFFF">
        <ellipse cx="330" cy="94" rx="9" ry="6.500" transform="rotate(-22 330 94)" />
        <path d="M337 92V50h2.500v42z" />
        <ellipse cx="410" cy="88" rx="9" ry="6.500" transform="rotate(-22 410 88)" />
        <path d="M417 86V44h2.500v42z" />
      </g>
      <g fill="#FFFFFF" fillOpacity="0.35">
        <ellipse cx="490" cy="66" rx="9" ry="6.500" transform="rotate(-22 490 66)" />
        <path d="M497 64V22h2.500v42z" />
        <ellipse cx="570" cy="74" rx="9" ry="6.500" transform="rotate(-22 570 74)" />
      </g>
      <path d="M0 176Q160 150 330 170T640 160V210H0z" fill="#4E9E6B" />
      <path d="M352 171Q480 176 640 160V210H352z" fill="#9AA3B8" />
      {regions.map((region, i) => (
        <g key={i} transform={`translate(${places[i]} ${i % 2 ? 92 : 84})`}>
          <Wall region={region} v={region === "mine" ? 1 : 0} tint={i < 3 ? (hex) => hex : faded} />
        </g>
      ))}
      <g transform="translate(298 108) scale(1.2)">
        <Mina />
        <g transform="translate(-2 2)">
          <Diapa />
        </g>
      </g>
      <path d="M0 205H640" stroke={PALETTES.village.edge} strokeWidth="10" />
    </svg>
  );
}

export function ClefMenu({ game }: { game: ClefGameState }) {
  const { t } = useLanguage();
  const { progress, run, nextLevel, isOpen } = game;
  const resumable = run && run.mode !== "won" ? run : null;
  const fill = (key: string, values: Record<string, string | number>) =>
    Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, String(value)), t(key));

  const levelButton = (id: LevelId) => {
    const open = isOpen(id);
    const stars = progress.stars[id] ?? 0;
    const label = fill(!open ? "clef.menu.levelLocked" : stars ? "clef.menu.levelLabel" : "clef.menu.levelNew", { level: id, stars });
    return (
      <button
        key={id}
        type="button"
        disabled={!open}
        aria-label={label}
        onClick={() => game.start(id)}
        className={`flex h-14 min-w-[72px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border-2 font-display text-lg font-extrabold leading-none transition ${
          open ? "border-ink bg-white text-ink hover:bg-[#FFF1D1]" : "cursor-not-allowed border-transparent bg-white/70 text-subtle"
        }`}
      >
        {open ? id : <Lock size={18} aria-hidden="true" />}
        {open ? <Stars count={stars} /> : <span className="font-sans text-xs font-semibold">{id}</span>}
      </button>
    );
  };

  const secondary =
    "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl border border-line-strong bg-surface px-1.5 py-2 text-[13px] font-semibold leading-tight text-ink hover:bg-chip sm:flex-row sm:gap-2 sm:text-sm";

  return (
    <section className="flex w-full max-w-[720px] flex-col gap-4">
      <Banner />
      <p className="text-center text-base leading-snug text-muted sm:text-lg">{t("clef.menu.tagline")}</p>
      <div className="flex flex-col gap-2">
        {resumable ? (
          <button type="button" onClick={game.resume} className="min-h-14 rounded-2xl bg-ink px-5 text-base font-bold text-white hover:bg-ink-soft">
            {fill("clef.menu.continue", { level: resumable.levelId })}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => game.start(nextLevel ?? LEVEL_IDS[0])}
            className="min-h-14 rounded-2xl bg-ink px-5 text-base font-bold text-white hover:bg-ink-soft"
          >
            {nextLevel && nextLevel !== LEVEL_IDS[0] ? fill("clef.menu.next", { level: nextLevel }) : t("clef.menu.play")}
          </button>
        )}
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={game.openSongbook} className={secondary}>
            <Music size={18} aria-hidden="true" />
            {t("clef.menu.songbook")}
          </button>
          <button type="button" onClick={game.openPages} className={secondary}>
            <BookOpen size={18} aria-hidden="true" className="shrink-0" />
            {t("clef.menu.pages")}
          </button>
          <button type="button" onClick={game.openSettings} className={secondary}>
            <Settings size={18} aria-hidden="true" />
            {t("clef.menu.settings")}
          </button>
        </div>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2">
        {REGIONS.map((region, i) => {
          const open = isOpen(region.levels[0]);
          const done = region.levels.every((id) => progress.stars[id]);
          const tint = done ? (hex: string) => hex : faded;
          return (
            <li key={region.id} className="overflow-hidden rounded-2xl border border-line bg-ground">
              <svg viewBox="0 0 360 74" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="block h-[74px] w-full">
                <rect width="360" height="74" fill={tint(PALETTES[region.id].ground)} />
                {[0, 1, 2, 3, 4].map((n) => (
                  <g key={n} transform={`translate(${n * 76 - 10} -8) scale(.86)`}>
                    <Wall region={region.id} v={(n + i) % 3} tint={tint} />
                  </g>
                ))}
              </svg>
              <div className="flex flex-col gap-2.5 p-3.5">
                <div>
                  <h3 className="font-display text-lg font-extrabold leading-tight text-ink">
                    {i + 1}. {t(`clef.regions.${region.id}.name`)}
                  </h3>
                  <p className={`text-sm ${open ? "text-muted" : "text-subtle"}`}>
                    {fill("clef.menu.teaches", { what: t(`clef.regions.${region.id}.teaches`) })}
                  </p>
                </div>
                <div className="flex gap-2">{region.levels.map(levelButton)}</div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
