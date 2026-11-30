import test from "node:test";
import assert from "node:assert/strict";
import { FIXED_CHARGES, fixedBookCharge } from "../lib/p5/netPricingPolicy.ts";
import { PROJECT_SERVICE_RATE, PROJECT_SERVICE_ROLES } from "../lib/p5/projectServices.ts";

// Compiled default for a new quote. A published pricing release, and any
// locked, signed or saved estimate, keeps the amount it already carries.
test("new quotes sell superintendent 01-31-02 at $120 an hour", () => {
  assert.equal(FIXED_CHARGES["01-31-02"]?.price, 120);
  assert.equal(FIXED_CHARGES["01-31-02"]?.hours, 1);
  assert.equal(fixedBookCharge("01-31-02")?.price, 120);
  assert.equal(fixedBookCharge("PB-01-31-02")?.price, 120);
});

test("project services 01-31-03, 01-31-04 and 01-31-05 stay $125", () => {
  assert.equal(PROJECT_SERVICE_RATE, 125);
  assert.deepEqual(PROJECT_SERVICE_ROLES.map((role) => role.code), ["01-31-03", "01-31-04", "01-31-05"]);
  for (const role of PROJECT_SERVICE_ROLES) assert.equal(FIXED_CHARGES[role.code], undefined);
});
