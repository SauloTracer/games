"use client";

import { useLanguage } from "@/components/language-provider";
import { PanelHead } from "@/components/clef/components/menu";
import type { ClefGameState } from "@/components/clef/hooks/use-clef-game";

const LABEL = "text-xs font-bold uppercase tracking-[0.08em] text-subtle";

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-line bg-ground p-4">
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] font-semibold text-ink">{label}</span>
        {hint ? <span className="text-sm leading-snug text-muted">{hint}</span> : null}
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-6 w-6 shrink-0 accent-ink" />
    </label>
  );
}

function Choice({ active, label, hint, onClick }: { active: boolean; label: string; hint?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-12 flex-1 flex-col justify-center gap-0.5 rounded-xl border px-4 py-2.5 text-left transition ${
        active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
      }`}
    >
      <span className="text-[15px] font-bold">{label}</span>
      {hint ? <span className={`text-sm leading-snug ${active ? "text-white/80" : "text-muted"}`}>{hint}</span> : null}
    </button>
  );
}

export function ClefSettingsPanel({ game }: { game: ClefGameState }) {
  const { t } = useLanguage();
  const { settings, updateSetting, midi } = game;
  const midiText =
    midi.state === "unsupported"
      ? t("clef.settings.midiUnsupported")
      : midi.state === "failed"
        ? t("clef.settings.midiFail")
        : midi.state === "on"
          ? midi.count
            ? t("clef.settings.midiOn").replace("{count}", String(midi.count))
            : t("clef.settings.midiNone")
          : null;

  return (
    <section className="w-full max-w-[720px] py-2">
      <PanelHead title={t("clef.settings.title")} back={t("clef.settings.back")} onBack={game.closeSettings} />
      <div className="mt-5 grid gap-4">
        <div role="group" aria-label={t("clef.settings.mode")} className="flex flex-col gap-2">
          <p className={LABEL}>{t("clef.settings.mode")}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Choice
              active={settings.mode === "adventure"}
              label={t("clef.settings.adventure")}
              hint={t("clef.settings.adventureHint")}
              onClick={() => updateSetting("mode", "adventure")}
            />
            <Choice
              active={settings.mode === "calm"}
              label={t("clef.settings.calm")}
              hint={t("clef.settings.calmHint")}
              onClick={() => updateSetting("mode", "calm")}
            />
          </div>
        </div>
        <div role="group" aria-label={t("clef.settings.names")} className="flex flex-col gap-2">
          <p className={LABEL}>{t("clef.settings.names")}</p>
          <div className="flex gap-2">
            <Choice active={settings.noteNames === "solfege"} label={t("clef.settings.solfege")} onClick={() => updateSetting("noteNames", "solfege")} />
            <Choice active={settings.noteNames === "letters"} label={t("clef.settings.letters")} onClick={() => updateSetting("noteNames", "letters")} />
          </div>
        </div>
        <Toggle
          label={t("clef.settings.keys")}
          hint={t("clef.settings.keysHint")}
          checked={settings.keyNames}
          onChange={(value) => updateSetting("keyNames", value)}
        />
        <Toggle label={t("clef.settings.sound")} checked={settings.sound} onChange={(value) => updateSetting("sound", value)} />
        <Toggle
          label={t("clef.settings.unlock")}
          hint={t("clef.settings.unlockHint")}
          checked={settings.unlockAll}
          onChange={(value) => updateSetting("unlockAll", value)}
        />
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-ground p-4">
          <span className="flex flex-col gap-0.5">
            <span className="text-[15px] font-semibold text-ink">{t("clef.settings.midi")}</span>
            <span className="text-sm leading-snug text-muted">{t("clef.settings.midiHint")}</span>
            {midiText ? (
              <span role="status" className="text-sm font-semibold text-ink">
                {midiText}
              </span>
            ) : null}
          </span>
          <button
            type="button"
            onClick={() => void game.connectMidi()}
            className="min-h-11 shrink-0 rounded-xl border border-line-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-chip"
          >
            {t("clef.settings.midiConnect")}
          </button>
        </div>
      </div>
    </section>
  );
}
