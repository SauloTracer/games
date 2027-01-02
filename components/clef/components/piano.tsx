"use client";

import { isBlackKey, keyName } from "@/components/clef/game/music";

export type KeyFlash = { midi: number; ok: boolean } | null;

const LOW_ROW = ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM"];
const LOW_BLACK = ["KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ"];
const MID_ROW = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"];
const MID_BLACK = ["KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft"];
const TOP_ROW = ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP"];
const TOP_BLACK = ["Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"];

function assign(low: number, high: number, whites: string[], blacks: string[], map: Record<string, number>) {
  let white = -1;
  for (let midi = low; midi <= high; midi++) {
    if (isBlackKey(midi)) {
      if (blacks[white]) map[blacks[white]] = midi;
    } else {
      white++;
      if (whites[white]) map[whites[white]] = midi;
    }
  }
}

/** Duas oitavas ou mais usam duas fileiras do computador: Z a M embaixo, Q a P em cima. */
function isTwoRows(low: number, high: number) {
  return high - low > 18;
}

/** Código da tecla do computador → nota. As pretas ficam entre as brancas, na fileira de cima. */
export function computerKeys(low: number, high: number): Record<string, number> {
  const map: Record<string, number> = {};
  if (isTwoRows(low, high)) {
    assign(low, low + 11, LOW_ROW, LOW_BLACK, map);
    assign(low + 12, high, TOP_ROW, TOP_BLACK, map);
  } else {
    assign(low, high, MID_ROW, MID_BLACK, map);
  }
  return map;
}

function keyLabel(code: string, language: string) {
  if (code === "Semicolon") return language === "pt" ? "Ç" : language === "es" ? "Ñ" : ";";
  if (code === "Quote") return language === "pt" ? "~" : language === "es" ? "´" : "'";
  if (code === "BracketLeft") return language === "pt" ? "´" : language === "es" ? "`" : "[";
  return code.replace("Key", "").replace("Digit", "");
}

type PianoProps = {
  low: number;
  high: number;
  names: readonly string[];
  showNames: boolean;
  language: string;
  hint: number[];
  flash: KeyFlash;
  label: string;
  disabled?: boolean;
  onPress: (midi: number) => void;
};

function Octaves({
  low,
  high,
  names,
  showNames,
  language,
  hint,
  flash,
  label,
  disabled,
  onPress,
  codes,
  short,
}: PianoProps & { codes: Record<number, string>; short?: boolean }) {
  const whites: number[] = [];
  const blacks: { midi: number; after: number }[] = [];
  for (let midi = low; midi <= high; midi++) {
    if (isBlackKey(midi)) blacks.push({ midi, after: whites.length });
    else whites.push(midi);
  }
  const width = 100 / whites.length;

  const button = (midi: number, black: boolean, style?: React.CSSProperties) => {
    const name = keyName(midi, names);
    const hinted = hint.includes(midi);
    const flashed = flash?.midi === midi ? (flash.ok ? "ok" : "bad") : null;
    const tone = flashed === "ok" ? "!bg-[#8FE0BC]" : flashed === "bad" ? "!bg-[#F4A3A8]" : hinted ? "!bg-[#F5B83D]" : "";
    return (
      <button
        key={midi}
        type="button"
        disabled={disabled}
        aria-label={name}
        // pointerdown e não click: o som tem de sair no toque. O click sem ponteiro vem do Enter.
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          onPress(midi);
        }}
        onClick={(event) => {
          if (event.detail === 0) onPress(midi);
        }}
        onContextMenu={(event) => event.preventDefault()}
        style={style}
        className={
          black
            ? `absolute top-0 z-10 flex h-[60%] touch-none select-none flex-col items-center justify-end rounded-b-md border border-t-0 border-ink bg-ink pb-1 text-[10px] font-bold text-white/80 transition-colors active:bg-ink-soft ${tone} ${hinted || flashed ? "!text-ink" : ""}`
            : `relative flex min-w-0 flex-1 touch-none select-none flex-col items-center justify-end gap-0.5 rounded-b-lg border border-line-strong bg-white pb-1.5 text-ink transition-colors active:bg-chip ${tone}`
        }
      >
        {!black && (showNames || hinted) ? <span className="text-[13px] font-bold leading-none sm:text-[15px]">{name}</span> : null}
        {codes[midi] ? (
          <span aria-hidden="true" className={`text-[10px] font-semibold leading-none [@media(pointer:coarse)]:hidden ${black ? "" : "text-subtle"}`}>
            {keyLabel(codes[midi], language)}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <div
      role="group"
      aria-label={label}
      className={`relative flex w-full rounded-b-lg border-t-[6px] border-ink ${short ? "h-[98px]" : "h-[120px] sm:h-[138px]"}`}
    >
      {whites.map((midi) => button(midi, false))}
      {blacks.map(({ midi, after }) => button(midi, true, { left: `${after * width - width * 0.31}%`, width: `${width * 0.62}%` }))}
    </div>
  );
}

export function Piano(props: PianoProps & { narrow: boolean }) {
  const { low, high, narrow } = props;
  const codes: Record<number, string> = {};
  for (const [code, midi] of Object.entries(computerKeys(low, high))) codes[midi] = code;

  // No celular, 17 teclas lado a lado ficariam finas demais: cada clave ganha a sua fileira.
  if (narrow && isTwoRows(low, high)) {
    return (
      <div className="flex w-full flex-col gap-2">
        <Octaves {...props} low={low + 12} codes={codes} short />
        <Octaves {...props} high={low + 11} codes={codes} short />
      </div>
    );
  }
  return <Octaves {...props} codes={codes} />;
}
