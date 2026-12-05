/**
 * /admin/pricing and /admin/takeoff are notices only (Jared, 4 December 2026,
 * t2161u). Wording and markup match the live Boise Remodeling Co pages.
 * Neither route computes or shows a price.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PricingPage, { PricingMovedNotice } from "../app/admin/pricing/page.tsx";
import TakeoffPage, { TakeoffMovedNotice } from "../app/admin/takeoff/page.tsx";

(globalThis as typeof globalThis & { React: typeof React }).React = React;

const text = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const PRICE_DATA = /\$\s?\d|\b\d{2,}(?:\.\d+)?\b|\b\d{2}-\d{2}-\d{2}\b|\bmargin\b|\bmarkup\b|\boverhead\b|\bcontingency\b|\bgross profit\b/i;

function assertNotice(html: string, heading: string, href: string, label: string) {
  assert.match(html, new RegExp(`<h1 class="text-xl">${heading}</h1>`));
  assert.match(html, /class="max-w-xl space-y-3"/);
  assert.match(html, new RegExp(`href="${href}"`));
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noreferrer"/);
  assert.match(html, new RegExp(`>${label}</a>`));
  assert.equal(html.includes("\u2014"), false);
  assert.equal(html.includes(String.fromCharCode(38) + "mdash;"), false);
  assert.equal(/near me/i.test(html), false);
  assert.equal(PRICE_DATA.test(text(html)), false, text(html));
}

test("/admin/pricing renders the moved notice and no price data", () => {
  const html = renderToStaticMarkup(React.createElement(PricingMovedNotice));
  assertNotice(
    html,
    "Unit costs have moved",
    "https://p5homeco.com/admin/pricing",
    "Open P5 pricing",
  );
  assert.match(text(html), /Every price now comes from the one published P5 cost book/);
  assert.equal(typeof PricingPage, "function");
  const source = readFileSync(new URL("../app/admin/pricing/page.tsx", import.meta.url), "utf8");
  assert.match(source, /<PortalShell variant="admin" title="Unit costs">/);
  assert.match(source, /<PricingMovedNotice \/>/);
  assert.doesNotMatch(source, /estimateEngine|priceBook|KitchenPlanningRange|calculateEstimate|activeBook\(/);
});

test("/admin/takeoff renders the moved notice and no price data", () => {
  const html = renderToStaticMarkup(React.createElement(TakeoffMovedNotice));
  assertNotice(
    html,
    "Takeoff bidding has moved",
    "https://p5homeco.com/scopes",
    "Open P5 Scopes",
  );
  assert.match(text(html), /This site no longer prices a takeoff or keeps a rate book of its own/);
  assert.equal(typeof TakeoffPage, "function");
  const source = readFileSync(new URL("../app/admin/takeoff/page.tsx", import.meta.url), "utf8");
  assert.match(source, /<PortalShell variant="admin" title="Takeoff bidding">/);
  assert.match(source, /<TakeoffMovedNotice \/>/);
  assert.doesNotMatch(source, /estimateEngine|priceBook|KitchenPlanningRange|calculateEstimate|activeBook\(/);
});

test("both moved notices stay under the noindex admin layout", () => {
  const layout = readFileSync(new URL("../app/admin/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /index:\s*false/);
  assert.match(layout, /follow:\s*false/);
  assert.match(layout, /nocache:\s*true/);
  assert.match(layout, /nosnippet:\s*true/);
});
