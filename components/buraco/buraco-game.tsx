"use client";

import { House, Settings, Share2, X } from "lucide-react";
import { CardFan } from "@/components/buraco/components/buraco-card";
import { BuracoRulesSummary } from "@/components/buraco/components/buraco-rules-form";
import { BuracoMenu } from "@/components/buraco/components/buraco-menu";
import { BuracoSettingsPanel } from "@/components/buraco/components/buraco-settings-panel";
import { BuracoTable } from "@/components/buraco/components/buraco-table";
import {
  arrangeMeld,
  canRefuse,
  hasRequiredCanasta,
  isJoker,
  isVulnerable,
  openingMissing,
  openingPending,
  rankOf,
  roundScore,
  suitOf,
  teamOf,
  totals,
  variantOf,
} from "@/components/buraco/game/engine";
import type { Card, MeldUse, Seat, Team } from "@/components/buraco/game/types";
import { useBuracoGame } from "@/components/buraco/hooks/use-buraco-game";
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
  PanelCard,
  PanelTitle,
  PrimaryButton,
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { rankLabel } from "@/components/solitaire/components/playing-card";

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
}

export function BuracoGame() {
  const { t } = useLanguage();
  const game = useBuracoGame();
  const { settings, screen, state, record, winner, error, myTurn } = game;

  const inMatch = screen !== "menu" && state !== null;
  const mode = inMatch ? state.mode : settings.mode;
  const rules = inMatch ? state.rules : settings.rules;
  const over = state?.phase === "over";
  const points = state ? (over ? totals(state) : state.scores) : [0, 0];

  const cardName = (card: Card) =>
    isJoker(card) ? t("buraco.cards.joker") : fill(t("buraco.cards.name"), { rank: rankLabel(rankOf(card)), suit: t(`buraco.cards.suit${suitOf(card)}`) });
  const seatName = (seat: Seat) => {
    if (seat === 0) return t("buraco.seat.you");
    if (mode === "solo") return t("buraco.seat.cpu");
    return t(`buraco.seat.${seat === 2 ? "partner" : seat === 1 ? "rival1" : "rival2"}`);
  };
  const teamName = (team: Team) =>
    mode === "solo" ? t(team === 0 ? "buraco.seat.you" : "buraco.seat.cpu") : t(team === 0 ? "buraco.team.us" : "buraco.team.them");

  const eventText = () => {
    if (!state) return "";
    const { event } = state;
    const key = event.seat === 0 ? "you" : "event";
    if (event.type === "deal" || (event.seat === 0 && !["morto", "canasta", "out", "stockOut"].includes(event.type))) return "";
    return fill(t(`buraco.${key}.${event.type}`), {
      name: seatName(event.seat),
      count: "count" in event ? event.count : "",
      card: "card" in event ? cardName(event.card) : "",
    });
  };

  const status = () => {
    if (!state) return "";
    if (over) return winner === null ? t("buraco.hud.roundOver") : resultTitle();
    return state.turn === 0 ? t("buraco.hud.yourTurn") : fill(t("buraco.hud.turnOf"), { name: seatName(state.turn) });
  };

  const hint = () => {
    if (!state) return "";
    if (error) return fill(t(`buraco.error.${error}`), { missing: openingMissing(state), canasta: t(`buraco.settings.goOut_${rules.goOut}`).toLowerCase() });
    if (!myTurn) return eventText();
    if (state.phase === "draw") {
      const base = !state.pile.length || state.pileBlocked ? "drawStock" : rules.pile === "free" ? "drawFree" : "drawJustified";
      return [eventText(), t(`buraco.hud.${base}`)].filter(Boolean).join(" ");
    }
    if (canRefuse(state)) return t("buraco.hud.refuse");
    if (openingPending(state)) return fill(t("buraco.hud.openingPending"), { missing: openingMissing(state) });
    if (openingMissing(state) > 0) return t("buraco.hud.opening");
    return [eventText(), t("buraco.hud.play")].filter(Boolean).join(" ");
  };

  const resultTitle = () => {
    if (winner !== null) return t(`buraco.result.${winner === 0 ? "win" : "loss"}${mode === "pairs" ? "Pairs" : ""}`);
    if (!state) return "";
    if (state.outSeat === null) return t("buraco.result.stockOut");
    return state.outSeat === 0 ? t("buraco.result.youOut") : fill(t("buraco.result.wentOut"), { name: seatName(state.outSeat) });
  };

  const share = () => {
    const text = winner === null ? t("buraco.share.invite") : fill(t(`buraco.share.${winner === 0 ? "win" : "loss"}`), { ours: points[0], theirs: points[1] });
    void game.shareResult(text, t("buraco.share.copied"));
  };

  const variantLabel = t(`buraco.variant.${variantOf(rules) ?? "custom"}`);
  const advance = winner === null ? game.startNextRound : game.startGame;
  const advanceLabel = t(winner === null ? "buraco.result.nextRound" : "buraco.result.retry");
  const breakdown = state && over ? ([0, 1] as Team[]).map((team) => roundScore(state, team)) : null;

  /** Como o jogo fica depois de justificar o lixo desta forma. */
  const previewOf = (use: MeldUse) => {
    const old = use.meld === undefined || !state ? undefined : state.melds[0][use.meld];
    return arrangeMeld([...(old?.cards ?? []), ...use.cards], rules, old?.kind);
  };

  return (
    <GamePage>
      <GameHeader ns="buraco" title={t("buraco.title")}>
        <GameTag ns="buraco">{`${t(`buraco.mode.${mode}`)} · ${variantLabel}`}</GameTag>
        <GameTag ns="buraco" muted>
          {t(`buraco.difficulty.${settings.difficulty}`)}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <BuracoSettingsPanel
              settings={settings}
              onBack={game.toggleSettings}
              onFieldChange={game.updateSettingsField}
              onRulesChange={game.updateRules}
            />
          ) : screen === "menu" || !state ? (
            <BuracoMenu
              settings={settings}
              canResume={game.canResume}
              onFieldChange={game.updateSettingsField}
              onRulesChange={game.updateRules}
              onPlay={game.startGame}
              onResume={game.resumeGame}
              onSettings={game.toggleSettings}
            />
          ) : (
            <BuracoTable
              state={state}
              selected={game.selected}
              myTurn={myTurn}
              sort={settings.sort}
              status={status()}
              hint={hint()}
              hintIsError={error !== null}
              seatName={seatName}
              cardName={cardName}
              onToggleCard={game.toggleCard}
              onDraw={game.draw}
              onTakePile={game.takePile}
              onLayDown={game.layDown}
              onAddTo={game.addTo}
              onDiscard={game.discard}
              onUndo={game.undo}
              onRefuse={game.refuse}
              onSort={() => game.updateSettingsField("sort", settings.sort === "suit" ? "rank" : "suit")}
            />
          )
        }
        panel={
          <PanelCard>
            {inMatch ? (
              <div className="flex flex-col gap-2">
                <PanelTitle>
                  {rules.target
                    ? fill(t("buraco.panel.scoreTo"), { round: state.round, target: rules.target })
                    : t("buraco.panel.singleRound")}
                </PanelTitle>
                <ul className="grid grid-cols-2 gap-2">
                  {([0, 1] as Team[]).map((team) => (
                    <li key={team} className={`rounded-xl px-3 py-2 ${team === 0 ? "bg-buraco-soft" : "bg-chip"}`}>
                      <span className="block text-sm font-bold text-ink">{teamName(team)}</span>
                      <span className="block font-display text-[26px] font-extrabold leading-tight tabular-nums text-ink">{points[team]}</span>
                      <span className="block text-xs font-medium text-muted">
                        {t(
                          !over && isVulnerable(state, team) && state.melds[team].length === 0
                            ? "buraco.panel.vulnerable"
                            : hasRequiredCanasta(state, team)
                              ? "buraco.panel.canGoOut"
                              : "buraco.panel.needsCanasta",
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                <details className="text-sm text-muted">
                  <summary className="cursor-pointer py-1.5 font-semibold text-ink">{t("buraco.menu.matchRules")}</summary>
                  <div className="pt-1.5">
                    <BuracoRulesSummary rules={rules} />
                  </div>
                </details>
              </div>
            ) : null}

            <div className="flex flex-col gap-1 rounded-xl bg-buraco-soft p-3 text-sm font-semibold text-buraco-ink">
              <PanelTitle>{t("buraco.records.title")}</PanelTitle>
              <p>{fill(t("buraco.records.summary"), { wins: record.wins, losses: record.losses })}</p>
              <p>{fill(t("buraco.records.bestStreak"), { value: record.bestStreak })}</p>
              <p>{fill(t("buraco.records.bestScore"), { value: record.bestScore })}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("buraco.layout.settings")}
                onClick={game.toggleSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("buraco.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("buraco.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            {over && screen === "playing" ? <PrimaryButton onClick={advance}>{advanceLabel}</PrimaryButton> : null}

            {game.statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-buraco-ink" role="status">
                {game.statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="buraco" articleSlug="historia-do-buraco">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((line) => (
              <HowToRow key={line} text={t(`buraco.help.line${line}`)} />
            ))}
          </GameFooter>
        }
      />

      {game.pileChoices && state ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 p-4 sm:items-center" onClick={game.closePileChoices}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="buraco-pile-title"
              className="flex max-h-[80vh] w-full max-w-md flex-col rounded-[20px] bg-surface p-5 shadow-card"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.key === "Escape" && game.closePileChoices()}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id="buraco-pile-title" className="font-display text-xl font-extrabold text-ink">
                  {t("buraco.pileDialog.title")}
                </h2>
                <button
                  type="button"
                  autoFocus
                  onClick={game.closePileChoices}
                  aria-label={t("buraco.pileDialog.close")}
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-chip"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
              <p className="text-sm text-muted">{t("buraco.pileDialog.text")}</p>
              <ul className="mt-3 grid gap-2 overflow-y-auto">
                {game.pileChoices.map((use, index) => {
                  const preview = previewOf(use);
                  return preview ? (
                    <li key={index}>
                      <button
                        type="button"
                        onClick={() => game.choosePile(use)}
                        aria-label={preview.cards.map(cardName).join(", ")}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-line-strong p-2.5 hover:bg-chip"
                      >
                        <CardFan
                          cards={preview.cards}
                          width={Math.min(42, 230 / (1 + 0.46 * (preview.cards.length - 1)))}
                          wild={preview.wild}
                          fresh={use.cards}
                        />
                        <span className="text-xs font-semibold text-muted">
                          {t(use.meld === undefined ? "buraco.pileDialog.newMeld" : "buraco.pileDialog.addMeld")}
                        </span>
                      </button>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          </div>
        </BodyPortal>
      ) : null}

      {game.resultOpen && screen === "playing" && over && breakdown ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="buraco-result-title"
              className="max-h-full w-full max-w-md overflow-y-auto rounded-[20px] bg-surface p-6 shadow-card"
            >
              <h2 id="buraco-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {resultTitle()}
              </h2>
              <table className="mt-4 w-full text-sm">
                <thead>
                  <tr className="text-ink">
                    <th scope="col" className="pb-2 text-left font-medium text-muted">
                      {fill(t("buraco.result.round"), { n: state.round })}
                    </th>
                    {([0, 1] as Team[]).map((team) => (
                      <th key={team} scope="col" className="pb-2 text-right font-bold">
                        {teamName(team)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {(["cards", "canastas", "hand", "morto", "out"] as const).map((row) => (
                    <tr key={row} className="border-t border-line">
                      <th scope="row" className="py-1.5 text-left font-medium text-muted">
                        {t(`buraco.result.${row}`)}
                      </th>
                      {breakdown.map((score, team) => (
                        <td key={team} className="py-1.5 text-right font-semibold text-ink">
                          {score[row]}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t-2 border-ink">
                    <th scope="row" className="py-2 text-left font-bold text-ink">
                      {t("buraco.result.roundTotal")}
                    </th>
                    {breakdown.map((score, team) => (
                      <td key={team} className="py-2 text-right font-bold text-ink">
                        {score.total}
                      </td>
                    ))}
                  </tr>
                  {rules.target ? (
                    <tr className="bg-buraco-soft text-buraco-ink">
                      <th scope="row" className="rounded-l-lg p-2 text-left font-bold">
                        {fill(t("buraco.result.score"), { target: rules.target })}
                      </th>
                      {points.map((value, team) => (
                        <td key={team} className={`p-2 text-right font-display text-lg font-extrabold ${teamOf(team) === 1 ? "rounded-r-lg" : ""}`}>
                          {value}
                        </td>
                      ))}
                    </tr>
                  ) : null}
                </tbody>
              </table>
              <div className="mt-6 grid gap-2">
                <button type="button" autoFocus onClick={advance} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {advanceLabel}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={game.closeResult} className="min-h-12 rounded-xl bg-chip px-3 py-3 font-semibold text-ink">
                    {t("chrome.reviewBoard")}
                  </button>
                  <button type="button" onClick={share} className="min-h-12 rounded-xl bg-chip px-3 py-3 font-semibold text-ink">
                    {t("buraco.layout.share")}
                  </button>
                </div>
                <button type="button" onClick={game.goToMenu} className="min-h-12 rounded-xl px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
                  {t("buraco.result.menu")}
                </button>
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
