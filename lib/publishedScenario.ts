import { priceEstimate, priceWithheld } from "@/lib/estimator/price";
import type { Answers, Tier } from "@/lib/estimator/types";
import { priceText } from "@/lib/p5/presentation";
import type { ActivePricing } from "@/lib/p5/pricingContext";
import { PricingUnavailableError } from "@/lib/p5/pricingContext";
import { unavailablePricing, withSitePricing } from "@/lib/p5/pricingReleaseClient";
import { runWithPricing } from "@/lib/p5/pricingReleaseScope";
import scenariosFile from "@/shared/publishedScenarios.json";

/**
 * Customer figures for the framed instant estimator.
 * Each scenario is the kitchen-cabinets, bathroom-vanity, or built-ins flow
 * (removal, island, counters, size, finish), priced by priceEstimate on the
 * release in scope. A number is shown only after that release was fetched.
 */

export type ScenarioId = "kitchen" | "vanity" | "wholeKitchen";

export type FlowScenario = {
  id: string;
  project: "kitchen-cabinets" | "bathroom-vanity" | "built-ins";
  tier: Tier;
  answers: Answers;
  inputs: string;
};

const ADDRESS = "100 N Capitol Blvd, Boise, ID";

export const PUBLISHED_SCENARIOS = scenariosFile.scenarios as unknown as FlowScenario[];

export function publishedScenario(id: ScenarioId): FlowScenario {
  const scenario = PUBLISHED_SCENARIOS.find((item) => item.id === id);
  if (!scenario) throw new Error(`Unknown published scenario ${id}.`);
  return scenario;
}

export function flowRange(project: FlowScenario["project"], tier: Tier, answers: Answers): { low: number; high: number } | null {
  const estimate = priceEstimate({
    brand: "cabinet",
    project,
    tier,
    answers,
    address: ADDRESS,
    property: null,
  });
  if (priceWithheld(estimate)) return null;
  const { low, high } = estimate.range;
  if (!(low > 0) || !(high > 0) || high < low) return null;
  return { low, high };
}

export function flowFigure(project: FlowScenario["project"], tier: Tier, answers: Answers): string | null {
  const range = flowRange(project, tier, answers);
  return range ? priceText(range) : null;
}

/** Customer total for one stated scenario. The release must already be in scope. */
export function engineCustomerFigure(scenario: FlowScenario): string | null {
  return flowFigure(scenario.project, scenario.tier, scenario.answers);
}

function liveRelease(release: ActivePricing): boolean {
  return release.source === "fetched" || release.source === "published" || release.source === "cached";
}

export function customerLabel(release: ActivePricing, scenario: FlowScenario): { inputs: string; figure: string } {
  return runWithPricing(release, () => {
    const figure = liveRelease(release) ? engineCustomerFigure(scenario) : null;
    return { inputs: scenario.inputs, figure: figure ?? "Call for pricing" };
  });
}

async function withCustomerPricing<T>(fn: (release: ActivePricing) => T): Promise<T> {
  try {
    return await withSitePricing(fn);
  } catch (error) {
    if (!(error instanceof PricingUnavailableError)) throw error;
    return fn(unavailablePricing());
  }
}

export async function publishedScenarioFigure(id: ScenarioId): Promise<{ inputs: string; figure: string }> {
  const scenario = publishedScenario(id);
  return withCustomerPricing((release) => customerLabel(release, scenario));
}

const TOKEN = /\{\{price:([a-z0-9-]+)\}\}/g;
const tokenCache = new Map<string, string>();

const TIERS: Record<string, Tier> = { essential: "builder", signature: "mid", premium: "high", luxury: "luxury" };

function kitchenAnswers(size: string): Answers {
  return { size, uppers: "standard", island: "no", counter: "none", removal: "yes" };
}

function vanityAnswers(type: string): Answers {
  const answers: Answers = { type, removal: "yes", extras: "none" };
  if (type === "custom" || type === "floating") answers.width = 5;
  return answers;
}

function builtInAnswers(type: string): Answers {
  const answers: Answers = { type };
  if (type !== "media") answers.width = 8;
  return answers;
}

function tokenRange(token: string): { low: number; high: number } | null {
  if (token === "kitchen-span") {
    const low = flowRange("kitchen-cabinets", "builder", kitchenAnswers("small"));
    const high = flowRange("kitchen-cabinets", "luxury", kitchenAnswers("large"));
    if (!low || !high) return null;
    return { low: low.low, high: high.high };
  }
  if (token === "kitchen-from") {
    const low = flowRange("kitchen-cabinets", "builder", kitchenAnswers("small"));
    return low ? { low: low.low, high: low.low } : null;
  }
  if (token === "vanity-span") {
    const low = flowRange("bathroom-vanity", "builder", vanityAnswers("single"));
    const high = flowRange("bathroom-vanity", "luxury", vanityAnswers("floating"));
    if (!low || !high) return null;
    return { low: low.low, high: high.high };
  }
  if (token === "vanity-from") {
    const low = flowRange("bathroom-vanity", "builder", vanityAnswers("single"));
    return low ? { low: low.low, high: low.low } : null;
  }
  if (token === "builtins-span") {
    const low = flowRange("built-ins", "builder", builtInAnswers("closet"));
    const high = flowRange("built-ins", "luxury", builtInAnswers("media"));
    if (!low || !high) return null;
    return { low: low.low, high: high.high };
  }
  if (token === "builtins-from") {
    const low = flowRange("built-ins", "builder", builtInAnswers("closet"));
    return low ? { low: low.low, high: low.low } : null;
  }
  const kitchen = /^kitchen-(small|medium|large)-(essential|signature|premium|luxury)(?:-perft)?$/.exec(token);
  if (kitchen) {
    const range = flowRange("kitchen-cabinets", TIERS[kitchen[2]], kitchenAnswers(kitchen[1]));
    if (!range) return null;
    if (!token.endsWith("-perft")) return range;
    const estimate = priceEstimate({
      brand: "cabinet",
      project: "kitchen-cabinets",
      tier: TIERS[kitchen[2]],
      answers: kitchenAnswers(kitchen[1]),
      address: ADDRESS,
      property: null,
    });
    const feet = Number(estimate.recipe.assumptions.join(" ").match(/About (\d+) ft of base/)?.[1]);
    if (!(feet > 0)) return null;
    return { low: range.low / feet, high: range.high / feet };
  }
  const vanity = /^vanity-(single|double|custom|floating)-(essential|signature|premium|luxury)$/.exec(token);
  if (vanity) return flowRange("bathroom-vanity", TIERS[vanity[2]], vanityAnswers(vanity[1]));
  const built = /^builtins-(mudroom|closet|office|media|laundry)-(essential|signature|premium|luxury)$/.exec(token);
  if (built) return flowRange("built-ins", TIERS[built[2]], builtInAnswers(built[1]));
  return null;
}

export function fillPriceTokens(text: string, release: ActivePricing): string {
  return text.replace(TOKEN, (_match, token: string) => {
    const key = `${release.source}:${release.digest}:${token}`;
    const cached = tokenCache.get(key);
    if (cached) return cached;
    const range = liveRelease(release) ? tokenRange(token) : null;
    const figure = range ? priceText(range) : "Call for pricing";
    tokenCache.set(key, figure);
    return figure;
  });
}

function rewrite<T>(value: T, release: ActivePricing): T {
  if (typeof value === "string") return fillPriceTokens(value, release) as T;
  if (Array.isArray(value)) return value.map((item) => rewrite(item, release)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) out[key] = rewrite(item, release);
    return out as T;
  }
  return value;
}

/** Replace {{price:...}} tokens in page copy with the live customer range. */
export async function applyPublishedPrices<T>(value: T): Promise<T> {
  return withCustomerPricing((release) => rewrite(value, release));
}
