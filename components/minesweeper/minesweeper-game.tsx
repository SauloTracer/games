"use client";

import { Bomb, Flag, House, Mouse, Pickaxe, Settings, Share2, Timer } from "lucide-react";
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
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { DifficultyPicker } from "@/components/minesweeper/components/difficulty-picker";
import { MinesweeperBoard } from "@/components/minesweeper/components/minesweeper-board";
import { MinesweeperHud } from "@/components/minesweeper/components/minesweeper-hud";
import { MinesweeperMenu } from "@/components/minesweeper/components/minesweeper-menu";
import { MinesweeperSettingsPanel } from "@/components/minesweeper/components/minesweeper-settings-panel";
import type { MinesweeperDifficulty, MinesweeperTool } from "@/components/minesweeper/game/types";
import { useMinesweeperGame } from "@/components/minesweeper/hooks/use-minesweeper-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function MinesweeperGame() {
  const { t } = useLanguage();
  const {
    settings,
    screen,
    board,
    tool,
    setTool,
    elapsedSeconds,
    minesLeft,
    currentRecord,
    lastResult,
    overlayOpen,
    statusMessage,
    startGame,
    restartGame,
    goToMenu,
    openSettings,
    closeSettings,
    closeOverlay,
    updateSettingsField,
    pressCell,
    altPressCell,
    shareResult,
  } = useMinesweeperGame();

  const difficultyLabel = (difficulty: MinesweeperDifficulty) => t(`minesweeper.difficulty.${difficulty}`);
  const detailLabel = (size: string, mines: number) =>
    t("minesweeper.difficulty.detail").replace("{size}", size).replace("{mines}", String(mines));

  const bestTimeLabel = t("minesweeper.menu.bestTime").replace(
    "{value}",
    currentRecord.bestTimeSeconds === null ? t("minesweeper.records.none") : formatTime(currentRecord.bestTimeSeconds),
  );
  const winsLabel = t("minesweeper.menu.wins")
    .replace("{wins}", String(currentRecord.wins))
    .replace("{played}", String(currentRecord.played));

  const share = () =>
    void shareResult(
      { won: t("minesweeper.share.won"), lost: t("minesweeper.share.lost"), difficultyLabel },
      t("minesweeper.share.copied"),
    );

  const inGame = screen === "playing" || screen === "victory" || screen === "defeat";
  const finished = screen === "victory" || screen === "defeat" ? screen : null;

  const picker = (
    <DifficultyPicker
      label={t("minesweeper.settings.difficulty")}
      value={settings.difficulty}
      difficultyLabel={difficultyLabel}
      detailLabel={detailLabel}
      onChange={(difficulty) => updateSettingsField("difficulty", difficulty)}
    />
  );

  const toolOptions: { key: MinesweeperTool; label: string; icon: typeof Flag }[] = [
    { key: "reveal", label: t("minesweeper.tool.reveal"), icon: Pickaxe },
    { key: "flag", label: t("minesweeper.tool.flag"), icon: Flag },
  ];

  return (
    <GamePage>
      <GameHeader ns="minesweeper" title={t("minesweeper.title")}>
        <GameTag ns="minesweeper">{difficultyLabel(settings.difficulty)}</GameTag>
        <GameTag ns="minesweeper" muted>
          {settings.soundEnabled ? t("minesweeper.settings.soundOn") : t("minesweeper.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <MinesweeperMenu
              subtitle={t("minesweeper.menu.subtitle")}
              tagline={t("minesweeper.menu.tagline")}
              picker={picker}
              playLabel={t("minesweeper.menu.play")}
              settingsLabel={t("minesweeper.menu.settings")}
              shareLabel={t("minesweeper.menu.share")}
              bestTimeLabel={bestTimeLabel}
              winsLabel={winsLabel}
              onPlay={() => void startGame()}
              onSettings={openSettings}
              onShare={share}
            />
          ) : screen === "settings" ? (
            <MinesweeperSettingsPanel
              title={t("minesweeper.settings.title")}
              backLabel={t("minesweeper.settings.back")}
              difficultyLabel={t("minesweeper.settings.difficulty")}
              picker={picker}
              soundLabel={t("minesweeper.settings.sound")}
              vibrationLabel={t("minesweeper.settings.vibration")}
              settings={settings}
              onBack={closeSettings}
              onFieldChange={updateSettingsField}
            />
          ) : (
            <div className="flex w-full flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div role="radiogroup" aria-label={t("minesweeper.tool.label")} className="flex gap-1 rounded-xl border border-line bg-surface p-1">
                  {toolOptions.map(({ key, label, icon: Icon }) => {
                    const active = tool === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setTool(key)}
                        disabled={finished !== null}
                        className={`inline-flex h-11 items-center gap-2 rounded-[9px] px-4 text-sm font-semibold transition disabled:opacity-50 ${
                          active ? "bg-ink text-white" : "bg-transparent text-ink hover:bg-chip"
                        }`}
                      >
                        <Icon size={16} aria-hidden="true" />
                        {label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 min-[900px]:hidden" aria-hidden="true">
                  <span className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-minesweeper-soft px-3 font-display text-lg font-extrabold tabular-nums text-minesweeper-ink">
                    <Bomb size={16} />
                    {minesLeft}
                  </span>
                  <span className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-chip px-3 font-display text-lg font-extrabold tabular-nums text-ink">
                    <Timer size={16} />
                    {formatTime(elapsedSeconds)}
                  </span>
                </div>
              </div>

              <MinesweeperBoard
                board={board}
                difficulty={settings.difficulty}
                finished={finished}
                label={t("minesweeper.board.label")}
                describeCell={(row, col, state) =>
                  t("minesweeper.board.cell")
                    .replace("{row}", String(row))
                    .replace("{col}", String(col))
                    .replace("{state}", state)
                }
                stateLabels={{
                  hidden: t("minesweeper.board.hidden"),
                  flagged: t("minesweeper.board.flagged"),
                  mine: t("minesweeper.board.mine"),
                  empty: t("minesweeper.board.empty"),
                  wrongFlag: t("minesweeper.board.wrongFlag"),
                }}
                onPress={pressCell}
                onAltPress={altPressCell}
              />
            </div>
          )
        }
        panel={
          <PanelCard>
            <MinesweeperHud
              timeTitle={t("minesweeper.layout.time")}
              minesTitle={t("minesweeper.layout.mines")}
              time={formatTime(elapsedSeconds)}
              minesLeft={minesLeft}
            />

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>
                {t("minesweeper.records.title")} · {difficultyLabel(settings.difficulty)}
              </PanelTitle>
              <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
              <p className="text-sm font-semibold text-ink">{winsLabel}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("minesweeper.layout.settings")}
                title={t("minesweeper.menu.settings")}
                onClick={openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton
                icon={<Share2 size={20} />}
                label={t("minesweeper.layout.share")}
                onClick={share}
                title={t("minesweeper.menu.share")}
              />
              <ActionButton
                icon={<House size={20} />}
                label={t("minesweeper.layout.menu")}
                onClick={goToMenu}
                disabled={screen === "menu"}
              />
            </ActionGrid>

            <PrimaryButton onClick={() => void (inGame ? restartGame() : startGame())}>
              {t("minesweeper.layout.newGame")}
            </PrimaryButton>

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-minesweeper-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="minesweeper" articleSlug="historia-do-campo-minado">
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("minesweeper.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("minesweeper.layout.keyRightClick")}</KeyChip>
                  <KeyChip>F</KeyChip>
                </>
              }
              text={t("minesweeper.help.desktop")}
            />
            <HowToRow
              device="touch"
              keys={
                <>
                  <KeyChip>{t("minesweeper.layout.keyTap")}</KeyChip>
                  <KeyChip>{t("minesweeper.layout.keyLongPress")}</KeyChip>
                </>
              }
              text={t("minesweeper.help.mobile")}
            />
            <HowToRow text={t("minesweeper.help.numbers")} />
            <HowToRow text={t("minesweeper.help.chord")} />
          </GameFooter>
        }
      />

      {finished && overlayOpen ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="minesweeper-result-title"
              className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card"
            >
              <h2 id="minesweeper-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {finished === "victory" ? t("minesweeper.victory.title") : t("minesweeper.defeat.title")}
              </h2>
              <p className="mt-4 text-center text-sm leading-6 text-muted">
                {finished === "victory" ? t("minesweeper.victory.description") : t("minesweeper.defeat.description")}
              </p>
              <div className="mt-6 grid gap-2 text-center">
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {difficultyLabel(lastResult?.difficulty ?? settings.difficulty)}
                </div>
                <div className="rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("minesweeper.hud.time").replace("{value}", formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds))}
                </div>
                {finished === "victory" && currentRecord.bestTimeSeconds !== null && lastResult?.elapsedSeconds === currentRecord.bestTimeSeconds ? (
                  <div className="rounded-xl bg-minesweeper-soft px-4 py-3 font-semibold text-minesweeper-ink">
                    {t("minesweeper.victory.newRecord")}
                  </div>
                ) : null}
              </div>
              <div className="mt-6 grid gap-2">
                <button type="button" onClick={() => void restartGame()} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("minesweeper.victory.retry")}
                </button>
                <button type="button" onClick={closeOverlay} className="min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-3 font-semibold text-ink">
                  {t("minesweeper.victory.viewBoard")}
                </button>
                <button type="button" onClick={goToMenu} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("minesweeper.victory.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
