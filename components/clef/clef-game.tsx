"use client";

import { useEffect, useState } from "react";
import { Keyboard, Lightbulb, Map as MapIcon, Settings, Share2, Volume2, VolumeX } from "lucide-react";
import {
  ActionButton,
  ActionGrid,
  GameBody,
  GameFooter,
  GameHeader,
  GamePage,
  GameTag,
  HowToRow,
  KeyChip,
  PanelCard,
  PanelTitle,
  Stat,
  StatRow,
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { ClefMenu, PanelHead } from "@/components/clef/components/menu";
import { PlayView } from "@/components/clef/components/play-view";
import { ClefSettingsPanel } from "@/components/clef/components/settings-panel";
import { Songbook } from "@/components/clef/components/songbook";
import { noteId, noteName } from "@/components/clef/game/music";
import { LEVEL_IDS, LEVELS } from "@/components/clef/game/world";
import { useFit } from "@/components/clef/hooks/use-fit";
import { useClefGame } from "@/components/clef/hooks/use-clef-game";

function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export function ClefGame() {
  const { t, messages } = useLanguage();
  const game = useClefGame();
  const narrow = useMedia("(max-width: 639px)");
  const short = useMedia("(max-height: 740px)");
  const menuRef = useFit(game.screen, narrow, true);
  const [copied, setCopied] = useState(false);
  const { screen, run, level, region, settings, progress } = game;
  const names = messages.clef.names[settings.noteNames];
  const maxWidth = narrow ? 290 : 540;
  const playing = screen === "playing" && run && level && region;
  const totalStars = LEVEL_IDS.reduce((sum, id) => sum + (progress.stars[id] ?? 0), 0);

  const share = async () => {
    const text = t("clef.panel.shareText").replace("{stars}", String(totalStars));
    const url = window.location.href.split(/[?#]/)[0];
    try {
      if (navigator.share) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      // A pessoa fechou a janela de compartilhar.
    }
  };

  // Notas da fase aberta (ou de tudo que já foi tocado), da mais grave para a mais aguda.
  const all = [...new Map(LEVELS.flatMap((item) => item.pool).map((note) => [noteId(note), note])).values()];
  const shown = (playing ? level.pool : all.filter((note) => progress.mastery[noteId(note)])).slice().sort((a, b) => a.midi - b.midi);
  const clefs = (["treble", "bass"] as const)
    .map((clef) => ({ clef, notes: shown.filter((note) => note.clef === clef) }))
    .filter((group) => group.notes.length);
  const state = (id: string) => {
    const record = progress.mastery[id];
    if (!record || record.ok + record.bad < 3) return "new";
    return record.ok / (record.ok + record.bad) >= 0.85 ? "strong" : "weak";
  };
  const TONE = { strong: "bg-[#DDF5EA] text-[#0F5236]", weak: "bg-[#FDE6D6] text-[#7A3410]", new: "bg-chip text-muted" } as const;

  const accuracy = run && run.right + run.wrong ? `${Math.round((100 * run.right) / (run.right + run.wrong))}%` : "--";
  const canHint = Boolean(playing && ["walk", "challenge", "battle"].includes(run.mode));

  return (
    <GamePage>
      <GameHeader ns="clef" title={t("clef.title")}>
        {playing ? (
          <GameTag ns="clef">
            {t("clef.hud.region")
              .replace("{level}", run.levelId)
              .replace("{region}", t(`clef.regions.${level.region}.name`))}
          </GameTag>
        ) : null}
      </GameHeader>

      <GameBody
        board={
          <div ref={menuRef} className="flex w-full scroll-mt-[88px] justify-center">
            {playing ? (
              <PlayView game={game} run={run} level={level} region={region} names={names} narrow={narrow} short={short} maxWidth={maxWidth} />
            ) : screen === "settings" ? (
              <ClefSettingsPanel game={game} />
            ) : screen === "songbook" ? (
              <Songbook game={game} names={names} narrow={narrow} maxWidth={maxWidth} />
            ) : screen === "pages" ? (
              <section className="w-full max-w-[720px] py-2">
                <PanelHead title={t("clef.pages.title")} back={t("clef.pages.back")} onBack={game.goToMenu} />
                <p className="mt-2 text-sm font-semibold text-subtle">
                  {t("clef.pages.count").replace("{count}", String(progress.pages.length)).replace("{total}", String(LEVEL_IDS.length))}
                </p>
                <p className="mt-1 text-[15px] text-muted">{t("clef.pages.empty")}</p>
                <ol className="mt-4 grid gap-2">
                  {LEVEL_IDS.filter((id) => progress.pages.includes(id)).map((id) => (
                    <li key={id} className="flex gap-4 rounded-2xl bg-clef-soft p-4 text-base leading-snug text-ink">
                      <span className="font-display font-extrabold text-clef-ink">{id}</span>
                      {messages.clef.stories[id].page}
                    </li>
                  ))}
                </ol>
              </section>
            ) : (
              <ClefMenu game={game} />
            )}
          </div>
        }
        panel={
          <PanelCard>
            <StatRow>
              <Stat label={t("clef.panel.stars")} value={`${totalStars}/${LEVEL_IDS.length * 3}`} />
              <Stat label={t("clef.panel.accuracy")} value={playing ? accuracy : "--"} align="end" />
            </StatRow>
            <ActionGrid cols={4}>
              <ActionButton
                icon={<Lightbulb size={20} />}
                label={t("clef.panel.hint")}
                title={t("clef.panel.hintTitle")}
                onClick={game.hint}
                disabled={!canHint}
              />
              <ActionButton icon={<MapIcon size={20} />} label={t("clef.panel.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
              <ActionButton icon={<Settings size={20} />} label={t("clef.panel.settings")} onClick={game.openSettings} disabled={screen === "settings"} />
              <ActionButton
                icon={settings.sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
                label={t("clef.panel.sound")}
                pressed={settings.sound}
                onClick={() => game.updateSetting("sound", !settings.sound)}
              />
            </ActionGrid>
            {shown.length ? (
              <div className="flex flex-col gap-2 rounded-xl border border-line p-3">
                <PanelTitle>{t("clef.mastery.title")}</PanelTitle>
                {clefs.map(({ clef, notes }) => (
                  <div key={clef} className="flex flex-col gap-1.5">
                    {clefs.length > 1 ? <p className="text-[13px] font-semibold text-muted">{t(`clef.mastery.${clef}`)}</p> : null}
                    <ul className="flex flex-wrap gap-1.5">
                      {notes.map((note) => {
                        const value = state(noteId(note));
                        return (
                          <li key={noteId(note)} title={t(`clef.mastery.${value}`)} className={`rounded-md px-2 py-1 text-[13px] font-bold ${TONE[value]}`}>
                            {noteName(note, names)}
                            <span className="sr-only">: {t(`clef.mastery.${value}`)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-subtle">
                  {(["strong", "weak", "new"] as const).map((value) => (
                    <span key={value} className="inline-flex items-center gap-1.5">
                      <span aria-hidden="true" className={`h-3 w-3 rounded ${TONE[value]}`} />
                      {t(`clef.mastery.${value}`)}
                    </span>
                  ))}
                </p>
                <p className="text-[13px] leading-snug text-muted">{t("clef.mastery.hint")}</p>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => void share()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line-strong text-sm font-semibold text-ink hover:bg-chip"
            >
              <Share2 size={18} aria-hidden="true" />
              {t("clef.panel.share")}
            </button>
            <p role="status" className={copied ? "text-center text-sm font-semibold text-ink" : "sr-only"}>
              {copied ? t("clef.panel.copied") : ""}
            </p>
          </PanelCard>
        }
        below={
          <GameFooter ns="clef" articleSlug="como-ler-partitura">
            <HowToRow text={t("clef.help.walk")} />
            <HowToRow
              keys={
                <KeyChip>
                  <Keyboard size={16} aria-hidden="true" /> A S D F
                </KeyChip>
              }
              keysDevice="pointer"
              text={t("clef.help.keys")}
            />
            <HowToRow text={t("clef.help.doors")} />
            <HowToRow text={t("clef.help.battle")} />
            <HowToRow text={t("clef.help.flame")} />
            <HowToRow text={t("clef.help.hint")} />
          </GameFooter>
        }
      />
    </GamePage>
  );
}
