"use client";

import { House, Keyboard, Settings, Share2 } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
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
import { ACTIONS, BlackjackControls } from "@/components/blackjack/components/blackjack-controls";
import { BlackjackMenu } from "@/components/blackjack/components/blackjack-menu";
import { BlackjackSettingsPanel } from "@/components/blackjack/components/blackjack-settings-panel";
import { BlackjackTable } from "@/components/blackjack/components/blackjack-table";
import { canBet, isBroke, START_CHIPS } from "@/components/blackjack/game/engine";
import { useBlackjackGame } from "@/components/blackjack/hooks/use-blackjack-game";

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
}

export function BlackjackGame() {
  const { t } = useLanguage();
  const game = useBlackjackGame();
  const { screen, state, record, tip, dealRound, play } = game;
  const playing = screen === "playing" && state !== null;
  const started = state !== null && (state.phase !== "bet" || state.chips !== START_CHIPS || record.rounds > 0);

  const tableRef = useRef<HTMLDivElement | null>(null);

  // No celular, ao sentar à mesa e a cada rodada, rola até ela para cartas e botões aparecerem juntos.
  const showTable = useCallback(() => {
    if (window.innerWidth < 900) tableRef.current?.scrollIntoView({ block: "start" });
  }, []);

  useEffect(() => {
    if (playing) showTable();
  }, [playing, showTable]);

  // Enter distribui; 1 a 5 são as jogadas, na ordem dos botões. Com o foco em outro controle, valem os dele.
  useEffect(() => {
    if (!playing) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || target?.closest("input, select, textarea")) return;
      const action = ACTIONS[Number(event.key) - 1];
      if (action) {
        play(action);
      } else if (event.key === "Enter" && !target?.closest("a, button")) {
        event.preventDefault();
        dealRound();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dealRound, play, playing]);

  const message = () => {
    if (!state) return "";
    if (state.phase === "over") {
      const result =
        state.net > 0
          ? fill(t("blackjack.status.won"), { value: state.net })
          : state.net < 0
            ? fill(t("blackjack.status.lost"), { value: -state.net })
            : t("blackjack.status.even");
      return isBroke(state) ? `${result} ${t("blackjack.status.broke")}` : result;
    }
    if (state.phase === "bet") return t("blackjack.status.bet");
    if (state.phase === "insurance") return t("blackjack.status.insurance");
    if (state.phase === "dealer") return t("blackjack.status.dealer");
    if (tip) return fill(t("blackjack.status.tip"), { action: t(`blackjack.actions.${tip}`) });
    // Só chega aqui com seguro pago se o crupiê não tinha blackjack.
    if (state.insurance > 0 && state.hands.length === 1 && state.hands[0].cards.length === 2) return t("blackjack.status.insuranceLost");
    if (state.hands.length > 1) return fill(t("blackjack.status.splitTurn"), { n: state.active + 1, total: state.hands.length });
    return state.shuffled && state.hands[0].cards.length === 2 ? t("blackjack.status.shuffled") : t("blackjack.status.turn");
  };

  const share = () => {
    const text = record.rounds
      ? fill(t("blackjack.share.message"), { chips: record.bestChips, streak: record.bestStreak })
      : t("blackjack.share.invite");
    void game.shareResult(text, t("blackjack.share.copied"));
  };

  const atStake = state && !canBet(state) ? state.hands.reduce((sum, hand) => sum + hand.bet, 0) + state.insurance : (state?.bet ?? 0);

  return (
    <GamePage>
      <GameHeader ns="blackjack" title={t("blackjack.title")}>
        <GameTag ns="blackjack">{t("blackjack.hud.playChips")}</GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "settings" ? (
            <BlackjackSettingsPanel
              settings={game.settings}
              onBack={game.toggleSettings}
              onFieldChange={game.updateSettingsField}
              onRuleChange={game.updateRule}
            />
          ) : !playing ? (
            <BlackjackMenu
              chips={started ? state.chips : null}
              onPlay={game.enterTable}
              onRestart={game.restart}
              onSettings={game.toggleSettings}
            />
          ) : (
            <div ref={tableRef} className="flex w-full max-w-[640px] scroll-mt-[68px] flex-col gap-2 sm:gap-3">
              <div className="flex items-baseline justify-between gap-3 px-1 text-sm font-semibold text-muted">
                <span>
                  {t("blackjack.hud.chips")} <strong className="font-display text-xl tabular-nums text-ink">{state.chips}</strong>
                </span>
                <span>
                  {t(canBet(state) ? "blackjack.hud.bet" : "blackjack.hud.atStake")}{" "}
                  <strong className="font-display text-xl tabular-nums text-ink">{atStake}</strong>
                </span>
              </div>
              <BlackjackTable state={state} cardMs={game.cardMs} />
              <p role="status" aria-live="polite" className="flex min-h-10 items-center justify-center text-center text-[15px] font-bold leading-snug text-ink">
                {message()}
              </p>
              <div className="min-h-[104px]">
                <BlackjackControls
                  state={state}
                  actions={game.actions}
                  tip={tip}
                  onBet={game.changeBet}
                  onDeal={() => {
                    dealRound();
                    showTable();
                  }}
                  onAction={play}
                  onInsurance={game.insure}
                  onTip={game.showTip}
                  onRefill={game.getMoreChips}
                  onSettings={game.toggleSettings}
                />
              </div>
            </div>
          )
        }
        panel={
          <PanelCard>
            <PanelTitle>{t("blackjack.records.title")}</PanelTitle>
            <StatRow>
              <Stat label={t("blackjack.records.wins")} value={record.wins} />
              <Stat label={t("blackjack.records.rounds")} value={record.rounds} align="end" />
            </StatRow>
            <div className="flex flex-col gap-1 rounded-xl bg-blackjack-soft p-3 text-sm font-semibold text-blackjack-ink">
              <p>{fill(t("blackjack.records.summary"), { losses: record.losses, pushes: record.pushes })}</p>
              <p>{fill(t("blackjack.records.blackjacks"), { value: record.blackjacks })}</p>
              <p>{fill(t("blackjack.records.bestStreak"), { value: record.bestStreak })}</p>
              <p>{fill(t("blackjack.records.bestChips"), { value: record.bestChips })}</p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("blackjack.layout.settings")}
                onClick={game.toggleSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("blackjack.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("blackjack.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            {game.statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-blackjack-ink" role="status">
                {game.statusMessage}
              </p>
            ) : null}
            <p className="text-[13px] leading-5 text-muted">{t("blackjack.menu.notice")}</p>
          </PanelCard>
        }
        below={
          <GameFooter ns="blackjack" articleSlug="historia-do-blackjack">
            <HowToRow text={t("blackjack.help.goal")} />
            <HowToRow text={t("blackjack.help.values")} />
            <HowToRow keys={<KeyChip>{t("blackjack.actions.hit")}</KeyChip>} text={t("blackjack.help.hit")} />
            <HowToRow keys={<KeyChip>{t("blackjack.actions.stand")}</KeyChip>} text={t("blackjack.help.stand")} />
            <HowToRow keys={<KeyChip>{t("blackjack.actions.double")}</KeyChip>} text={t("blackjack.help.double")} />
            <HowToRow keys={<KeyChip>{t("blackjack.actions.split")}</KeyChip>} text={t("blackjack.help.split")} />
            <HowToRow keys={<KeyChip>{t("blackjack.actions.surrender")}</KeyChip>} text={t("blackjack.help.surrender")} />
            <HowToRow text={t("blackjack.help.insurance")} />
            <HowToRow text={t("blackjack.help.pays")} />
            <HowToRow text={t("blackjack.help.tip")} />
            <HowToRow
              device="pointer"
              keys={
                <>
                  <KeyChip>
                    <Keyboard size={14} aria-hidden="true" />
                    Enter
                  </KeyChip>
                  <KeyChip>1 – 5</KeyChip>
                </>
              }
              text={t("blackjack.help.keyboard")}
            />
          </GameFooter>
        }
      />
    </GamePage>
  );
}
