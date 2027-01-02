"use client";

import { useEffect, useState } from "react";
import { House, Mouse, Settings, Share2 } from "lucide-react";
import {
  ActionButton,
  ActionGrid,
  BodyPortal,
  EndGameLinks,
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
import { JigsawMenu } from "@/components/jigsaw/components/jigsaw-menu";
import { JigsawSettingsPanel } from "@/components/jigsaw/components/jigsaw-settings-panel";
import { JigsawTable } from "@/components/jigsaw/components/jigsaw-table";
import { getArtwork, thumbUrl } from "@/components/jigsaw/game/artworks";
import { lockedCount } from "@/components/jigsaw/game/engine";
import { useJigsawGame } from "@/components/jigsaw/hooks/use-jigsaw-game";
import { recordKey } from "@/components/jigsaw/services/storage";
import { useLanguage } from "@/components/language-provider";

function formatTime(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const rest = [Math.floor((totalSeconds % 3600) / 60), totalSeconds % 60].map((value) => String(value).padStart(2, "0")).join(":");
  return hours ? `${hours}:${rest}` : rest;
}

export function JigsawGame() {
  const { t } = useLanguage();
  const jigsaw = useJigsawGame();
  const { settings, screen, game, assets, elapsedSeconds, records, notice } = jigsaw;
  const [target, setTarget] = useState(48);

  // Fecha o resultado para ver o quadro pronto; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);

  const inGame = (screen === "playing" || screen === "victory") && game !== null && assets !== null;
  const shownId = inGame ? game.artId : jigsaw.artId;
  const art = getArtwork(shownId);
  const title = t(`jigsaw.artworks.${shownId}`);
  const placed = game ? lockedCount(game) : 0;
  const total = game?.pieces.length ?? 0;
  const best = game ? records[recordKey(game.artId, total)] : undefined;
  const message = notice ? t(`jigsaw.status.${notice}`) : "";

  const share = () => {
    const text =
      screen === "victory"
        ? t("jigsaw.share.message").replace("{title}", title).replace("{count}", String(total)).replace("{time}", formatTime(elapsedSeconds))
        : t("jigsaw.share.invite").replace("{title}", title);
    void jigsaw.shareResult(text, shownId);
  };

  return (
    <GamePage>
      <GameHeader ns="jigsaw" title={t("jigsaw.title")}>
        {inGame ? <GameTag ns="jigsaw">{t("jigsaw.layout.piecesTag").replace("{count}", String(total))}</GameTag> : null}
        <GameTag ns="jigsaw" muted>
          {settings.soundEnabled ? t("jigsaw.settings.soundOn") : t("jigsaw.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <JigsawSettingsPanel
              title={t("chrome.settings")}
              backLabel={t("jigsaw.settings.back")}
              options={[
                { field: "guide", label: t("jigsaw.settings.guide"), hint: t("jigsaw.settings.guideHint") },
                { field: "soundEnabled", label: t("jigsaw.settings.sound") },
              ]}
              settings={settings}
              onBack={jigsaw.closeSettings}
              onFieldChange={jigsaw.updateSettings}
            />
          ) : inGame ? (
            <JigsawTable
              key={`${game.artId}:${game.seed}`}
              state={game}
              assets={assets}
              guide={settings.guide}
              title={title}
              onPlace={jigsaw.dropFromTray}
              onDrop={jigsaw.dropOnTable}
              onStore={jigsaw.store}
              onSpread={jigsaw.spread}
              onCollect={jigsaw.collect}
              onCreateBox={jigsaw.createBox}
              onRenameBox={jigsaw.renameBox}
              onDeleteBox={jigsaw.deleteBox}
            />
          ) : (
            <JigsawMenu
              artId={jigsaw.artId}
              target={target}
              saves={jigsaw.saves}
              records={records}
              loading={jigsaw.loading}
              message={message}
              formatTime={formatTime}
              onPickArt={jigsaw.setArtId}
              onPickTarget={setTarget}
              onStart={() => void jigsaw.startGame(jigsaw.artId, target)}
              onContinue={() => void jigsaw.continueGame(jigsaw.artId)}
              onSettings={jigsaw.openSettings}
              onShare={share}
            />
          )
        }
        panel={
          <PanelCard>
            <StatRow>
              <Stat label={t("jigsaw.layout.time")} value={formatTime(inGame ? elapsedSeconds : 0)} />
              <Stat label={t("jigsaw.layout.placed")} value={inGame ? `${placed}/${total}` : "--"} align="end" />
            </StatRow>
            <div
              role="progressbar"
              aria-label={t("jigsaw.layout.placed")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={inGame ? Math.floor((placed / total) * 100) : 0}
              className="h-2 overflow-hidden rounded-full bg-chip"
            >
              <div className="h-full rounded-full bg-jigsaw transition-all" style={{ width: inGame ? `${(placed / total) * 100}%` : 0 }} />
            </div>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("jigsaw.layout.artwork")}</PanelTitle>
              {inGame ? <img src={thumbUrl(shownId)} alt={title} className="mx-auto max-h-56 max-w-full rounded-lg" /> : null}
              <p className="text-sm font-semibold leading-5 text-ink">
                {title}
                <span className="block font-normal text-muted">
                  {art.artist}, {art.year}
                </span>
              </p>
              {inGame && best !== undefined ? (
                <p className="text-sm font-semibold text-ink">{t("jigsaw.menu.best").replace("{value}", formatTime(best))}</p>
              ) : null}
            </div>

            <ActionGrid cols={3}>
              <ActionButton icon={<Settings size={20} />} label={t("chrome.settings")} onClick={jigsaw.openSettings} pressed={screen === "settings"} />
              <ActionButton icon={<Share2 size={20} />} label={t("jigsaw.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("jigsaw.layout.menu")} onClick={jigsaw.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>
            <p className="text-sm leading-6 text-muted">{t("jigsaw.layout.autosave")}</p>
          </PanelCard>
        }
        below={
          <GameFooter ns="jigsaw" articleSlug="historia-do-quebra-cabeca">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("jigsaw.help.keyDrag")}
                  </KeyChip>
                  <KeyChip>{t("jigsaw.help.keyWheel")}</KeyChip>
                </>
              }
              text={t("jigsaw.help.mouse")}
              device="pointer"
            />
            <HowToRow keys={<KeyChip>{t("jigsaw.help.keyTouch")}</KeyChip>} text={t("jigsaw.help.touch")} device="touch" />
            <HowToRow text={t("jigsaw.help.filters")} />
            <HowToRow text={t("jigsaw.help.boxes")} />
            <HowToRow text={t("jigsaw.help.groups")} />
            <HowToRow text={t("jigsaw.help.credits")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" && game ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="jigsaw-victory" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="jigsaw-victory" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("jigsaw.victory.title")}
              </h2>
              <img src={thumbUrl(game.artId)} alt="" className="mx-auto mt-4 max-h-44 max-w-full rounded-lg" />
              <p className="mt-3 text-center text-sm leading-6 text-muted">
                <span className="font-semibold text-ink">{title}</span>
                <br />
                {art.artist}, {art.year}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-chip px-3 py-3 font-semibold text-ink">{t("jigsaw.layout.piecesTag").replace("{count}", String(total))}</div>
                <div className="rounded-xl bg-chip px-3 py-3 font-semibold text-ink">{formatTime(elapsedSeconds)}</div>
              </div>
              {jigsaw.newRecord ? <p className="mt-3 text-center text-sm font-bold text-jigsaw-ink">{t("jigsaw.victory.record")}</p> : null}
              <div className="mt-5 grid gap-2">
                <button type="button" onClick={jigsaw.goToMenu} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("jigsaw.victory.another")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl bg-jigsaw-soft px-4 py-3 font-semibold text-jigsaw-ink">
                  {notice === "copied" ? t("jigsaw.status.copied") : t("jigsaw.layout.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <EndGameLinks menuLabel={t("jigsaw.victory.menu")} onMenu={jigsaw.goToMenu} onSettings={jigsaw.openSettings} />
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
