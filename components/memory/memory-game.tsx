"use client";

import { useEffect, useState } from "react";
import { House, Mouse, Settings, Share2, Trophy } from "lucide-react";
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
import { MEMORY_LEVEL_ORDER, levelLabel, pairCount } from "@/components/memory/game/engine";
import type { MemoryLevel, MemoryRecord } from "@/components/memory/game/types";
import { MemoryBoard } from "@/components/memory/components/memory-board";
import { MemoryHud } from "@/components/memory/components/memory-hud";
import { MemoryMenu } from "@/components/memory/components/memory-menu";
import { MemorySettingsPanel } from "@/components/memory/components/memory-settings-panel";
import { useMemoryGame } from "@/components/memory/hooks/use-memory-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function MemoryGame() {
  const { t, messages } = useLanguage();
  const {
    settings,
    screen,
    board,
    level,
    elapsedSeconds,
    currentRecord,
    menuRecord,
    newRecord,
    lastResult,
    statusMessage,
    startGame,
    goToMenu,
    openSettings,
    closeSettings,
    updateSettingsField,
    flip,
    shareResult,
  } = useMemoryGame();

  const none = t("memory.records.none");
  const recordLabels = (record: MemoryRecord) => ({
    time: t("memory.menu.bestTime").replace("{value}", record.bestTimeSeconds === null ? none : formatTime(record.bestTimeSeconds)),
    moves: t("memory.menu.bestMoves").replace("{value}", record.bestMoves === null ? none : String(record.bestMoves)),
  });
  const levelNames = Object.fromEntries(
    MEMORY_LEVEL_ORDER.map((key) => [key, t(`memory.levels.${key}`)]),
  ) as Record<MemoryLevel, string>;
  const symbolNames = (messages as unknown as { memory: { symbols: string[] } }).memory.symbols;

  const shareTemplate = t("memory.share.message");
  const copiedMessage = t("memory.share.copied");
  // Fecha o resultado para revisar o tabuleiro final; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  const inGame = screen === "playing" || screen === "victory";
  const shownLevel = inGame ? level : settings.level;
  const shownRecord = recordLabels(inGame ? currentRecord : menuRecord);
  const menuLabels = recordLabels(menuRecord);

  return (
    <GamePage>
      <GameHeader ns="memory" title={t("memory.title")}>
        <GameTag ns="memory">
          {levelNames[shownLevel]} · {levelLabel(shownLevel)}
        </GameTag>
        <GameTag ns="memory" muted>
          {settings.soundEnabled ? t("memory.settings.soundOn") : t("memory.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <MemoryMenu
              subtitle={t("memory.menu.subtitle")}
              tagline={t("memory.menu.tagline")}
              playLabel={`${t("memory.menu.play")} · ${levelNames[settings.level]}`}
              settingsLabel={t("memory.menu.settings")}
              shareLabel={t("memory.menu.share")}
              bestTimeLabel={menuLabels.time}
              bestMovesLabel={menuLabels.moves}
              onPlay={() => void startGame()}
              onSettings={openSettings}
              onShare={() => void shareResult(shareTemplate, copiedMessage)}
            />
          ) : screen === "settings" ? (
            <MemorySettingsPanel
              title={t("memory.settings.title")}
              backLabel={t("memory.settings.back")}
              levelLabel={t("memory.settings.level")}
              levelNames={levelNames}
              pairsLabel={t("memory.settings.pairs")}
              soundLabel={t("memory.settings.sound")}
              animationsLabel={t("memory.settings.animations")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <MemoryBoard
              board={board}
              level={level}
              animationsEnabled={settings.animationsEnabled}
              hiddenLabel={t("memory.board.hidden")}
              cardLabel={(position) => t("memory.board.card").replace("{n}", String(position))}
              symbolNames={symbolNames}
              onFlip={flip}
            />
          )
        }
        panel={
          <PanelCard>
            <MemoryHud
              timeTitle={t("memory.layout.time")}
              movesTitle={t("memory.layout.moves")}
              time={formatTime(elapsedSeconds)}
              moves={board.moves}
            />
            <StatRow>
              <Stat
                label={t("memory.layout.pairs")}
                value={`${inGame ? board.matchedPairs : 0}/${pairCount(shownLevel)}`}
              />
            </StatRow>

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>
                {t("memory.records.title")} · {levelNames[shownLevel]}
              </PanelTitle>
              <p className="text-sm font-semibold text-ink">{shownRecord.time}</p>
              <p className="text-sm font-semibold text-ink">{shownRecord.moves}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("memory.layout.settings")}
                title={t("memory.menu.settings")}
                onClick={openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton
                icon={<Share2 size={20} />}
                label={t("memory.layout.share")}
                title={t("memory.menu.share")}
                onClick={() => void shareResult(shareTemplate, copiedMessage)}
              />
              <ActionButton
                icon={<House size={20} />}
                label={t("memory.layout.menu")}
                onClick={goToMenu}
                disabled={screen === "menu"}
              />
            </ActionGrid>

            <PrimaryButton onClick={() => void startGame()}>{t("memory.layout.newGame")}</PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-memory-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="memory" articleSlug="historia-do-jogo-da-memoria">
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("memory.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("memory.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("memory.help.line1")}
            />
            <HowToRow text={t("memory.help.line2")} />
            <HowToRow text={t("memory.help.line3")} />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4" role="dialog" aria-modal="true" aria-labelledby="memory-victory-title">
            <div className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="memory-victory-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {t("memory.victory.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {t("memory.victory.description").replace("{count}", String(pairCount(level)))}
              </p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="flex items-center justify-center gap-2 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("memory.hud.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                  {newRecord.time ? <RecordBadge label={t("memory.victory.newRecord")} /> : null}
                </div>
                <div className="flex items-center justify-center gap-2 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("memory.hud.moves").replace("{value}", String(lastResult?.moves ?? board.moves))}
                  {newRecord.moves ? <RecordBadge label={t("memory.victory.newRecord")} /> : null}
                </div>
              </div>
              <div className="mt-6 grid gap-2">
                <button type="button" onClick={() => void startGame()} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("memory.victory.retry")}
                </button>
                <button type="button" onClick={() => void shareResult(shareTemplate, copiedMessage)} className="min-h-12 rounded-xl border border-line-strong px-4 py-3 font-semibold text-ink">
                  {t("memory.menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("memory.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}

function RecordBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-memory-soft px-2 py-0.5 text-xs font-bold text-memory-ink">
      <Trophy size={12} aria-hidden="true" />
      {label}
    </span>
  );
}
