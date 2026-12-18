"use client";

import { useEffect, useState } from "react";
import { House, Lightbulb, Mouse, Shuffle, Undo2 } from "lucide-react";
import {
  ActionButton,
  ActionGrid,
  BodyPortal,
  GameBody,
  GameFooter,
  GameHeader,
  GamePage,
  GameTag,
  HowToRow,
  KeyChip,
  PanelCard,
  PanelTitle,
  PrimaryButton,
  Stat,
  StatRow,
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { MahjongBoard } from "@/components/mahjong/components/mahjong-board";
import { MahjongMenu } from "@/components/mahjong/components/mahjong-menu";
import { MahjongSettingsPanel } from "@/components/mahjong/components/mahjong-settings-panel";
import { MAHJONG_LAYOUT_IDS, MAHJONG_LAYOUTS } from "@/components/mahjong/game/layouts";
import type { MahjongFace } from "@/components/mahjong/game/types";
import { useMahjongGame } from "@/components/mahjong/hooks/use-mahjong-game";

export const MAHJONG_ARTICLE_SLUG = "historia-do-mahjong-paciencia";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function MahjongGame() {
  const { t } = useLanguage();
  const game = useMahjongGame();
  const { settings, screen, tiles, currentRecord, lastResult, notice } = game;

  const layoutName = (id: string) => t(`mahjong.layouts.${id}`);
  const bestTimeLabel = t("mahjong.menu.bestTime").replace(
    "{value}",
    currentRecord.bestTimeSeconds === null ? t("mahjong.records.none") : formatTime(currentRecord.bestTimeSeconds),
  );
  const winsLabel = t("mahjong.menu.wins").replace("{value}", String(currentRecord.wins));
  const suitNames: Record<MahjongFace["suit"], string> = {
    dots: t("mahjong.suits.dots"),
    bars: t("mahjong.suits.bars"),
    glyphs: t("mahjong.suits.glyphs"),
    winds: t("mahjong.suits.winds"),
    gems: t("mahjong.suits.gems"),
  };

  const share = () => {
    const text = lastResult
      ? t("mahjong.share.message")
          .replace("{layout}", layoutName(lastResult.layout))
          .replace("{time}", formatTime(lastResult.elapsedSeconds))
      : t("mahjong.share.invite");
    void game.shareResult(text);
  };

  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "victory";
  const noticeText = notice ? t(`mahjong.notice.${notice}`) : "";

  return (
    <GamePage>
      <GameHeader ns="mahjong" title={t("mahjong.title")}>
        <GameTag ns="mahjong">{layoutName(settings.layout)}</GameTag>
        <GameTag ns="mahjong" muted>
          {settings.soundEnabled ? t("mahjong.settings.soundOn") : t("mahjong.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <MahjongMenu
              subtitle={t("mahjong.menu.subtitle")}
              tagline={t("mahjong.menu.tagline")}
              layoutLabel={t("mahjong.menu.layout")}
              layouts={MAHJONG_LAYOUT_IDS.map((id) => ({
                id,
                label: layoutName(id),
                detail: t("mahjong.menu.tiles").replace("{count}", String(MAHJONG_LAYOUTS[id].length)),
              }))}
              layout={settings.layout}
              playLabel={t("mahjong.menu.play")}
              settingsLabel={t("mahjong.menu.settings")}
              shareLabel={t("mahjong.menu.share")}
              bestTimeLabel={bestTimeLabel}
              winsLabel={winsLabel}
              onLayout={(id) => game.updateSettingsField("layout", id)}
              onPlay={() => void game.startGame()}
              onSettings={game.openSettings}
              onShare={share}
            />
          ) : screen === "settings" ? (
            <MahjongSettingsPanel
              title={t("mahjong.settings.title")}
              backLabel={t("mahjong.settings.back")}
              soundLabel={t("mahjong.settings.sound")}
              highlightLabel={t("mahjong.settings.highlight")}
              highlightHelp={t("mahjong.settings.highlightHelp")}
              settings={settings}
              onBack={game.closeSettings}
              onFieldChange={game.updateSettingsField}
            />
          ) : (
            <div className="w-full rounded-2xl bg-[#E9F3EC] p-2 sm:p-4">
              <MahjongBoard
                slots={MAHJONG_LAYOUTS[settings.layout]}
                tiles={tiles}
                freeIds={game.freeIds}
                selectedId={game.selectedId}
                hintIds={game.hintIds}
                highlightFree={settings.highlightFree}
                suitNames={suitNames}
                blockedLabel={t("mahjong.board.blocked")}
                boardLabel={t("mahjong.board.label")}
                onSelect={game.selectTile}
              />
            </div>
          )
        }
        panel={
          <PanelCard>
            <StatRow>
              <Stat label={t("mahjong.layout.time")} value={formatTime(game.elapsedSeconds)} />
              <Stat label={t("mahjong.layout.tilesLeft")} value={inGame ? tiles.length : "--"} align="end" />
            </StatRow>

            {screen === "playing" ? (
              <p className="-mt-2 text-sm font-semibold text-muted">
                {t("mahjong.layout.movesAvailable").replace("{count}", String(game.movesAvailable))}
              </p>
            ) : null}

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{t("mahjong.records.title")}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
              <p className="text-sm font-semibold text-ink">{winsLabel}</p>
            </div>

            <ActionGrid cols={4}>
              <ActionButton
                icon={<Lightbulb size={20} />}
                label={t("mahjong.layout.hint")}
                onClick={game.showHint}
                disabled={screen !== "playing"}
              />
              <ActionButton
                icon={<Undo2 size={20} />}
                label={t("mahjong.layout.undo")}
                onClick={game.undo}
                disabled={screen !== "playing" || !game.canUndo}
              />
              <ActionButton
                icon={<Shuffle size={20} />}
                label={t("mahjong.layout.shuffle")}
                onClick={game.shuffle}
                disabled={screen !== "playing"}
              />
              <ActionButton
                icon={<House size={20} />}
                label={t("mahjong.layout.menu")}
                onClick={game.goToMenu}
                disabled={screen === "menu"}
              />
            </ActionGrid>

            <PrimaryButton onClick={() => void game.startGame()}>{t("mahjong.layout.newGame")}</PrimaryButton>

            {noticeText ? (
              <p className="text-sm font-semibold leading-6 text-mahjong-ink" role="status">
                {noticeText}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="mahjong" articleSlug={MAHJONG_ARTICLE_SLUG}>
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("mahjong.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("mahjong.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("mahjong.help.line1")}
            />
            <HowToRow text={t("mahjong.help.line2")} />
            <HowToRow text={t("mahjong.help.line3")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 className="text-center font-display text-2xl font-extrabold text-ink">{t("mahjong.victory.title")}</h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">{t("mahjong.victory.description")}</p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("mahjong.victory.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? game.elapsedSeconds))}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("mahjong.victory.shuffles").replace("{value}", String(lastResult?.shuffles ?? game.shuffles))}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button
                  type="button"
                  onClick={() => void game.startGame()}
                  className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white"
                >
                  {t("mahjong.victory.retry")}
                </button>
                <button type="button" onClick={share} className="min-h-12 rounded-xl bg-mahjong-soft px-4 py-3 font-semibold text-mahjong-ink">
                  {t("mahjong.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("mahjong.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
