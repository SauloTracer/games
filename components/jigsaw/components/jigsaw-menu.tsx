"use client";

import { useRef } from "react";
import { Check, Play, RotateCcw, Settings, Share2 } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { ARTWORKS, getArtwork, thumbUrl } from "@/components/jigsaw/game/artworks";
import { gridFor, PIECE_TARGETS } from "@/components/jigsaw/game/engine";
import { recordKey } from "@/components/jigsaw/services/storage";
import type { JigsawRecords } from "@/components/jigsaw/game/types";
import type { JigsawSaves } from "@/components/jigsaw/hooks/use-jigsaw-game";

type JigsawMenuProps = {
  artId: string;
  target: number;
  saves: JigsawSaves;
  records: JigsawRecords;
  loading: boolean;
  message: string;
  formatTime: (seconds: number) => string;
  onPickArt: (id: string) => void;
  onPickTarget: (target: number) => void;
  onStart: () => void;
  onContinue: () => void;
  onSettings: () => void;
  onShare: () => void;
};

export function JigsawMenu({ artId, target, saves, records, loading, message, formatTime, onPickArt, onPickTarget, onStart, onContinue, onSettings, onShare }: JigsawMenuProps) {
  const { t } = useLanguage();
  const topRef = useRef<HTMLDivElement | null>(null);
  const art = getArtwork(artId);
  const title = t(`jigsaw.artworks.${artId}`);
  const saved = saves[artId];
  const sizes = PIECE_TARGETS.map((value) => {
    const { cols, rows } = gridFor(art, value);
    return { value, pieces: cols * rows };
  });
  const pieces = sizes.find((size) => size.value === target)!.pieces;
  const best = records[recordKey(artId, pieces)];
  const secondary =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip disabled:opacity-60";

  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <p className="text-base leading-7 text-muted max-[899px]:hidden">{t("jigsaw.menu.subtitle")}</p>

      <div ref={topRef} className="grid scroll-mt-20 gap-5 rounded-2xl border border-line bg-ground p-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:p-5">
        <div className="flex h-40 items-center justify-center sm:h-72">
          <img src={thumbUrl(artId)} alt={title} width={art.width} height={art.height} className="h-auto max-h-full w-auto max-w-full rounded-lg shadow-card" />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">{title}</h2>
            <p className="mt-1 text-sm font-semibold text-muted">
              {art.artist}, {art.year}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <p id="jigsaw-sizes" className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">
              {t("jigsaw.menu.pieces")}
            </p>
            <div role="group" aria-labelledby="jigsaw-sizes" className="grid grid-cols-5 gap-1.5">
              {sizes.map((size) => (
                <button
                  key={size.value}
                  type="button"
                  aria-pressed={size.value === target}
                  onClick={() => onPickTarget(size.value)}
                  className={`h-11 rounded-xl border text-[15px] font-bold tabular-nums transition ${
                    size.value === target ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
                  }`}
                >
                  {size.pieces}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted">
              {t("jigsaw.menu.best").replace("{value}", best === undefined ? t("jigsaw.menu.none") : formatTime(best))}
            </p>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-2">
            {saved ? (
              <button
                type="button"
                onClick={onContinue}
                disabled={loading}
                className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-jigsaw px-3 text-base font-bold text-ink transition hover:brightness-105 disabled:opacity-60"
              >
                <Play size={18} aria-hidden="true" />
                {t("jigsaw.menu.continue").replace("{pieces}", String(saved.pieces)).replace("{percent}", String(saved.percent))}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onStart}
              disabled={loading}
              className={
                saved
                  ? `${secondary} col-span-2`
                  : "col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-jigsaw px-3 text-base font-bold text-ink transition hover:brightness-105 disabled:opacity-60"
              }
            >
              {saved ? <RotateCcw size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              {loading ? t("jigsaw.menu.loading") : saved ? t("jigsaw.menu.restart").replace("{count}", String(pieces)) : t("jigsaw.menu.play")}
            </button>
            <button type="button" onClick={onSettings} className={secondary}>
              <Settings size={18} aria-hidden="true" />
              {t("chrome.settings")}
            </button>
            <button type="button" onClick={onShare} className={secondary}>
              <Share2 size={18} aria-hidden="true" />
              {t("jigsaw.layout.share")}
            </button>
          </div>
          {message ? (
            <p role="status" className="text-sm font-semibold leading-6 text-jigsaw-ink">
              {message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="font-display text-xl font-extrabold text-ink">{t("jigsaw.menu.gallery")}</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 min-[900px]:grid-cols-4">
          {ARTWORKS.map((entry) => {
            const active = entry.id === artId;
            const progress = saves[entry.id];
            const done = Object.keys(records).some((key) => key.startsWith(`${entry.id}:`));
            return (
              <li key={entry.id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onPickArt(entry.id);
                    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`flex h-full w-full flex-col overflow-hidden rounded-xl border-2 bg-surface text-left transition ${active ? "border-jigsaw" : "border-line hover:border-line-strong"}`}
                >
                  <span className="relative block aspect-[4/3] w-full overflow-hidden bg-chip">
                    <img src={thumbUrl(entry.id)} alt="" loading="lazy" className="h-full w-full object-cover object-[50%_25%]" />
                    {progress ? (
                      <span className="absolute bottom-1.5 left-1.5 rounded-md bg-ink/85 px-2 py-0.5 text-xs font-bold text-white">{progress.percent}%</span>
                    ) : null}
                    {done ? (
                      <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-jigsaw text-ink">
                        <Check size={15} strokeWidth={3} aria-hidden="true" />
                        <span className="sr-only">{t("jigsaw.menu.done")}</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="flex flex-col px-2.5 py-2">
                    <span className="text-sm font-bold leading-5 text-ink">{t(`jigsaw.artworks.${entry.id}`)}</span>
                    <span className="text-xs leading-5 text-muted">{entry.artist}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
