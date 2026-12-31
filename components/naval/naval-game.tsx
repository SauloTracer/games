"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { House, Mouse, Settings, Share2, Shuffle } from "lucide-react";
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
import { FleetRow } from "@/components/naval/components/fleet-row";
import { NavalMenu } from "@/components/naval/components/naval-menu";
import { NavalSettingsPanel } from "@/components/naval/components/naval-settings-panel";
import { PlacementBoard } from "@/components/naval/components/placement-board";
import { SeaBoard } from "@/components/naval/components/sea-board";
import { cellName, countShots, knowledgeOf, volleySize } from "@/components/naval/game/engine";
import type { NavalDifficulty, NavalEvent, ShipId } from "@/components/naval/game/types";
import { useNavalGame } from "@/components/naval/hooks/use-naval-game";
import { emptyNavalRecord } from "@/components/naval/services/storage";

const DIFFICULTIES: NavalDifficulty[] = ["easy", "medium", "hard"];
/** Tempo para ver o último navio afundar antes de o resultado cobrir a tela. */
const RESULT_DELAY_MS = 1100;

function fill(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
}

export function NavalGame() {
  const { t } = useLanguage();
  const game = useNavalGame();
  const { settings, screen, match, fleet, lastShots, targets, records, statusMessage } = game;

  const [resultOpen, setResultOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    setBlocked(false);
    if (screen !== "finished") {
      setResultOpen(false);
      return;
    }
    const timer = window.setTimeout(() => setResultOpen(true), RESULT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [screen]);

  // Rodada que a pessoa tocou para conferir (só com os acertos escondidos); vale até a próxima rodada.
  const [inspected, setInspected] = useState<number | null>(null);
  const volleyCount = match?.cpu.volleys.length ?? 0;
  useEffect(() => setInspected(null), [volleyCount, screen]);

  // No celular o título ocupa boa parte da tela: a batalha começa já com os dois mares à vista.
  const battleRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (screen === "playing" && window.matchMedia("(max-width: 899px)").matches) {
      battleRef.current?.scrollIntoView({ block: "start" });
    }
  }, [screen]);

  const inMatch = (screen === "playing" || screen === "finished") && match !== null;
  // Durante a partida valem o nível e as regras com que ela começou.
  const difficulty = inMatch ? match.difficulty : settings.difficulty;
  const difficultyName = (value: NavalDifficulty) => t(`naval.settings.${value}`);
  const difficultyOptions = DIFFICULTIES.map((value) => ({ value, label: difficultyName(value) }));
  const shipName = (id: ShipId) => t(`naval.ships.${id}`);

  const record = records[difficulty] ?? emptyNavalRecord;
  const recordLine = fill(t("naval.records.line"), { wins: record.wins, losses: record.losses });
  const won = match?.winner === "human";
  const humanShots = match ? countShots(match.cpu) : { hits: 0, total: 0 };
  const cpuShots = match ? countShots(match.human) : { hits: 0, total: 0 };

  const cellList = (cells: number[]) => cells.map(cellName).join(", ");
  const hitText = (value: number) => fill(t(value === 0 ? "naval.hud.hits0" : value === 1 ? "naval.hud.hits1" : "naval.hud.hitsN"), { value });

  const describe = (event: NavalEvent | undefined) => {
    if (!event) return "";
    const ship = event.ships.map(shipName).join(", ");
    if (event.cells.length === 1) {
      const outcome = event.ships.length > 0 ? "sunk" : event.hits > 0 ? "hit" : "miss";
      return fill(t(`naval.events.${event.by}.${outcome}`), { cell: cellName(event.cells[0]), ship });
    }
    const text = fill(t(`naval.events.${event.by}.volley`), { cells: cellList(event.cells), result: hitText(event.hits) });
    return event.ships.length > 0 ? `${text} ${fill(t("naval.events.sunkNames"), { ship })}` : text;
  };

  const inspectedVolley = inspected !== null ? match?.cpu.volleys[inspected] : undefined;
  const humanLine =
    inspectedVolley && inspected !== null
      ? fill(t("naval.events.inspect"), { round: inspected + 1, cells: cellList(inspectedVolley.cells), result: hitText(inspectedVolley.hits) })
      : describe(lastShots.human);
  const shotsLeft = match ? volleySize(match.cpu, match.rules) - targets.length : 0;

  const turnText = !match
    ? ""
    : match.winner
      ? t(won ? "naval.result.win" : "naval.result.lose")
      : match.turn === "cpu"
        ? t("naval.hud.turnCpu")
        : match.rules.shotsPerTurn === 1
          ? t("naval.hud.turnYou")
          : fill(t(shotsLeft === 1 ? "naval.hud.turnYouLast" : "naval.hud.turnYouMany"), { value: shotsLeft });

  const share = () => {
    const text = won
      ? fill(t("naval.share.win"), { shots: humanShots.total, difficulty: difficultyName(difficulty) })
      : t("naval.share.invite");
    void game.shareResult(text, t("naval.share.copied"));
  };

  const boardLabels = { none: t("naval.board.none"), miss: t("naval.board.miss"), hit: t("naval.board.hit"), clear: t("naval.board.clear"), unsure: t("naval.board.unsure"), target: t("naval.board.target") };

  let board: ReactNode;
  if (screen === "settings") {
    board = (
      <NavalSettingsPanel
        settings={settings}
        labels={{
          title: t("naval.settings.title"),
          back: t("naval.settings.back"),
          difficulty: t("naval.settings.difficulty"),
          rules: t("naval.settings.rules"),
          rulesNote: t("naval.settings.rulesNote"),
          shots: t("naval.settings.shots"),
          shotsOptions: [
            { value: 1, label: t("naval.settings.shots1") },
            { value: 3, label: t("naval.settings.shots3") },
          ],
          showHits: t("naval.settings.showHits"),
          showHitsHint: t("naval.settings.showHitsHint"),
          hitAgain: t("naval.settings.hitAgain"),
          hitAgainHint: t("naval.settings.hitAgainHint"),
          touching: t("naval.settings.touching"),
          touchingHint: t("naval.settings.touchingHint"),
          sound: t("naval.settings.sound"),
        }}
        difficultyOptions={difficultyOptions}
        onBack={game.closeSettings}
        onFieldChange={game.updateSettingsField}
      />
    );
  } else if (screen === "placing") {
    board = (
      <div className="flex w-full max-w-[480px] flex-col gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-ink">{t("naval.placing.title")}</h2>
          <p role="status" className={`min-h-10 text-sm leading-5 ${blocked ? "font-semibold text-[#B3203A]" : "text-muted"}`}>
            {blocked ? t(settings.allowTouching ? "naval.placing.blocked" : "naval.placing.blockedTouching") : t("naval.placing.hint")}
          </p>
        </div>
        <PlacementBoard
          fleet={fleet}
          allowTouching={settings.allowTouching}
          onMove={game.moveShip}
          onRotate={game.turnShip}
          onBlocked={setBlocked}
          shipName={shipName}
          labels={{ board: t("naval.board.own"), ship: t("naval.placing.shipLabel") }}
        />
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <button
            type="button"
            onClick={() => {
              setBlocked(false);
              game.shuffleFleet();
            }}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 font-semibold text-ink transition hover:bg-chip"
          >
            <Shuffle size={18} aria-hidden="true" />
            {t("naval.placing.shuffle")}
          </button>
          <PrimaryButton onClick={game.startBattle}>{t("naval.placing.start")}</PrimaryButton>
        </div>
      </div>
    );
  } else if (inMatch) {
    const showAll = { allowTouching: match.rules.allowTouching, showHits: true };
    const sunkLabel = t("naval.board.sunk");
    board = (
      <div ref={battleRef} className="flex w-full scroll-mt-20 flex-col gap-3">
        <div role="status" aria-live="polite" className={`${match.rules.shotsPerTurn === 1 ? "min-h-[84px]" : "min-h-[104px]"} text-sm leading-5 text-muted min-[1180px]:min-h-[64px] min-[1180px]:text-center`}>
          <p className="font-display text-lg font-extrabold leading-6 text-ink">{turnText}</p>
          <p>{humanLine}</p>
          <p>{describe(lastShots.cpu)}</p>
        </div>
        <div className="flex flex-col items-center gap-5 min-[1180px]:flex-row min-[1180px]:items-start">
          <section className="flex w-full max-w-[480px] flex-col gap-2 min-[1180px]:flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h2 className="font-bold text-ink">{t("naval.hud.enemySea")}</h2>
              <FleetRow sea={match.cpu} shipName={shipName} sunkLabel={sunkLabel} />
            </div>
            <SeaBoard
              sea={match.cpu}
              view={match.winner ? "reveal" : "enemy"}
              knowledge={knowledgeOf(match.cpu, match.winner ? showAll : match.rules)}
              highlighted={inspectedVolley?.cells ?? lastShots.human?.cells ?? []}
              targets={targets}
              active={screen === "playing" && match.turn === "human" && !match.winner}
              onFire={game.aim}
              onInspect={setInspected}
              labels={{ board: t("naval.board.enemy"), ...boardLabels }}
            />
          </section>
          <section className="flex w-full max-w-[480px] flex-row-reverse items-start gap-3 min-[1180px]:flex-1 min-[1180px]:flex-col min-[1180px]:gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-2 pt-3 min-[1180px]:w-full min-[1180px]:flex-none min-[1180px]:flex-row min-[1180px]:flex-wrap min-[1180px]:items-center min-[1180px]:justify-between min-[1180px]:gap-x-3 min-[1180px]:gap-y-1 min-[1180px]:pt-0">
              <h2 className="font-bold text-ink">{t("naval.hud.ownSea")}</h2>
              <FleetRow sea={match.human} shipName={shipName} sunkLabel={sunkLabel} />
            </div>
            <div className="w-[58%] shrink-0 min-[1180px]:w-full">
              <SeaBoard
                sea={match.human}
                view="own"
                compact
                knowledge={knowledgeOf(match.human, showAll)}
                highlighted={lastShots.cpu?.cells ?? []}
                active={match.turn === "cpu" && !match.winner}
                labels={{ board: t("naval.board.own"), ...boardLabels }}
              />
            </div>
          </section>
        </div>
      </div>
    );
  } else {
    board = (
      <NavalMenu
        difficulty={settings.difficulty}
        difficultyOptions={difficultyOptions}
        recordLabel={recordLine}
        labels={{
          subtitle: t("naval.menu.subtitle"),
          tagline: t("naval.menu.tagline"),
          difficulty: t("naval.settings.difficulty"),
          difficultyHint: t(`naval.menu.${settings.difficulty}Hint`),
          play: game.canResume ? t("naval.layout.newGame") : t("naval.menu.play"),
          resume: t("naval.menu.resume"),
          settings: t("naval.settings.title"),
        }}
        canResume={game.canResume}
        onDifficulty={(value) => game.updateSettingsField("difficulty", value)}
        onPlay={game.startPlacing}
        onResume={game.resume}
        onSettings={game.openSettings}
      />
    );
  }

  const hits = (value: { hits: number; total: number }) => fill(t("naval.hud.hits"), { value: value.hits });
  const secondaryButton = "min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink";

  return (
    <GamePage>
      <GameHeader ns="naval" title={t("naval.title")}>
        <GameTag ns="naval">{fill(t("naval.hud.level"), { difficulty: difficultyName(difficulty) })}</GameTag>
        <GameTag ns="naval" muted>
          {settings.soundEnabled ? t("naval.settings.soundOn") : t("naval.settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={board}
        panel={
          <PanelCard>
            {inMatch ? (
              <StatRow>
                <Stat label={t("naval.hud.yourShots")} value={humanShots.total} />
                <Stat label={t("naval.hud.cpuShots")} value={cpuShots.total} align="end" />
              </StatRow>
            ) : null}
            {inMatch ? (
              <div className="-mt-3 flex justify-between text-sm text-muted">
                <span>{hits(humanShots)}</span>
                <span>{hits(cpuShots)}</span>
              </div>
            ) : null}

            <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
              <PanelTitle>{fill(t("naval.records.title"), { difficulty: difficultyName(difficulty) })}</PanelTitle>
              <p className="text-sm font-semibold text-ink">{recordLine}</p>
              <p className="text-sm font-semibold text-ink">
                {record.bestShots === null
                  ? t("naval.records.noBest")
                  : fill(t("naval.records.best"), { value: record.bestShots })}
              </p>
            </div>

            <ActionGrid cols={3}>
              <ActionButton
                icon={<Settings size={20} />}
                label={t("naval.settings.title")}
                onClick={screen === "settings" ? game.closeSettings : game.openSettings}
                pressed={screen === "settings"}
              />
              <ActionButton icon={<Share2 size={20} />} label={t("naval.layout.share")} onClick={share} />
              <ActionButton icon={<House size={20} />} label={t("naval.layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
            </ActionGrid>

            {inMatch ? <PrimaryButton onClick={game.startPlacing}>{t("naval.layout.newGame")}</PrimaryButton> : null}

            {statusMessage ? (
              <p className="text-sm font-semibold leading-6 text-naval-ink" role="status">
                {statusMessage}
              </p>
            ) : null}
          </PanelCard>
        }
        below={
          <GameFooter ns="naval" articleSlug="historia-da-batalha-naval">
            <HowToRow text={t("naval.help.place")} />
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {t("naval.layout.keyClick")}
                  </KeyChip>
                  <KeyChip>{t("naval.layout.keyTap")}</KeyChip>
                </>
              }
              text={t("naval.help.shoot")}
            />
            <HowToRow text={t("naval.help.volley")} />
            <HowToRow text={t("naval.help.sunk")} />
            <HowToRow text={t("naval.help.win")} />
            <HowToRow device="pointer" text={t("naval.help.keyboard")} />
          </GameFooter>
        }
      />

      {screen === "finished" && resultOpen && match ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/60 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="naval-result-title" className="w-full max-w-md rounded-[20px] bg-surface p-6 shadow-card">
              <h2 id="naval-result-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {t(won ? "naval.result.win" : "naval.result.lose")}
              </h2>
              <p className="mt-4 rounded-xl bg-chip px-4 py-3 text-center font-semibold text-ink">
                {fill(t("naval.result.summary"), { shots: humanShots.total, hits: humanShots.hits })}
              </p>
              <p className="mt-3 text-center text-sm leading-6 text-muted">
                {fill(t("naval.hud.level"), { difficulty: difficultyName(match.difficulty) })} · {recordLine}
              </p>
              <div className="mt-6 grid gap-2">
                <button type="button" autoFocus onClick={game.startPlacing} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {t("naval.result.retry")}
                </button>
                <button type="button" onClick={() => setResultOpen(false)} className={secondaryButton}>
                  {t("chrome.reviewBoard")}
                </button>
                <button type="button" onClick={game.openSettings} className={secondaryButton}>
                  {t("naval.settings.title")}
                </button>
                <button type="button" onClick={share} className={secondaryButton}>
                  {t("naval.layout.share")}
                </button>
                <button type="button" onClick={game.goToMenu} className={secondaryButton}>
                  {t("naval.result.menu")}
                </button>
              </div>
              {statusMessage ? (
                <p className="mt-3 text-center text-sm font-semibold text-naval-ink" role="status">
                  {statusMessage}
                </p>
              ) : null}
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
