import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SITE_CONFIG } from "../shared/siteConfig.ts";
import {
  BUILT_INS_CABINETS_HEADLINE,
  CABINETS_HUB_HEADLINE,
  ESTIMATE_HEADLINE,
  KITCHEN_CABINETS_HEADLINE,
} from "../lib/aboveFoldHeadlines.ts";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("each first-screen page has one swappable headline and the existing wording", () => {
  assert.equal(CABINETS_HUB_HEADLINE, "Cabinets by room");
  assert.equal(KITCHEN_CABINETS_HEADLINE, "Kitchen cabinets");
  assert.equal(BUILT_INS_CABINETS_HEADLINE, "Built-in cabinets"); // sentence case, SEO audit 20 November 2026
  // Owner call (2026-11-01): the /estimate headline uses the site's primary
  // action wording in sentence case instead of "Get an Estimate".
  assert.equal(ESTIMATE_HEADLINE, "Request a cabinet quote");

  const headlines = read("lib/aboveFoldHeadlines.ts");
  assert.equal(headlines.match(/export const /g)?.length, 4);

  assert.match(read("app/cabinets/page.tsx"), /title=\{CABINETS_HUB_HEADLINE\}/);
  assert.match(read("app/cabinets/[room]/page.tsx"), /roomCopy.h1Lead/);
  assert.match(read("app/cabinets/[room]/page.tsx"), /roomCopy.h1Accent/);
  assert.match(read("app/estimate/page.tsx"), /Request a cabinet quote<\/h1>/);
  assert.match(read("app/estimate/page.tsx"), /KitchenCabinetsQuoteForm/);
  // The planning wizard was retired (owner, 29 November 2026): the instant estimate link takes its place.
  assert.doesNotMatch(read("app/estimate/page.tsx"), /EstimateCalculatorWizard/);
  assert.match(read("app/estimate/page.tsx"), /INSTANT_ESTIMATE_HREF/);
});

test("call and text links are the site E.164 phone, rendered on each first-screen page", () => {
  assert.equal(SITE_CONFIG.phoneHref, "tel:+12084771169");
  assert.equal(SITE_CONFIG.phoneSmsHref, "sms:+12084771169");
  const actions = read("components/marketing/AboveFoldActions.tsx");
  assert.match(actions, /href=\{SITE_CONFIG\.phoneHref\}/);
  assert.match(actions, /href=\{SITE_CONFIG\.phoneSmsHref\}/);
  assert.match(actions, />\s*Call\s*</);
  assert.match(actions, />\s*Text\s*</);
  for (const path of ["app/cabinets/page.tsx", "app/cabinets/[room]/page.tsx", "app/estimate/page.tsx"]) {
    assert.match(read(path), /AboveFoldActions/);
  }
});
