"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image as ImageIcon, Lightbulb, Maximize2, Minimize2, Package, PackagePlus, Pencil, Scan, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import { BodyPortal, useGameFullscreen } from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { JigsawBoard, type JigsawBoardHandle } from "@/components/jigsaw/components/jigsaw-board";
import { JigsawBoxDialog, type BoxDialogMode } from "@/components/jigsaw/components/jigsaw-box-dialog";
import { JigsawTrayPiece, type TrayDrag } from "@/components/jigsaw/components/jigsaw-tray-piece";
import { thumbUrl } from "@/components/jigsaw/game/artworks";
import { isBorder, LOCKED, looseCount, trayOrder, TRAY } from "@/components/jigsaw/game/engine";
import type { JigsawState } from "@/components/jigsaw/game/types";
import type { JigsawAssets } from "@/components/jigsaw/hooks/use-jigsaw-game";

type JigsawTableProps = {
  state: JigsawState;
  assets: JigsawAssets;
  guide: boolean;
  title: string;
  onPlace: (piece: number, dx: number, dy: number) => void;
  onDrop: (group: number, dx: number, dy: number) => void;
  onStore: (pieces: number[], box: string) => void;
  onSpread: (pieces: number[]) => void;
  onCollect: () => void;
  onCreateBox: (name: string, pieces: number[]) => string | null;
  onRenameBox: (id: string, name: string) => void;
  onDeleteBox: (id: string) => void;
};

type Shape = "all" | "border" | "inner";
const HINT_MS = 3500;
/** No toque, a peça anda um pouco acima do dedo para não ficar escondida. */
const TOUCH_LIFT = 44;

const toolClass =
  "inline-flex h-11 min-w-10 items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-surface px-2 text-sm font-semibold text-ink transition hover:bg-chip sm:min-w-11 sm:px-2.5 disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white";

function boxAt(clientX: number, clientY: number) {
  const element = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("[data-jigsaw-box]");
  return element ? (element.dataset.jigsawBox ?? null) : null;
}

export function JigsawTable({ state, assets, guide, title, onPlace, onDrop, onStore, onSpread, onCollect, onCreateBox, onRenameBox, onDeleteBox }: JigsawTableProps) {
  const { t } = useLanguage();
  const [box, setBox] = useState(TRAY);
  const [shape, setShape] = useState<Shape>("all");
  const [colors, setColors] = useState<number[]>([]);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [dialog, setDialog] = useState<BoxDialogMode | null>(null);
  const [overBox, setOverBox] = useState<string | null>(null);
  const [hint, setHint] = useState<number | null>(null);
  const [preview, setPreview] = useState(false);
  const [expandedState, setExpanded] = useState(false);
  // Com a tela cheia da página (celular) ligada, a mesa não abre a própria tela inteira por cima.
  const { active: pageFullscreen } = useGameFullscreen();
  const expanded = expandedState && !pageFullscreen;
  const boardRef = useRef<JigsawBoardHandle | null>(null);
  const ghostRef = useRef<HTMLCanvasElement | null>(null);
  const ghostPieceRef = useRef<number | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Mesa e bandeja juntas ocupam quase a tela toda: a partida já começa com as duas à vista.
  useEffect(() => {
    rootRef.current?.scrollIntoView({ block: "start" });
  }, []);

  const { pieces: sprites, palette } = assets;
  const order = useMemo(() => trayOrder(state), [state.seed, state.pieces.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const stored = order.filter((piece) => state.pieces[piece].group === null && state.pieces[piece].box === box);
  const visible = stored.filter(
    (piece) =>
      (shape === "all" || isBorder(state, piece) === (shape === "border")) &&
      (colors.length === 0 || colors.some((color) => palette[color].pieces.has(piece))),
  );
  const selected = stored.filter((piece) => picked.has(piece));
  const countIn = (id: string) => state.pieces.filter((piece) => piece.group === null && piece.box === id).length;
  const activeBox = state.boxes.find((entry) => entry.id === box);

  useEffect(() => {
    if (hint === null) return;
    const timer = window.setTimeout(() => setHint(null), HINT_MS);
    return () => window.clearTimeout(timer);
  }, [hint]);

  useEffect(() => {
    if (!expanded) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  // A roda do mouse rola a bandeja para os lados enquanto houver o que rolar.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const before = strip.scrollLeft;
      strip.scrollLeft += event.deltaMode === 1 ? event.deltaY * 30 : event.deltaY;
      if (strip.scrollLeft !== before) event.preventDefault();
    };
    strip.addEventListener("wheel", onWheel, { passive: false });
    return () => strip.removeEventListener("wheel", onWheel);
  }, []);

  /** Peça que acompanha o ponteiro fora da mesa, do tamanho que ela terá na mesa. */
  const moveGhost = useCallback(
    (piece: number, x: number, y: number) => {
      const ghost = ghostRef.current;
      if (!ghost) return;
      if (ghostPieceRef.current !== piece) {
        ghostPieceRef.current = piece;
        const sprite = sprites.sprites[piece];
        ghost.width = sprite.width;
        ghost.height = sprite.height;
        ghost.getContext("2d")?.drawImage(sprite, 0, 0);
        const scale = boardRef.current?.scale() ?? 1;
        ghost.style.width = `${sprite.width * scale}px`;
        ghost.style.height = `${sprite.height * scale}px`;
        ghost.style.display = "block";
      }
      ghost.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    },
    [sprites],
  );

  const hideGhost = useCallback(() => {
    ghostPieceRef.current = null;
    if (ghostRef.current) ghostRef.current.style.display = "none";
    setOverBox(null);
  }, []);

  const clearPicked = () => setPicked(new Set());

  const openBox = (id: string) => {
    setBox(id);
    clearPicked();
    stripRef.current?.scrollTo({ left: 0 });
  };

  /** Arrastar uma das peças selecionadas até uma caixa leva todas. */
  const withSelection = (piece: number) => (picked.has(piece) ? selected : [piece]);

  const onTrayDrag = ({ piece, clientX, clientY, touch }: TrayDrag) => {
    const over = boxAt(clientX, clientY);
    setOverBox(over === box ? null : over);
    moveGhost(piece, clientX, clientY - (touch ? TOUCH_LIFT : 0));
  };

  const onTrayDrop = (drag: TrayDrag | null) => {
    hideGhost();
    if (!drag) return;
    const { piece, clientX, clientY, touch } = drag;
    const target = boxAt(clientX, clientY);
    if (target !== null && target !== box) {
      onStore(withSelection(piece), target);
      clearPicked();
      return;
    }
    // Com o dedo ainda na beira da bandeja, vale onde a peça está aparecendo.
    const at = boardRef.current?.toWorld(clientX, clientY - (touch ? TOUCH_LIFT : 0));
    if (!at) return;
    onPlace(
      piece,
      at.x - ((piece % state.cols) + 0.5) * sprites.cellWidth,
      at.y - (Math.floor(piece / state.cols) + 0.5) * sprites.cellHeight,
    );
    setPicked((current) => {
      const next = new Set(current);
      next.delete(piece);
      return next;
    });
  };

  // As peças da bandeja são memorizadas: estas funções não podem mudar a cada jogada.
  const handlersRef = useRef({ onTrayDrag, onTrayDrop });
  handlersRef.current = { onTrayDrag, onTrayDrop };
  const handleDrag = useCallback((drag: TrayDrag) => handlersRef.current.onTrayDrag(drag), []);
  const handleDragEnd = useCallback((drag: TrayDrag | null) => handlersRef.current.onTrayDrop(drag), []);
  const toggle = useCallback((piece: number) => {
    setPicked((current) => {
      const next = new Set(current);
      if (!next.delete(piece)) next.add(piece);
      return next;
    });
  }, []);

  const showHint = () => {
    const waiting = visible.length ? visible : stored;
    const onTable = state.pieces.flatMap((piece, index) => (piece.group !== null && piece.group !== LOCKED ? [index] : []));
    const pool = waiting.length ? waiting : onTable;
    const piece = selected[0] ?? pool[Math.floor(Math.random() * pool.length)];
    if (piece === undefined) return;
    setHint(piece);
    boardRef.current?.fit();
    if (state.pieces[piece].group === null) {
      if (!visible.includes(piece)) {
        setShape("all");
        setColors([]);
      }
      setPicked(new Set([piece]));
      window.requestAnimationFrame(() => {
        const strip = stripRef.current;
        const button = strip?.querySelector<HTMLElement>(`[data-piece="${piece}"]`);
        if (strip && button) strip.scrollTo({ left: button.offsetLeft - strip.clientWidth / 2, behavior: "smooth" });
      });
    }
  };

  const suggestion = shape === "border" ? t("jigsaw.filter.border") : colors.length === 1 ? t(`jigsaw.colors.${palette[colors[0]].name}`) : "";
  const openStore = (pieces: number[]) => setDialog({ kind: "store", pieces, suggestion: pieces.length ? suggestion : "" });
  const finishDialog = () => {
    clearPicked();
    setDialog(null);
  };

  const tabs = [{ id: TRAY, name: t("jigsaw.tray.loose") }, ...state.boxes];
  const chipClass = (active: boolean) =>
    `h-10 shrink-0 rounded-lg px-3 text-[13px] font-semibold transition ${active ? "bg-ink text-white" : "bg-chip text-ink hover:bg-line"}`;

  return (
    <div
      ref={rootRef}
      className={
        expanded
          ? "fixed inset-0 z-50 flex flex-col gap-2 bg-surface p-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-[max(8px,env(safe-area-inset-top))] min-[900px]:p-4"
          : "flex w-full min-w-0 scroll-mt-[68px] flex-col gap-3 md:scroll-mt-20"
      }
    >
      <div className="flex items-center gap-1 sm:gap-1.5">
        <button type="button" onClick={() => boardRef.current?.zoom(1 / 1.35)} aria-label={t("jigsaw.table.zoomOut")} title={t("jigsaw.table.zoomOut")} className={toolClass}>
          <ZoomOut size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => boardRef.current?.zoom(1.35)} aria-label={t("jigsaw.table.zoomIn")} title={t("jigsaw.table.zoomIn")} className={toolClass}>
          <ZoomIn size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => boardRef.current?.fit()} aria-label={t("jigsaw.table.fit")} title={t("jigsaw.table.fit")} className={toolClass}>
          <Scan size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => setPreview((value) => !value)} aria-pressed={preview} aria-label={t("jigsaw.table.preview")} title={t("jigsaw.table.preview")} className={toolClass}>
          <ImageIcon size={18} aria-hidden="true" />
          <span className="max-sm:hidden">{t("jigsaw.table.previewShort")}</span>
        </button>
        <button type="button" onClick={showHint} aria-label={t("jigsaw.table.hint")} title={t("jigsaw.table.hint")} className={toolClass}>
          <Lightbulb size={18} aria-hidden="true" />
          <span className="max-sm:hidden">{t("jigsaw.table.hintShort")}</span>
        </button>
        <button type="button" onClick={onCollect} disabled={looseCount(state) === 0} aria-label={t("jigsaw.table.collect")} title={t("jigsaw.table.collect")} className={toolClass}>
          <Undo2 size={18} aria-hidden="true" />
          <span className="max-sm:hidden">{t("jigsaw.table.collectShort")}</span>
        </button>
        {pageFullscreen ? null : (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-pressed={expanded}
            aria-label={expanded ? t("jigsaw.table.shrink") : t("jigsaw.table.expand")}
            title={expanded ? t("jigsaw.table.shrink") : t("jigsaw.table.expand")}
            className={`${toolClass} ml-auto`}
          >
            {expanded ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
          </button>
        )}
      </div>

      <div className={`relative ${expanded ? "min-h-0 flex-1" : ""}`}>
        <JigsawBoard
          ref={boardRef}
          label={t("jigsaw.table.board").replace("{title}", title)}
          state={state}
          assets={assets}
          guide={guide}
          hint={hint}
          className={expanded ? "h-full" : "h-[36svh] min-h-[260px] min-[900px]:h-[clamp(360px,calc(100svh-470px),640px)]"}
          onDrop={onDrop}
          onDragOutside={(at) => {
            if (!at) {
              hideGhost();
              return;
            }
            setOverBox(boxAt(at.clientX, at.clientY));
            moveGhost(at.piece, at.clientX, at.clientY);
          }}
          onDropOutside={({ piece, clientX, clientY }) => {
            const target = boxAt(clientX, clientY);
            if (target === null) return false;
            onStore([piece], target);
            return true;
          }}
        />
        {preview ? (
          <img
            src={thumbUrl(state.artId)}
            alt={title}
            className="pointer-events-none absolute right-2 top-2 max-h-[45%] max-w-[40%] rounded-lg border-2 border-white shadow-card"
          />
        ) : null}
      </div>

      <section aria-label={t("jigsaw.tray.title")} className="flex min-w-0 flex-col gap-2">
        <div className="flex items-stretch gap-1.5">
          <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto p-0.5 [scrollbar-width:thin]">
            {tabs.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                data-jigsaw-box={id}
                aria-pressed={id === box}
                onClick={() => openBox(id)}
                className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border-2 px-3 text-sm font-semibold transition ${
                  overBox === id
                    ? "border-jigsaw bg-jigsaw text-ink"
                    : id === box
                      ? "border-jigsaw bg-jigsaw-soft text-jigsaw-ink"
                      : "border-line-strong bg-surface text-ink hover:bg-chip"
                }`}
              >
                {id === TRAY ? null : <Package size={16} aria-hidden="true" />}
                {name}
                <span className="tabular-nums opacity-70">{countIn(id)}</span>
              </button>
            ))}
          </div>
          {activeBox ? (
            <button type="button" onClick={() => setDialog({ kind: "edit", box: activeBox })} aria-label={t("jigsaw.box.edit")} title={t("jigsaw.box.edit")} className={`${toolClass} self-center`}>
              <Pencil size={18} aria-hidden="true" />
            </button>
          ) : null}
          <button type="button" onClick={() => openStore([])} aria-label={t("jigsaw.box.new")} title={t("jigsaw.box.new")} className={`${toolClass} self-center`}>
            <PackagePlus size={18} aria-hidden="true" />
            <span className="max-sm:hidden">{t("jigsaw.box.new")}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-0.5">
          <div role="group" aria-label={t("jigsaw.filter.shape")} className="flex shrink-0 gap-1">
            {(["all", "border", "inner"] as const).map((key) => (
              <button key={key} type="button" aria-pressed={shape === key} onClick={() => setShape(key)} className={chipClass(shape === key)}>
                {t(`jigsaw.filter.${key}`)}
              </button>
            ))}
          </div>
          <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-line-strong max-sm:hidden" />
          <div role="group" aria-label={t("jigsaw.filter.color")} className="flex gap-1 sm:gap-1.5">
            {palette.map((color, index) => {
              const active = colors.includes(index);
              const label = t(`jigsaw.colors.${color.name}`);
              return (
                <button
                  key={color.css}
                  type="button"
                  aria-pressed={active}
                  aria-label={label}
                  title={label}
                  onClick={() => setColors((current) => (active ? current.filter((entry) => entry !== index) : [...current, index]))}
                  className={`h-10 w-10 shrink-0 rounded-full border-[3px] transition ${active ? "scale-100 border-ink ring-2 ring-inset ring-white" : "scale-90 border-white shadow-[0_0_0_1px_#D5DAE5]"} ${
                    stored.some((piece) => color.pieces.has(piece)) ? "" : "opacity-30"
                  }`}
                  style={{ backgroundColor: color.css }}
                />
              );
            })}
          </div>
        </div>

        <div
          ref={stripRef}
          data-jigsaw-box={box}
          className={`relative grid h-[148px] auto-cols-max grid-flow-col grid-rows-2 content-start justify-start gap-1 overflow-x-auto overscroll-x-contain rounded-2xl border-2 bg-ground p-1.5 [scrollbar-width:thin] min-[900px]:h-[172px] ${
            overBox === box ? "border-jigsaw" : "border-line"
          }`}
        >
          {visible.length ? (
            visible.map((piece, index) => (
              <JigsawTrayPiece
                key={piece}
                piece={piece}
                sprite={sprites.sprites[piece]}
                label={t(isBorder(state, piece) ? "jigsaw.tray.borderPiece" : "jigsaw.tray.piece").replace("{n}", String(index + 1))}
                selected={picked.has(piece)}
                onToggle={toggle}
                onDrag={handleDrag}
                onDragEnd={handleDragEnd}
              />
            ))
          ) : (
            <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm leading-6 text-muted">
              {stored.length ? t("jigsaw.tray.noMatch") : box === TRAY ? t("jigsaw.tray.empty") : t("jigsaw.tray.emptyBox")}
            </p>
          )}
        </div>

        <div className="flex min-h-11 flex-wrap items-center gap-1.5">
          {selected.length ? (
            <>
              <button type="button" onClick={() => openStore(selected)} className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-ink px-3 text-sm font-semibold text-white">
                <Package size={18} aria-hidden="true" />
                {t("jigsaw.tray.store").replace("{count}", String(selected.length))}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSpread(selected);
                  clearPicked();
                }}
                className={toolClass}
              >
                {t("jigsaw.tray.spread")}
              </button>
              <button type="button" onClick={clearPicked} className={toolClass}>
                {t("jigsaw.tray.clear")}
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setPicked(new Set(visible))} disabled={visible.length === 0} className={toolClass}>
                {t("jigsaw.tray.selectAll").replace("{count}", String(visible.length))}
              </button>
              <p className="min-w-0 flex-1 text-[13px] leading-5 text-muted">{t("jigsaw.tray.help")}</p>
            </>
          )}
        </div>
      </section>

      <BodyPortal>
        <canvas ref={ghostRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[65] hidden drop-shadow-lg" />
      </BodyPortal>

      {dialog ? (
        <JigsawBoxDialog
          mode={dialog}
          boxes={state.boxes}
          current={box}
          countIn={countIn}
          onClose={() => setDialog(null)}
          onStore={(target) => {
            if (dialog.kind === "store") onStore(dialog.pieces, target);
            finishDialog();
          }}
          onCreate={(name) => {
            const pieces = dialog.kind === "store" ? dialog.pieces : [];
            const id = onCreateBox(name, pieces);
            finishDialog();
            // Caixa criada vazia: abre para a pessoa ver onde ela ficou. Com peças, a separação continua.
            if (id && !pieces.length) openBox(id);
          }}
          onRename={(name) => {
            if (dialog.kind === "edit") onRenameBox(dialog.box.id, name);
            setDialog(null);
          }}
          onRemove={() => {
            if (dialog.kind === "edit") onDeleteBox(dialog.box.id);
            openBox(TRAY);
            setDialog(null);
          }}
        />
      ) : null}
    </div>
  );
}
