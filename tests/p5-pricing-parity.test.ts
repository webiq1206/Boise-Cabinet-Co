/**
 * Parity harness for one installed-cabinet input. The expected price is the
 * shared engine's result for that input. When p5-home-co publishes its fixture,
 * replace tests/fixtures/p5-pricing-parity.json with that file.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { netQuotePrice } from "../lib/p5/netPricingPolicy.ts";

type Fixture = {
  input: Parameters<typeof netQuotePrice>[0];
  expected: { price: number; netTarget: number; jobClass: string };
};

test("installed cabinets match the parity fixture", () => {
  const fixture = JSON.parse(readFileSync(new URL("./fixtures/p5-pricing-parity.json", import.meta.url), "utf8")) as Fixture;
  const priced = netQuotePrice(fixture.input);
  assert.equal(priced.price, fixture.expected.price);
  assert.equal(priced.netTarget, fixture.expected.netTarget);
  assert.equal(priced.jobClass, fixture.expected.jobClass);
});
