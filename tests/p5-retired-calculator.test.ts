/**
 * The retired local calculator must not show a zero price. It points to the
 * instant estimate or says Call for pricing.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { POST } from "../app/api/estimate/calculate/route.ts";
import { getDesignEstimate } from "../lib/design/designToEstimate.ts";
import { calculateCombinedEstimate, calculateEstimate } from "../shared/estimateEngine.ts";
import type { DesignState } from "../components/design-studio/DesignStudioProvider.tsx";

test("the retired calculator route does not return a price", async () => {
  const response = await POST(new Request("https://example.invalid/api/estimate/calculate", { method: "POST" }));
  assert.equal(response.status, 410);
  const body = await response.json() as { nextStep?: string; priceLow?: number; priceHigh?: number };
  assert.equal(body.nextStep, "/estimate");
  assert.equal("priceLow" in body, false);
  assert.equal("priceHigh" in body, false);
  assert.equal(JSON.stringify(body).includes("$0"), false);
});

test("a design and a wizard selection do not become a zero price", () => {
  assert.equal(calculateEstimate({ project: "kitchen", layout: "", size: 25, sizeUpper: 18, doorStyle: "", finishSlug: "", finishCategory: "matte", finishTier: "", construction: "" }, 3), null);
  assert.equal(calculateCombinedEstimate([{ project: "kitchen", layout: "", size: 25, sizeUpper: 18, doorStyle: "", finishSlug: "", finishCategory: "", finishTier: "", construction: "" }]), null);
  const design = { roomType: "kitchen", modules: [], layout: null, doorStyle: null, finish: null } as unknown as DesignState;
  assert.equal(getDesignEstimate(design, { size: 25 }), null);
});

test("the empty wizard tells the visitor to call and links the instant estimate", () => {
  const panel = readFileSync(new URL("../components/estimate/EstimateResultPanel.tsx", import.meta.url), "utf8");
  const wizard = readFileSync(new URL("../components/estimate/EstimateCalculatorWizard.tsx", import.meta.url), "utf8");
  assert.match(panel, /Call for pricing/);
  assert.match(panel, /href="\/instant-estimate"/);
  assert.match(panel, /!\(result\.priceLow > 0\)/);
  assert.match(wizard, /Call for pricing/);
  assert.doesNotMatch(panel, /\$0/);
  assert.doesNotMatch(wizard, /\$0/);
});
