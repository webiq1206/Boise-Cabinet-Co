import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { hardcodedPrices } from "../scripts/guards/no-hardcoded-prices.mjs";

test("published pages do not hardcode a price", () => {
  assert.deepEqual(hardcodedPrices(), []);
});

test("startup loads the published release and the status route reports it", () => {
  const startup = readFileSync(new URL("../instrumentation-node.ts", import.meta.url), "utf8");
  const route = readFileSync(new URL("../app/api/p5-estimator/release/route.ts", import.meta.url), "utf8");
  assert.match(startup, /await warmSitePricing\(\)/);
  assert.match(route, /sitePricing\(\)/);
  assert.match(route, /sitePricingHealth\(\)/);
  assert.doesNotMatch(route, /\$\d/);
});
