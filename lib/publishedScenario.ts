import { customerPresentation } from "@/lib/p5/customerProjection";
import { netQuotePrice, type JobClass } from "@/lib/p5/netPricingPolicy";
import { sharedBookRate, type FinishTier } from "@/lib/p5/priceBook";
import { priceText } from "@/lib/p5/presentation";
import type { ActivePricing } from "@/lib/p5/pricingContext";
import { withSitePricing } from "@/lib/p5/pricingReleaseClient";
import { runWithPricing } from "@/lib/p5/pricingReleaseScope";
import scenariosFile from "@/shared/publishedScenarios.json";

export type ScenarioId = "kitchen" | "vanity" | "wholeKitchen";

export type PublishedScenario = {
  id: ScenarioId;
  inputs: string;
  jobClass: JobClass;
  tier: FinishTier;
  lines: { code: string; quantity: number }[];
};

export const PUBLISHED_SCENARIOS = scenariosFile.scenarios as PublishedScenario[];

export function publishedScenario(id: ScenarioId): PublishedScenario {
  const scenario = PUBLISHED_SCENARIOS.find((item) => item.id === id);
  if (!scenario) throw new Error(`Unknown published scenario ${id}.`);
  return scenario;
}

/** Customer total for one stated scenario, from the release already in scope. */
export function engineCustomerFigure(scenario: PublishedScenario): string | null {
  let direct = 0;
  for (const line of scenario.lines) {
    const rate = sharedBookRate(line.code, scenario.tier, false);
    if (!rate || !(rate.amount > 0) || !(line.quantity > 0)) return null;
    direct += rate.amount * line.quantity;
  }
  const quote = netQuotePrice({
    jobClass: scenario.jobClass,
    direct,
    otherCostDollars: 0,
    otherCostRate: 0,
  });
  const presented = customerPresentation({
    status: "planning-range",
    range: { low: quote.price, high: quote.price },
    summary: scenario.inputs,
  });
  const range = presented.range as { low: number; high: number } | null;
  if (!range || !(range.low > 0) || !(range.high > 0)) return null;
  return priceText(range);
}

/** Shown on a page. A number only when this process fetched or was given a published release. */
export function customerLabel(release: ActivePricing, scenario: PublishedScenario): { inputs: string; figure: string } {
  return runWithPricing(release, () => {
    const live = release.source === "fetched" || release.source === "published";
    const figure = live ? engineCustomerFigure(scenario) : null;
    return { inputs: scenario.inputs, figure: figure ?? "Call for pricing" };
  });
}

export async function publishedScenarioFigure(id: ScenarioId): Promise<{ inputs: string; figure: string }> {
  const scenario = publishedScenario(id);
  return withSitePricing((release) => customerLabel(release, scenario));
}
