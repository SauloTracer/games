"use client";

import { Dices, House, Keyboard, Settings, Share2 } from "lucide-react";
import { useEffect } from "react";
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
  PrimaryButton,
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { LudoBoard } from "@/components/ludo/components/ludo-board";
import { LudoDie } from "@/components/ludo/components/ludo-die";
import { LudoMenu } from "@/components/ludo/components/ludo-menu";
import { LUDO_COLORS, LudoPieceIcon } from "@/components/ludo/components/ludo-piece";
import { LudoSettingsPanel } from "@/components/ludo/components/ludo-settings-panel";
import { COLORS, HOME, isPlaying } from "@/components/ludo/game/engine";
import type { LudoColor } from "@/components/ludo/game/types";
import { useLudoGame } from "@/components/ludo/hooks/use-ludo-game";

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
}

export function LudoGame() {
  const { t } = useLanguage();
  const game = useLudoGame();
  const { settings, screen, state, shownPieces, rolling, isHumanTurn, canRoll, movable, record, roll } = game;

  const colorName = (color: LudoColor) => t(`ludo.colors.${color}`);
  const soloHuman = (state?.seats ?? settings.seats).filter((seat) => seat === "human").length === 1;
  /** Nome digitado para a cor, ou "" quando não há (ou quando quem joga é o computador). */
  const customName = (color: LudoColor) => (state?.seats[color] === "human" ? settings.names[color].trim() : "");
  const playerName = (color: LudoColor) => customName(color) || colorName(color);
  const isYou = (color: LudoColor) => soloHuman && state?.seats[color] === "human";
  const over = state?.phase === "over";
  const winner = over ? state.ranking[0] : undefined;
  const inMatch = state !== null && (!over || screen === "playing");

  // Espaço ou D jogam o dado, menos quando o foco está em outro controle.
  useEffect(() => {
    if (!canRoll) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || target?.closest("input, select, textarea, a, button, [role=button]")) return;
      if (event.key === " " || event.key.toLowerCase() === "d") {
        event.preventDefault();
        roll();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canRoll, roll]);

  const winText = (color: LudoColor) =>
    isYou(color) ? t("ludo.result.youWin") : fill(t("ludo.result.wins"), { color: playerName(color) });

  const turnTitle = () => {
    if (!state) return "";
    if (winner !== undefined) return winText(winner);
    return isYou(state.turn) ? t("ludo.hud.yourTurn") : fill(t(customName(state.turn) ? "ludo.hud.turnOfName" : "ludo.hud.turnOf"), { color: playerName(state.turn) });
  };

  const eventText = () => {
    const event = state?.event;
    if (!event) return "";
    const values = { color: playerName(event.color), victim: "victim" in event ? playerName(event.victim) : "" };
    return fill(t(`ludo.event.${event.type}`), values);
  };

  const hint = () => {
    if (!state || over) return "";
    if (rolling) return t("ludo.hud.rolling");
    if (state.phase === "pass") return eventText();
    if (state.phase === "move") return movable.length ? fill(t("ludo.hud.choose"), { dice: state.dice ?? "" }) : fill(t("ludo.hud.rolled"), { dice: state.dice ?? "" });
    const prompt = isHumanTurn ? t("ludo.hud.roll") : "";
    return [eventText(), prompt].filter(Boolean).join(" ") || t("ludo.hud.cpuThinking");
  };

  const share = () => {
    const text =
      winner === undefined
        ? t("ludo.share.invite")
        : soloHuman
          ? t(isYou(winner) ? "ludo.share.win" : "ludo.share.loss")
          : fill(t(customName(winner) ? "ludo.share.localName" : "ludo.share.local"), { color: playerName(winner) });
    void game.shareResult(text, t("ludo.share.copied"));
  };

  const turnColor = LUDO_COLORS[winner ?? state?.turn ?? 0];

  return (
    <GamePage>
      <GameHeader ns="ludo" title={t("ludo.title")}>
        {(screen !== "menu" && state ? state.seats : settings.seats).includes("cpu") ? (
          <GameTag ns="ludo">{fill(t("ludo.hud.cpuLevel"), { difficulty: t(`ludo.difficulty.${settings.difficulty}`) })}</GameTag>
        ) : (
          <GameTag ns="ludo">{t("ludo.hud.sameDevice")}</GameTag>
        )}
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <LudoSettingsPanel
              settings={settings}
              onBack={game.toggleSettings}
              onFieldChange={game.updateSettingsField}
              onRuleChange={game.updateRule}
            />
          ) : screen === "menu" || !state || !shownPieces ? (
            <LudoMenu
              seats={settings.seats}
              names={settings.names}
              difficulty={settings.difficulty}
              canStart={game.canStart}
              canResume={game.canResume}
              colorName={colorName}
              onPeopleChange={game.setPeople}
              onSeatChange={game.setSeat}
              onNameChange={game.setName}
              onDifficultyChange={(value) => game.updateSettingsField("difficulty", value)}
              onPlay={game.startGame}
              onResume={game.resumeGame}
              onSettings={game.toggleSettings}
            />
          ) : (
            <div className="flex w-full max-w-[min(620px,max(300px,calc(100svh-250px)))] min-[900px]:max-w-[min(620px,max(360px,calc(100svh-345px)))] flex-col gap-3">
              <LudoBoard
                seats={state.seats}
                pieces={shownPieces}
                pieceCount={state.rules.pieces}
                turn={state.turn}
                movable={movable}
                stepMs={game.stepMs}
                colorName={colorName}
                onMove={game.move}
              />
              <div
                className="flex min-h-[84px] items-center gap-3 rounded-2xl border-2 p-2 pl-3"
                style={{ borderColor: turnColor.fill, backgroundColor: turnColor.soft }}
              >
                <LudoPieceIcon color={winner ?? state.turn} className="h-9 w-9" />
                <div className="min-w-0 flex-1" role="status" aria-live="polite">
                  <p className="font-display text-lg font-extrabold leading-tight text-ink">{turnTitle()}</p>
                  <p className="text-sm font-medium leading-snug text-ink">{hint()}</p>
                </div>
                <button
                  type="button"
                  onClick={roll}
                  aria-disabled={!canRoll}
                  aria-label={canRoll ? t("ludo.hud.rollButton") : fill(t("ludo.hud.dieShows"), { dice: state.dice ?? "-" })}
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    canRoll ? "bg-ink shadow-card hover:scale-105 active:scale-95" : "cursor-default"
                  }`}
                  style={{ touchAction: "manipulation" }}
                >
                  <LudoDie value={state.dice} rolling={rolling} color={turnColor.dark} className="h-[52px] w-[52px]" />
                </button>
              </div>
            </div>
          )
        }
        panel={
          <PanelCard>
            {inMatch && state ? (
              <div className="flex flex-col gap-2">
                <PanelTitle>{t("ludo.panel.players")}</PanelTitle>
                <ul className="flex flex-col gap-1.5">
                  {COLORS.filter((color) => isPlaying(state, color)).map((color) => {
                    const place = state.ranking.indexOf(color);
                    const home = state.pieces[color].filter((piece) => piece === HOME).length;
                    const current = color === state.turn && !over;
                    return (
                      <li
                        key={color}
                        aria-current={current ? "true" : undefined}
                        className={`flex items-center gap-2.5 rounded-xl border-2 px-3 py-2 ${current ? "border-ink bg-surface" : "border-transparent bg-chip"}`}
                      >
                        <LudoPieceIcon color={color} />
                        <span className="min-w-0 flex-1 text-sm font-bold leading-tight text-ink">
                          <span className="block break-words">{playerName(color)}</span>
                          <span className="block text-xs font-medium text-muted">
                            {[
                              customName(color) ? colorName(color) : "",
                              isYou(color) ? t("ludo.panel.you") : customName(color) ? "" : t(`ludo.seat.${state.seats[color]}`),
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </span>
                        <span className="text-right text-sm font-bold tabular-nums text-ink">
                          {place >= 0
                            ? fill(t("ludo.panel.place"), { n: place + 1 })
                            : fill(t("ludo.panel.home"), { count: home, total: state.rules.pieces })}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            {soloHuman || !inMatch ? (
              <div className="flex flex-col gap-1 rounded-xl bg-ludo-soft p-3 text-sm font-semibold text-ludo-ink">
                <PanelTitle>{t("ludo.records.title")}</PanelTitle>
                <p>{fill(t("ludo.records.summary"), { wins: record.wins, losses: record.losses })}</p>
                <p>{fill(t("ludo.records.bestStreak"), { value: record.bestStreak })}</p>
              </div>
            ) : null}

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("ludo.layout.settings")}
                onClick={game.toggleSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("ludo.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("ludo.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            {over && screen === "playing" ? <PrimaryButton onClick={game.startGame}>{t("ludo.result.retry")}</PrimaryButton> : null}

            {game.statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-ludo-ink" role="status">
                {game.statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="ludo" articleSlug="historia-do-ludo">
            <HowToRow
              keys={
                <KeyChip>
                  <Dices size={14} aria-hidden="true" />
                  {t("ludo.help.die")}
                </KeyChip>
              }
              text={t("ludo.help.line1")}
            />
            <HowToRow text={t("ludo.help.line2")} />
            <HowToRow text={t("ludo.help.line3")} />
            <HowToRow text={t("ludo.help.line4")} />
            <HowToRow text={t("ludo.help.line5")} />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />
                    {t("ludo.help.space")}
                  </KeyChip>
                  <KeyChip>Tab + Enter</KeyChip>
                </>
              }
              text={t("ludo.help.keyboard")}
            />
          </GameFooter>
        }
      />

      {game.resultOpen && screen === "playing" && state && winner !== undefined ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ludo-result-title"
              className="max-h-full w-full max-w-md overflow-y-auto rounded-[20px] bg-surface p-6 shadow-card"
            >
              <div className="flex justify-center">
                <LudoPieceIcon color={winner} className="h-14 w-14" />
              </div>
              <h2 id="ludo-result-title" className="mt-3 text-center font-display text-2xl font-extrabold text-ink">
                {winText(winner)}
              </h2>
              <p className="mt-2 text-center text-sm leading-6 text-muted">{fill(t("ludo.result.rolls"), { value: state.rolls })}</p>
              {state.ranking.length > 1 ? (
                <ol className="mt-4 grid gap-2">
                  {state.ranking.map((color, index) => (
                    <li key={color} className="flex items-center gap-3 rounded-xl bg-chip px-4 py-2.5 font-semibold text-ink">
                      <span className="tabular-nums">{fill(t("ludo.panel.place"), { n: index + 1 })}</span>
                      <LudoPieceIcon color={color} />
                      <span className="min-w-0 break-words">{playerName(color)}</span>
                    </li>
                  ))}
                </ol>
              ) : null}
              <div className="mt-6 grid gap-2">
                <button type="button" autoFocus onClick={game.startGame} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("ludo.result.retry")}
                </button>
                {game.canPlayOn ? (
                  <button type="button" onClick={game.playOn} className="min-h-12 rounded-xl bg-ludo-soft px-4 py-3 font-semibold text-ludo-ink">
                    {t("ludo.result.playOn")}
                  </button>
                ) : null}
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={game.closeResult} className="min-h-12 rounded-xl bg-chip px-3 py-3 font-semibold text-ink">
                    {t("chrome.reviewBoard")}
                  </button>
                  <button type="button" onClick={share} className="min-h-12 rounded-xl bg-chip px-3 py-3 font-semibold text-ink">
                    {t("ludo.layout.share")}
                  </button>
                </div>
                <EndGameLinks menuLabel={t("ludo.result.menu")} onMenu={game.goToMenu} onSettings={game.toggleSettings} />
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
