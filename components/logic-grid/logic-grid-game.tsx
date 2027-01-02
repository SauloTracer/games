"use client";

import { Check, CircleCheckBig, Eraser, House, Lightbulb, Mouse, Settings, Share2, Undo2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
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
  Segmented,
  Stat,
  StatRow,
} from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import { LogicGridBoard } from "@/components/logic-grid/components/logic-grid-board";
import { LogicGridClues } from "@/components/logic-grid/components/logic-grid-clues";
import { LogicGridMenu } from "@/components/logic-grid/components/logic-grid-menu";
import { LogicGridSettingsPanel } from "@/components/logic-grid/components/logic-grid-settings-panel";
import { categoryPairs, cellIndex, type Hint } from "@/components/logic-grid/game/engine";
import { createPuzzleText } from "@/components/logic-grid/game/text";
import type { Mark } from "@/components/logic-grid/game/types";
import { useLogicGridGame } from "@/components/logic-grid/hooks/use-logic-grid-game";

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

export function LogicGridGame() {
  const { language, t } = useLanguage();
  const game = useLogicGridGame();
  const { settings, screen, puzzle, marks, shown, notice, record, lastResult, hintsUsed, elapsedSeconds } = game;

  const tr = (key: string, values: Record<string, string | number> = {}) =>
    Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, () => String(value)), t(`logicGrid.${key}`));

  const peopleLabel = t("logicGrid.board.people");
  const text = useMemo(() => createPuzzleText(puzzle, language, peopleLabel), [puzzle, language, peopleLabel]);
  const pairs = useMemo(() => categoryPairs(puzzle.categories), [puzzle.categories]);

  // No celular a tabela inteira fica pequena demais para o dedo: começa por partes.
  const [byParts, setByParts] = useState(false);
  const [pairIndex, setPairIndex] = useState(0);
  // Fecha o resultado para revisar a tabela; volta a valer na próxima partida.
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    setByParts(window.matchMedia("(max-width: 639px)").matches);
  }, []);
  useEffect(() => {
    setReviewing(false);
  }, [screen]);
  useEffect(() => {
    setPairIndex(0);
  }, [puzzle]);

  // Os botões ficam longe do tabuleiro no celular: ao trocar de tela, volta para o começo dela.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) firstRender.current = false;
    else if (screen !== "victory" && window.scrollY > 120) window.scrollTo({ top: 0 });
  }, [screen, puzzle]);

  const inGame = screen === "playing" || screen === "victory";
  const playing = screen === "playing";
  const bestTimeLabel = tr("menu.bestTime", {
    value: record.bestTimeSeconds === null ? "--" : formatTime(record.bestTimeSeconds),
  });
  const solvedLabel = tr("menu.solved", { value: record.solved });
  const levelLabel = tr(`levels.${game.activeLevel}`);

  const showHint = () => {
    const hint = game.giveHint();
    if (!hint) return;
    const categories = [hint.x, hint.y].map((entity) => Math.floor(entity / puzzle.size)).sort((a, b) => a - b);
    setPairIndex(pairs.findIndex(([i, j]) => i === categories[0] && j === categories[1]));
  };

  const shareResult = () => {
    const message = lastResult
      ? tr("share.result", { level: tr(`levels.${lastResult.level}`), time: formatTime(lastResult.elapsedSeconds) })
      : tr("share.invite");
    void game.share(message, window.location.href.split(/[?#]/)[0], tr("share.copied"));
  };

  const hintText = (hint: Hint) => {
    const cell = tr(hint.value === 1 ? "hint.yes" : "hint.no", {
      x: text.label(Math.min(hint.x, hint.y)),
      y: text.label(Math.max(hint.x, hint.y)),
    });
    if (hint.kind === "fix") return `${tr("hint.fix")} ${cell}`;
    const { reason } = hint;
    const why =
      reason.type === "clue"
        ? tr("hint.clue", { n: reason.clue + 1 })
        : reason.type === "link"
          ? tr("hint.link", { x: text.label(reason.x), y: text.label(reason.y) })
          : reason.type === "clash"
            ? tr("hint.clash", { category: text.categoryName(reason.category) })
            : tr(`hint.${reason.type}`);
    return `${cell} ${why}`;
  };

  const noticeText =
    notice?.type === "hint"
      ? hintText(notice.hint)
      : notice?.type === "check"
        ? notice.wrong === 0
          ? tr("check.ok")
          : notice.wrong === 1
            ? tr("check.one")
            : tr("check.many", { count: notice.wrong })
        : notice?.type === "full"
          ? tr("check.full")
          : null;
  const hintCell = notice?.type === "hint" ? cellIndex(puzzle, notice.hint.x, notice.hint.y) : null;
  const hintClue =
    notice?.type === "hint" && notice.hint.kind === "deduction" && notice.hint.reason.type === "clue"
      ? notice.hint.reason.clue
      : null;

  const blockDone = (index: number) => {
    const cells = puzzle.size * puzzle.size;
    return shown.slice(index * cells, (index + 1) * cells).filter((mark) => mark === 1).length === puzzle.size;
  };

  const goal = tr("board.goal", {
    categories: new Intl.ListFormat(language, { type: "conjunction" }).format(
      Array.from({ length: puzzle.categories - 1 }, (_, index) => text.categoryName(index + 1).toLocaleLowerCase(language)),
    ),
  });

  /** Uma linha por pessoa com todas as suas informações, para o quadro final. */
  const solutionRows = puzzle.solution[0].map((_, person) =>
    puzzle.solution.map((owners, category) => text.label(category * puzzle.size + owners.indexOf(person))),
  );

  return (
    <GamePage>
      <GameHeader ns="logicGrid" title={tr("title")}>
        <GameTag ns="logicGrid">{inGame && puzzle.daily ? tr("menu.daily") : levelLabel}</GameTag>
        <GameTag ns="logicGrid" muted>
          {tr(settings.soundEnabled ? "settings.soundOn" : "settings.soundOff")}
        </GameTag>
      </GameHeader>

      <GameBody
        board={
          screen === "menu" ? (
            <LogicGridMenu
              subtitle={tr("menu.subtitle")}
              tagline={tr("menu.tagline")}
              playLabel={tr("menu.play")}
              continueLabel={game.hasSave ? tr("menu.continue") : null}
              dailyLabel={tr(game.dailySolved ? "menu.dailyDone" : "menu.daily")}
              settingsLabel={tr("settings.title")}
              shareLabel={tr("menu.share")}
              bestTimeLabel={bestTimeLabel}
              solvedLabel={solvedLabel}
              onPlay={game.startGame}
              onContinue={game.continueGame}
              onDaily={game.startDaily}
              onSettings={game.openSettings}
              onShare={shareResult}
            />
          ) : screen === "settings" ? (
            <LogicGridSettingsPanel settings={settings} onBack={game.goToMenu} onFieldChange={game.updateSettingsField} />
          ) : (
            <div className="flex w-full min-w-0 flex-col items-center gap-4">
              <div className="flex w-full flex-col gap-1">
                <h2 className="font-display text-xl font-extrabold text-ink">{text.title}</h2>
                <p className="text-sm leading-relaxed text-muted">
                  {puzzle.categories > 3 ? `${text.intro} ` : ""}
                  {goal}
                </p>
              </div>

              <Segmented
                label={tr("board.view")}
                options={[
                  { key: "parts", label: tr("board.parts"), active: byParts, onClick: () => setByParts(true) },
                  { key: "whole", label: tr("board.whole"), active: !byParts, onClick: () => setByParts(false) },
                ]}
              />

              {byParts ? (
                <div role="group" aria-label={tr("board.pairs")} className="grid w-full max-w-md grid-cols-3 gap-1.5">
                  {pairs.map(([i, j], index) => {
                    const active = index === pairIndex;
                    const done = blockDone(index);
                    return (
                      <button
                        key={`${i}-${j}`}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPairIndex(index)}
                        className={`flex min-h-11 min-w-0 flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center text-xs font-semibold leading-tight transition ${
                          active
                            ? "border-ink bg-ink text-white"
                            : done
                              ? "border-logicGrid bg-logicGrid-soft text-logicGrid-ink"
                              : "border-line-strong bg-surface text-ink hover:bg-chip"
                        }`}
                      >
                        <span className="max-w-full truncate">{text.categoryName(i)}</span>
                        <span className="flex max-w-full items-center gap-1 truncate">
                          × {text.categoryName(j)}
                          {done ? <Check size={12} strokeWidth={3} aria-label={tr("board.done")} /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              <LogicGridBoard
                puzzle={puzzle}
                text={text}
                marks={marks}
                shown={shown}
                wrong={playing ? game.wrong : []}
                hintCell={hintCell}
                readOnly={!playing}
                pair={byParts ? (pairs[pairIndex] ?? pairs[0]) : null}
                label={tr("board.label")}
                cellLabel={(x, y, mark: Mark) => `${x} × ${y}: ${tr(`board.${mark === 1 ? "yes" : mark === 2 ? "no" : "empty"}`)}`}
                onTap={game.tapCell}
                onUndo={game.undo}
              />

              <div className="w-full max-w-md">
                <ActionGrid cols={4}>
                  <ActionButton icon={<Undo2 size={20} />} label={tr("layout.undo")} onClick={game.undo} disabled={!playing || !game.canUndo} />
                  <ActionButton icon={<Lightbulb size={20} />} label={tr("layout.hint")} onClick={showHint} disabled={!playing} />
                  <ActionButton icon={<CircleCheckBig size={20} />} label={tr("layout.check")} onClick={game.check} disabled={!playing} />
                  <ActionButton icon={<Eraser size={20} />} label={tr("layout.clear")} onClick={game.clearBoard} disabled={!playing} />
                </ActionGrid>
              </div>

              <div role="status" className="w-full max-w-md empty:hidden">
                {noticeText ? (
                  <p className="rounded-xl bg-logicGrid-soft px-4 py-3 text-sm font-semibold leading-snug text-logicGrid-ink">{noticeText}</p>
                ) : null}
              </div>
            </div>
          )
        }
        panel={
          <>
            {inGame ? (
              <LogicGridClues
                title={tr("clues.title")}
                help={tr("clues.help")}
                clues={text.clues}
                used={game.usedClues}
                highlighted={hintClue}
                onToggle={game.toggleClue}
              />
            ) : null}
            <PanelCard>
              <StatRow>
                <Stat label={tr("layout.time")} value={formatTime(elapsedSeconds)} />
                <Stat label={tr("layout.hintsUsed")} value={hintsUsed} align="end" />
              </StatRow>
              <div className="flex flex-col gap-2 rounded-xl bg-chip p-3">
                <PanelTitle>{`${tr("layout.records")} · ${levelLabel}`}</PanelTitle>
                <p className="text-sm font-semibold text-ink">{bestTimeLabel}</p>
                <p className="text-sm font-semibold text-ink">{solvedLabel}</p>
              </div>
              <ActionGrid cols={3}>
                <ActionButton icon={<Settings size={20} />} label={tr("settings.title")} onClick={game.openSettings} pressed={screen === "settings"} />
                <ActionButton icon={<Share2 size={20} />} label={tr("layout.share")} onClick={shareResult} />
                <ActionButton icon={<House size={20} />} label={tr("layout.menu")} onClick={game.goToMenu} disabled={screen === "menu"} />
              </ActionGrid>
              <PrimaryButton onClick={game.startGame}>{tr("menu.play")}</PrimaryButton>
              {game.statusMessage ? (
                <p className="text-sm font-semibold leading-6 text-logicGrid-ink" role="status">
                  {game.statusMessage}
                </p>
              ) : null}
            </PanelCard>
          </>
        }
        below={
          <GameFooter ns="logicGrid" articleSlug="historia-dos-problemas-de-logica">
            <HowToRow text={tr("help.goal")} />
            <HowToRow
              keys={
                <>
                  <KeyChip>
                    <Mouse size={14} aria-hidden="true" />
                    {tr("help.keyTap")}
                  </KeyChip>
                  <KeyChip>
                    <X size={14} aria-hidden="true" />
                    {tr("board.no")}
                  </KeyChip>
                  <KeyChip>
                    <Check size={14} aria-hidden="true" />
                    {tr("board.yes")}
                  </KeyChip>
                </>
              }
              text={tr("help.marks")}
            />
            <HowToRow text={tr("help.cross")} />
            <HowToRow text={tr("help.tools")} />
            <HowToRow text={tr("help.keyboard")} device="pointer" />
          </GameFooter>
        }
      />

      {!reviewing && screen === "victory" ? (
        <BodyPortal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="logic-grid-victory-title"
              className="max-h-full w-full max-w-md overflow-y-auto rounded-[20px] bg-surface p-5 shadow-card sm:p-6"
            >
              <h2 id="logic-grid-victory-title" className="text-center font-display text-2xl font-extrabold text-ink">
                {tr("victory.title")}
              </h2>
              <p className="mt-2 text-center text-sm leading-6 text-muted">
                {tr(lastResult?.daily ? "victory.dailyDescription" : "victory.description")}
              </p>
              <table className="mt-4 w-full table-fixed overflow-hidden rounded-xl text-left text-[13px]">
                <thead className="bg-logicGrid-soft text-logicGrid-ink">
                  <tr>
                    {puzzle.themeCategories.map((_, category) => (
                      <th key={category} scope="col" className="break-words px-2 py-2 text-[11px] font-bold">
                        {text.categoryName(category)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {solutionRows.map((row) => (
                    <tr key={row[0]} className="border-b border-line last:border-0">
                      {row.map((value, category) => (
                        <td key={category} className={`break-words px-2 py-2 text-ink ${category === 0 ? "font-bold" : ""}`}>
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 rounded-xl bg-chip px-4 py-3 text-center font-semibold text-ink">
                {tr("victory.time", { value: formatTime(lastResult?.elapsedSeconds ?? elapsedSeconds) })}
                {hintsUsed > 0 ? ` · ${tr("victory.hints", { value: hintsUsed })}` : ""}
              </p>
              <div className="mt-4 grid gap-2">
                <button type="button" onClick={game.startGame} className="min-h-12 rounded-xl bg-ink px-4 py-3 font-semibold text-white">
                  {tr("menu.play")}
                </button>
                <button
                  type="button"
                  onClick={shareResult}
                  className="min-h-12 rounded-xl border border-line-strong bg-surface px-4 py-3 font-semibold text-ink"
                >
                  {tr("menu.share")}
                </button>
                <button type="button" onClick={() => setReviewing(true)} className="min-h-12 rounded-xl bg-chip px-4 py-3 font-semibold text-ink">
                  {t("chrome.reviewBoard")}
                </button>
                <EndGameLinks menuLabel={tr("victory.menu")} onMenu={game.goToMenu} onSettings={game.openSettings} />
              </div>
            </div>
          </div>
        </BodyPortal>
      ) : null}
    </GamePage>
  );
}
