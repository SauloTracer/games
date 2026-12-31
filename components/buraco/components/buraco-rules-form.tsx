"use client";

import type { ReactNode } from "react";
import { Choice, Toggle } from "@/components/buraco/components/buraco-fields";
import { VARIANTS, variantOf } from "@/components/buraco/game/engine";
import type { BuracoRules, BuracoVariant, GoOutRule, PileRule, SetsRule, Target } from "@/components/buraco/game/types";
import { useLanguage } from "@/components/language-provider";

type RulesProps = { rules: BuracoRules; onChange: (changes: Partial<BuracoRules>) => void };

/** Tipos prontos: cada um preenche todas as regras de uma vez. */
export function BuracoPresets({ name, rules, onChange }: RulesProps & { name: string }) {
  const { t } = useLanguage();
  const variant = variantOf(rules);
  return (
    <div>
      <Choice<BuracoVariant | "custom">
        name={name}
        legend={t("buraco.settings.preset")}
        value={variant ?? "custom"}
        options={[
          ...(Object.keys(VARIANTS) as BuracoVariant[]).map((value) => ({ value, label: t(`buraco.variant.${value}`) })),
          ...(variant ? [] : [{ value: "custom" as const, label: t("buraco.variant.custom") }]),
        ]}
        onChange={(value) => value !== "custom" && onChange(VARIANTS[value])}
      />
      <p className="mt-2 text-sm text-muted">{t(`buraco.menu.${variant ?? "custom"}Hint`)}</p>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4">
      <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{title}</h4>
      {children}
    </section>
  );
}

/** Todas as regras da partida, uma a uma. No menu, os pontos da partida já têm o próprio seletor. */
export function BuracoRulesForm({ rules, onChange, withTarget = false }: RulesProps & { withTarget?: boolean }) {
  const { t } = useLanguage();
  const toggle = (key: "jokers" | "royal" | "vulnerable" | "bothMortos" | "mortoPenalty" | "mortoBonus" | "mortoToStock" | "firstRefusal") => (
    <Toggle
      label={t(`buraco.settings.${key}`)}
      hint={t(`buraco.settings.${key}Hint`)}
      checked={rules[key]}
      onChange={(value) => onChange({ [key]: value })}
    />
  );

  return (
    <div className="grid items-start gap-3 text-left sm:grid-cols-2">
      <Group title={t("buraco.settings.groupPile")}>
        <Choice<"yes" | "no">
          name="buraco-visible"
          legend={t("buraco.settings.pileVisible")}
          value={rules.pileVisible ? "yes" : "no"}
          options={[
            { value: "yes", label: t("buraco.settings.visibleAll") },
            { value: "no", label: t("buraco.settings.visibleTop") },
          ]}
          onChange={(value) => onChange({ pileVisible: value === "yes" })}
        />
        <Choice<PileRule>
          name="buraco-pile"
          legend={t("buraco.settings.pile")}
          value={rules.pile}
          options={(["free", "table", "hand"] as PileRule[]).map((value) => ({ value, label: t(`buraco.settings.pile_${value}`) }))}
          onChange={(pile) => onChange({ pile })}
        />
        {toggle("firstRefusal")}
      </Group>
      <Group title={t("buraco.settings.groupMelds")}>
        <Choice<SetsRule>
          name="buraco-sets"
          legend={t("buraco.settings.sets")}
          value={rules.sets}
          options={(["none", "aces", "all"] as SetsRule[]).map((value) => ({ value, label: t(`buraco.settings.sets_${value}`) }))}
          onChange={(sets) => onChange({ sets })}
        />
        {toggle("jokers")}
        {toggle("royal")}
      </Group>
      <Group title={t("buraco.settings.groupMorto")}>
        {toggle("bothMortos")}
        {toggle("mortoPenalty")}
        {toggle("mortoBonus")}
        {toggle("mortoToStock")}
      </Group>
      <Group title={t("buraco.settings.groupGoOut")}>
        <Choice<GoOutRule>
          name="buraco-go-out"
          legend={t("buraco.settings.goOut")}
          value={rules.goOut}
          options={(["clean", "any", "none"] as GoOutRule[]).map((value) => ({ value, label: t(`buraco.settings.goOut_${value}`) }))}
          onChange={(goOut) => onChange({ goOut })}
        />
        {withTarget ? (
          <Choice<`${Target}`>
            name="buraco-target"
            legend={t("buraco.settings.target")}
            value={`${rules.target}`}
            options={(["0", "1500", "3000"] as `${Target}`[]).map((value) => ({ value, label: t(`buraco.target.${value}`) }))}
            onChange={(value) => onChange({ target: Number(value) as Target })}
          />
        ) : null}
        {toggle("vulnerable")}
      </Group>
    </div>
  );
}

/** Resumo das regras em etiquetas curtas. */
export function BuracoRulesSummary({ rules }: { rules: BuracoRules }) {
  const { t } = useLanguage();
  const morto = [rules.mortoPenalty ? "-100" : "", rules.mortoBonus ? "+100" : ""].filter(Boolean).join(" / ") || "0";
  const items = [
    t(`buraco.rule.${rules.pileVisible ? "pileOpen" : "pileClosed"}`),
    t(`buraco.rule.pile_${rules.pile}`),
    t(`buraco.rule.sets_${rules.sets}`),
    t(`buraco.rule.goOut_${rules.goOut}`),
    t(`buraco.rule.${rules.jokers ? "jokers" : "noJokers"}`),
    t(`buraco.rule.${rules.bothMortos ? "bothMortos" : "oneMorto"}`),
    t("buraco.rule.morto").replace("{points}", morto),
    ...(["royal", "vulnerable", "firstRefusal"] as const).filter((key) => rules[key]).map((key) => t(`buraco.rule.${key}`)),
    ...(rules.mortoToStock ? [] : [t("buraco.rule.stockEnds")]),
  ];
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={t("buraco.settings.rules")}>
      {items.map((item) => (
        <li key={item} className="rounded-md border border-line bg-surface px-2 py-1 text-xs font-semibold text-ink">
          {item}
        </li>
      ))}
    </ul>
  );
}
