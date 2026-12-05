/**
 * Brand figures and the shared engine, on whatever release is active.
 * The fixture names inputs only. No release id, digest, or dollar figure.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { customerPresentation } from "../lib/p5/customerProjection.ts";
import { netQuotePrice } from "../lib/p5/netPricingPolicy.ts";
import { sharedBookRate, type FinishTier } from "../lib/p5/priceBook.ts";
import { priceText } from "../lib/p5/presentation.ts";
import { sitePricing } from "../lib/p5/pricingReleaseClient.ts";
import { runWithPricing } from "../lib/p5/pricingReleaseScope.ts";
import { customerLabel, engineCustomerFigure, type PublishedScenario } from "../lib/publishedScenario.ts";

type Fixture = { scenarios: PublishedScenario[] };

function engineRange(scenario: PublishedScenario): string | null {
  let direct = 0;
  for (const line of scenario.lines) {
    const rate = sharedBookRate(line.code, scenario.tier as FinishTier, false);
    if (!rate || !(rate.amount > 0)) return null;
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
  if (!range || !(range.low > 0)) return null;
  return priceText(range);
}

test("the brand customer range matches the shared engine on the active release", async () => {
  const fixture = JSON.parse(readFileSync(new URL("../shared/publishedScenarios.json", import.meta.url), "utf8")) as Fixture;
  const release = await sitePricing();
  assert.equal(typeof release.version, "string");
  assert.equal(typeof release.digest, "string");
  assert.ok(fixture.scenarios.length >= 3);
  runWithPricing(release, () => {
    for (const scenario of fixture.scenarios) {
      const brand = engineCustomerFigure(scenario);
      const engine = engineRange(scenario);
      assert.equal(brand, engine, scenario.id);
      assert.equal(brand === null || !/cost|margin|markup|profit|overhead/i.test(brand), true, scenario.id);
    }
  });
  const held = { ...release, source: "baseline" as const };
  for (const scenario of fixture.scenarios) {
    assert.equal(customerLabel(held, scenario).figure, "Call for pricing", scenario.id);
  }
  const live = { ...release, source: "published" as const };
  runWithPricing(live, () => {
    for (const scenario of fixture.scenarios) {
      assert.equal(customerLabel(live, scenario).figure, engineRange(scenario), scenario.id);
    }
  });
});
