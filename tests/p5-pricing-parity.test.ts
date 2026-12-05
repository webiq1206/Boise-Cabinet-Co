/**
 * Page figures and priceEstimate, on whatever release is active.
 * Scenarios name flow inputs only. No release id, digest, or dollar figure.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { priceEstimate, priceWithheld } from "../lib/estimator/price.ts";
import { priceText } from "../lib/p5/presentation.ts";
import { sitePricing } from "../lib/p5/pricingReleaseClient.ts";
import { runWithPricing } from "../lib/p5/pricingReleaseScope.ts";
import { customerLabel, engineCustomerFigure, fillPriceTokens, type FlowScenario } from "../lib/publishedScenario.ts";
import scenarios from "../shared/publishedScenarios.json" with { type: "json" };

const ADDRESS = "100 N Capitol Blvd, Boise, ID";

const SAMPLE: FlowScenario[] = [
  ...(scenarios.scenarios as FlowScenario[]),
  {
    id: "kitchen-small-essential",
    project: "kitchen-cabinets",
    tier: "builder",
    answers: { size: "small", uppers: "standard", island: "no", counter: "none", removal: "yes" },
    inputs: "small Essential kitchen",
  },
  {
    id: "kitchen-large-luxury",
    project: "kitchen-cabinets",
    tier: "luxury",
    answers: { size: "large", uppers: "standard", island: "no", counter: "none", removal: "yes" },
    inputs: "large Luxury kitchen",
  },
  {
    id: "vanity-double",
    project: "bathroom-vanity",
    tier: "mid",
    answers: { type: "double", removal: "yes", extras: "none" },
    inputs: "double vanity",
  },
  {
    id: "vanity-custom",
    project: "bathroom-vanity",
    tier: "high",
    answers: { type: "custom", width: 5, removal: "yes", extras: "none" },
    inputs: "custom vanity, 5 ft",
  },
  {
    id: "vanity-floating",
    project: "bathroom-vanity",
    tier: "luxury",
    answers: { type: "floating", width: 5, removal: "yes", extras: "none" },
    inputs: "floating vanity, 5 ft",
  },
  {
    id: "builtins-closet",
    project: "built-ins",
    tier: "builder",
    answers: { type: "closet", width: 8 },
    inputs: "closet, 8 ft",
  },
  {
    id: "builtins-media",
    project: "built-ins",
    tier: "mid",
    answers: { type: "media" },
    inputs: "media wall",
  },
];

function directFigure(scenario: FlowScenario): string | null {
  const estimate = priceEstimate({
    brand: "cabinet",
    project: scenario.project,
    tier: scenario.tier,
    answers: scenario.answers,
    address: ADDRESS,
    property: null,
  });
  if (priceWithheld(estimate)) return null;
  const { low, high } = estimate.range;
  if (!(low > 0) || !(high >= low)) return null;
  return priceText({ low, high });
}

test("published flow figures match priceEstimate on the active release", async () => {
  const release = await sitePricing();
  assert.equal(typeof release.version, "string");
  assert.equal(typeof release.digest, "string");
  assert.ok(release.version.length > 0 && release.digest.length > 0);
  runWithPricing(release, () => {
    for (const scenario of SAMPLE) {
      const brand = engineCustomerFigure(scenario);
      const engine = directFigure(scenario);
      assert.equal(brand, engine, scenario.id);
      assert.equal(brand === null || !/cost|margin|markup|profit|overhead|contingency/i.test(brand), true, scenario.id);
    }
  });
  const held = { ...release, source: "baseline" as const };
  for (const scenario of scenarios.scenarios as FlowScenario[]) {
    assert.equal(customerLabel(held, scenario).figure, "Call for pricing", scenario.id);
  }
  const live = { ...release, source: "published" as const };
  runWithPricing(live, () => {
    for (const scenario of scenarios.scenarios as FlowScenario[]) {
      assert.equal(customerLabel(live, scenario).figure, directFigure(scenario) ?? "Call for pricing", scenario.id);
    }
    const filled = fillPriceTokens(
      "Medium Signature kitchen {{price:kitchen-medium-signature}}. From {{price:kitchen-from}}. Span {{price:kitchen-span}}. Vanity {{price:vanity-single-signature}}. Built-in {{price:builtins-closet-essential}}.",
      live,
    );
    assert.equal(filled.includes("{{price:"), false);
    assert.equal(/cost|margin|markup|profit|overhead/i.test(filled), false);
    const perFoot = fillPriceTokens("{{price:kitchen-medium-signature-perft}}", live);
    assert.equal(perFoot === "Call for pricing" || perFoot.startsWith("$"), true);
  });
});
