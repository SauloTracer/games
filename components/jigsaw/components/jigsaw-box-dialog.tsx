"use client";

import { useEffect, useRef, useState } from "react";
import { Package, Trash2, X } from "lucide-react";
import { BodyPortal } from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { cleanBoxName, MAX_BOXES, MAX_BOX_NAME, TRAY } from "@/components/jigsaw/game/engine";
import type { JigsawBox } from "@/components/jigsaw/game/types";

/** `edit` muda uma caixa; `store` escolhe ou cria a caixa que recebe as peças (nenhuma = caixa vazia). */
export type BoxDialogMode = { kind: "edit"; box: JigsawBox } | { kind: "store"; pieces: number[]; suggestion: string };

type JigsawBoxDialogProps = {
  mode: BoxDialogMode;
  boxes: JigsawBox[];
  current: string;
  countIn: (box: string) => number;
  onStore: (box: string) => void;
  onCreate: (name: string) => void;
  onRename: (name: string) => void;
  onRemove: () => void;
  onClose: () => void;
};

export function JigsawBoxDialog({ mode, boxes, current, countIn, onStore, onCreate, onRename, onRemove, onClose }: JigsawBoxDialogProps) {
  const { t } = useLanguage();
  const [name, setName] = useState(mode.kind === "edit" ? mode.box.name : mode.suggestion);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      closeRef.current();
    };
    window.addEventListener("keydown", onKey, true);
    // No celular, abrir o teclado sozinho esconderia as caixas que já existem.
    const frame = window.requestAnimationFrame(() => dialogRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey, true);
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  const moving = mode.kind === "store" && mode.pieces.length > 0;
  const targets = moving ? [{ id: TRAY, name: t("jigsaw.tray.loose") }, ...boxes].filter((box) => box.id !== current) : [];
  const full = mode.kind === "store" && boxes.length >= MAX_BOXES;
  const title =
    mode.kind === "edit"
      ? t("jigsaw.box.edit")
      : moving
        ? `${t("jigsaw.box.storeTitle")} (${mode.pieces.length})`
        : t("jigsaw.box.new");

  return (
    <BodyPortal>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-4"
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="jigsaw-box-title"
          className="flex max-h-full w-full max-w-md flex-col gap-5 overflow-y-auto rounded-[20px] bg-surface p-6 shadow-card outline-none"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="jigsaw-box-title" className="font-display text-2xl font-extrabold text-ink">
              {title}
            </h2>
            <button type="button" onClick={onClose} aria-label={t("chrome.close")} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-ink hover:bg-chip">
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          {targets.length ? (
            <div className="grid grid-cols-2 gap-2">
              {targets.map((box) => (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => onStore(box.id)}
                  className="flex min-h-12 min-w-0 items-center gap-2 rounded-xl border border-line-strong px-3 py-2 text-left text-sm font-semibold text-ink hover:bg-chip"
                >
                  <Package size={18} aria-hidden="true" className="shrink-0" />
                  <span className="min-w-0 flex-1 break-words">{box.name}</span>
                  <span className="text-subtle">{countIn(box.id)}</span>
                </button>
              ))}
            </div>
          ) : null}

          {full ? (
            <p className="text-sm leading-6 text-muted">{t("jigsaw.box.full").replace("{count}", String(MAX_BOXES))}</p>
          ) : (
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!cleanBoxName(name)) return;
                if (mode.kind === "edit") onRename(name);
                else onCreate(name);
              }}
            >
              <label htmlFor="jigsaw-box-name" className="text-sm font-semibold text-ink">
                {targets.length ? t("jigsaw.box.orNew") : t("jigsaw.box.name")}
              </label>
              <div className="flex gap-2">
                <input
                  id="jigsaw-box-name"
                  type="text"
                  autoComplete="off"
                  maxLength={MAX_BOX_NAME}
                  value={name}
                  placeholder={t("jigsaw.box.placeholder")}
                  onChange={(event) => setName(event.target.value)}
                  className="h-12 min-w-0 flex-1 rounded-xl border border-line-strong bg-surface px-3 text-base font-semibold text-ink"
                />
                <button type="submit" disabled={!cleanBoxName(name)} className="h-12 rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">
                  {mode.kind === "edit" ? t("jigsaw.box.save") : t("jigsaw.box.create")}
                </button>
              </div>
            </form>
          )}

          {mode.kind === "edit" ? (
            <div className="flex flex-col gap-2 border-t border-line pt-4">
              <button type="button" onClick={onRemove} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-chip px-4 font-semibold text-ink">
                <Trash2 size={18} aria-hidden="true" />
                {t("jigsaw.box.remove")}
              </button>
              <p className="text-sm leading-6 text-muted">{t("jigsaw.box.removeHint")}</p>
            </div>
          ) : null}
        </div>
      </div>
    </BodyPortal>
  );
}
