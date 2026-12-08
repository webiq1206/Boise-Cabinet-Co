/**
 * Every cabinet price this site publishes comes from the P5 instant estimator
 * (owner, 21 November 2026: "We should always base everything off of the
 * engine ... I do not want to mislead people"; applied to this site on
 * 8 December 2026). It is the estimator the "Get an instant estimate" button
 * opens, so a page never shows a number the estimator would not show for the
 * same answers.
 *
 * This script runs that estimator for each case the site publishes a figure
 * for and writes shared/content/p5PublishedFigures.json. The site never
 * imports p5-home-co: the JSON is committed, and tests/p5-published-figures.test.ts
 * pins the copy to it.
 *
 * Run (from this repository, with p5-home-co checked out beside it):
 *
 *   npm run pricing:p5-figures
 *
 * P5_HOME_CO_DIR points at another checkout. Pass --check to compare the
 * estimator's answers with the committed JSON without writing it.
 *
 * The cost book: the estimator on p5homeco.com prices from the PUBLISHED
 * release, and the cabinet lines of the release live since 7 December 2026
 * (P5-BID-2026-12-06) differ from the catalog compiled into p5-home-co. So
 * the lines this brand's four projects use are read from the cost book
 * workbook as published and kept beside this script
 * (p5-live-cost-rows.json: builder, mid, high, luxury cost and the remodel
 * adjustment per code). Every other line and every bid rule is p5-home-co's
 * own. When a new release changes a cabinet line, update that file from the
 * workbook and run this again. The file holds internal costs: it is never
 * imported by anything the site serves.
 *
 * Inputs, stated so anyone can re-run them:
 *   - brand "cabinet", its four estimator projects, every finish tier
 *   - only answers a visitor can give (flows.ts); an answer not named is the
 *     flow's default
 *   - a Boise address and no property record
 *   - the customer range is customerEstimate().range, exactly what a visitor
 *     is shown on screen, with the note under it and the lists of what is
 *     excluded and not yet determined
 */

import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..", "..");
const p5Dir = path.resolve(process.env.P5_HOME_CO_DIR ?? path.join(repo, "..", "p5-home-co"));
const outFile = path.join(repo, "shared", "content", "p5PublishedFigures.json");
const liveRows = JSON.parse(readFileSync(path.join(here, "p5-live-cost-rows.json"), "utf8")) as { release: string; readOn: string; rows: Record<string, number[]> };

const NOW = new Date("2026-12-08T12:00:00Z");
const ADDRESS = "100 Example Ave, Boise, ID 83702";
const BRAND = "cabinet";

const load = (rel: string) => import(pathToFileURL(path.join(p5Dir, rel)).href);
const scope = await load("lib/p5/pricingReleaseScope.ts");
const context = await load("lib/p5/pricingContext.ts");
const price = await load("app/lib/estimator/price.ts");
const flows = await load("app/lib/estimator/flows.ts");

// The published release, as far as this brand's projects read it: the compiled catalog with the live rows laid over it.
const base = scope.baselinePricing();
const lines = base.snapshot.lines.map((row: unknown[]) => row.slice());
const seen = new Set<string>();
for (const row of lines) {
  const live = liveRows.rows[row[0] as string];
  if (!live) continue;
  [row[10], row[11], row[12], row[13], row[14]] = live;
  seen.add(row[0] as string);
}
for (const code of Object.keys(liveRows.rows)) if (!seen.has(code)) throw new Error(`The catalog has no line ${code}.`);
context.setDefaultPricing({ ...base, version: liveRows.release, digest: `workbook rows read ${liveRows.readOn}`, snapshot: { ...base.snapshot, lines }, source: "published" });

const TIERS = ["builder", "mid", "high", "luxury"] as const;
type Tier = (typeof TIERS)[number];
const TIER_NAMES: Record<Tier, string> = { builder: "Essential", mid: "Signature", high: "Premium", luxury: "Luxury" };
type Answers = Record<string, string | number>;
type Range = { low: number; high: number };

/** Refuse an input the estimator cannot be given: a visitor could never see that figure. */
function checkInputs(project: string, answers: Answers) {
  const flow = flows.flowById(project);
  if (!flow) throw new Error(`No estimator project ${project}.`);
  for (const [id, value] of Object.entries(answers)) {
    const q = flow.questions.find((x: { id: string }) => x.id === id);
    if (!q) throw new Error(`${project} asks no question "${id}".`);
    if (q.kind === "number") {
      const n = Number(value);
      if (!(n >= q.min && n <= q.max && Math.round(n / q.step) * q.step === n)) throw new Error(`${project}: ${id} ${value} is not an answer a visitor can enter.`);
    } else if (q.kind === "choice") {
      if (!q.options.some((o: { id: string }) => o.id === value)) throw new Error(`${project}: ${id} "${value}" is not an option.`);
    }
  }
}

type View = Range & { rangeNotes: string[]; excluded: string[]; undetermined: string[]; codes: string[] };
const usedCodes = new Set<string>();

function run(project: string, tier: Tier, answers: Answers): View {
  checkInputs(project, answers);
  const estimate = price.priceEstimate({ brand: BRAND, project, tier, answers, address: ADDRESS, property: null }, { now: NOW });
  if (price.priceWithheld(estimate)) throw new Error(`The estimator withholds a price for ${project} ${tier} ${JSON.stringify(answers)}.`);
  const codes = estimate.doc.tasks.map((t: { costCode?: string | null }) => t.costCode).filter(Boolean) as string[];
  for (const code of codes) usedCodes.add(code);
  const view = price.customerEstimate(estimate, { token: "t".repeat(40), address: null, createdAt: NOW, officialCopy: "after-review" });
  const low = view.range?.low;
  const high = view.range?.high;
  if (typeof low !== "number" || typeof high !== "number") throw new Error(`No customer range for ${project} ${tier}.`);
  return { low, high, rangeNotes: [...(view.guide.rangeNotes ?? [])], excluded: [...view.guide.excluded], undetermined: [...view.guide.undetermined], codes };
}

/** Per foot, rounded outward so a stated band is never narrower than the range it came from. */
const perFoot = (r: Range, feet: number): Range => ({ low: Math.floor(r.low / feet), high: Math.ceil(r.high / feet) });

type Case = { id: string; project: string; label: string; answers: Answers; feet?: number; feetLabel?: string };

const KITCHEN = { small: 14, medium: 20, large: 26 } as const;
const REFRESH = { small: 26, medium: 36, large: 46 } as const;
const sizes = ["small", "medium", "large"] as const;
const CASES: Case[] = [
  // New kitchen cabinets, installed, old cabinets removed, no countertops (the estimator's defaults).
  ...sizes.map((size) => ({ id: `kitchen-${size}`, project: "kitchen-cabinets", feet: KITCHEN[size], feetLabel: "ft of base cabinets",
    label: `New kitchen cabinets, ${size} kitchen (about ${KITCHEN[size]} ft of base cabinets), standard uppers, no island, cabinets only, existing cabinets removed`, answers: { size } })),
  ...sizes.map((size) => ({ id: `kitchen-${size}-ready`, project: "kitchen-cabinets", feet: KITCHEN[size], feetLabel: "ft of base cabinets",
    label: `New kitchen cabinets, ${size} kitchen (about ${KITCHEN[size]} ft of base cabinets), standard uppers, no island, cabinets only, space ready (nothing to remove)`, answers: { size, removal: "no" } })),
  ...sizes.map((size) => ({ id: `kitchen-${size}-stacked`, project: "kitchen-cabinets",
    label: `New kitchen cabinets, ${size} kitchen, uppers to the ceiling, no island, cabinets only, existing cabinets removed`, answers: { size, uppers: "stacked" } })),
  ...sizes.map((size) => ({ id: `kitchen-${size}-island`, project: "kitchen-cabinets",
    label: `New kitchen cabinets, ${size} kitchen, standard uppers, island cabinets (about 8 ft), cabinets only, existing cabinets removed`, answers: { size, island: "yes" } })),
  { id: "kitchen-large-island-stacked", project: "kitchen-cabinets", label: "New kitchen cabinets, large kitchen, uppers to the ceiling, island cabinets (about 8 ft), cabinets only, existing cabinets removed", answers: { size: "large", island: "yes", uppers: "stacked" } },
  ...(["quartz", "granite", "butcher", "laminate"] as const).map((counter) => ({ id: `kitchen-medium-${counter}`, project: "kitchen-cabinets",
    label: `New kitchen cabinets with ${counter === "butcher" ? "butcher block" : counter} countertops, medium kitchen, standard uppers, no island, existing cabinets removed`, answers: { size: "medium", counter } })),
  // Bathroom vanities.
  { id: "vanity-single", project: "bathroom-vanity", label: "Single vanity, 24 to 36 inches, with top, existing vanity removed", answers: { type: "single" } },
  { id: "vanity-double", project: "bathroom-vanity", label: "Double vanity, 60 to 72 inches, with top, existing vanity removed", answers: { type: "double" } },
  ...[3, 4, 5, 6].map((width) => ({ id: `vanity-custom-${width}`, project: "bathroom-vanity", feet: width, feetLabel: "ft wide",
    label: `Custom built vanity, ${width} ft wide, existing vanity removed`, answers: { type: "custom", width } })),
  ...[4, 5, 6].map((width) => ({ id: `vanity-floating-${width}`, project: "bathroom-vanity", feet: width, feetLabel: "ft wide",
    label: `Custom floating vanity, ${width} ft wide, existing vanity removed`, answers: { type: "floating", width } })),
  { id: "vanity-single-linen", project: "bathroom-vanity", label: "Single vanity with a linen tower, existing vanity removed", answers: { type: "single", extras: "linen" } },
  { id: "vanity-single-medicine", project: "bathroom-vanity", label: "Single vanity with a recessed medicine cabinet, existing vanity removed", answers: { type: "single", extras: "medicine" } },
  // Painting, refacing and refinishing existing cabinets, with new pulls and knobs (the default).
  ...(["paint", "reface", "restain"] as const).flatMap((method) => sizes.map((size) => ({ id: `refresh-${method}-${size}`, project: "cabinet-refresh", feet: REFRESH[size], feetLabel: "ft of cabinets",
    label: `${method === "paint" ? "Professional cabinet painting" : method === "reface" ? "Cabinet refacing" : "Cabinet restain or refinish"}, ${size} kitchen (about ${REFRESH[size]} ft of cabinets), new pulls and knobs`, answers: { method, size } }))),
  // Built-ins, by the width of the wall.
  ...(["mudroom", "laundry", "closet", "office", "bookshelves"] as const).flatMap((type) => [6, 8, 10, 12].map((width) => ({ id: `builtin-${type}-${width}`, project: "built-ins", feet: width, feetLabel: "ft wide",
    label: `${{ mudroom: "Mudroom lockers and bench", laundry: "Laundry room cabinets (uppers and base cabinets with a top)", closet: "Walk-in closet system", office: "Home office desk and uppers", bookshelves: "Built-in bookshelves with lower doors" }[type]}, ${width} ft wall`, answers: { type, width } }))),
  { id: "builtin-media", project: "built-ins", label: "Media wall (full entertainment wall)", answers: { type: "media" } },
];

const cases: Record<string, unknown> = {};
const said: Record<string, { rangeNotes: string[]; excluded: string[]; undetermined: string[] }> = {};
for (const c of CASES) {
  const tiers: Record<string, unknown> = {};
  const ranges = {} as Record<Tier, Range>;
  for (const t of TIERS) {
    const v = run(c.project, t, c.answers);
    ranges[t] = { low: v.low, high: v.high };
    tiers[t] = { finish: TIER_NAMES[t], ...ranges[t], ...(c.feet ? { perFoot: perFoot(ranges[t], c.feet) } : {}) };
    if (t === "mid") said[c.id] = { rangeNotes: v.rangeNotes, excluded: v.excluded, undetermined: v.undetermined };
  }
  const span = (a: Tier, b: Tier) => { const r = { low: ranges[a].low, high: ranges[b].high }; return { ...r, ...(c.feet ? { perFoot: perFoot(r, c.feet) } : {}) }; };
  cases[c.id] = {
    project: c.project, label: c.label, inputs: c.answers, ...(c.feet ? { feet: c.feet, feetLabel: c.feetLabel } : {}), tiers,
    spans: { essentialToSignature: span("builder", "mid"), signatureToPremium: span("mid", "high"), premiumToLuxury: span("high", "luxury"), allFinishes: span("builder", "luxury") },
  };
}
for (const code of usedCodes) if (!liveRows.rows[code]) throw new Error(`A case reads cost book line ${code}, which is not in p5-live-cost-rows.json. Read it from the workbook first.`);

let p5Commit = "unknown";
try { p5Commit = process.env.P5_SOURCE_REVISION || execSync("git rev-parse --short HEAD", { cwd: p5Dir }).toString().trim(); } catch {}

const figures = {
  about: "Preliminary customer ranges from the P5 instant estimator (the tool behind \"Get an instant estimate\"), one estimate per finish tier per case. Written by scripts/pricing/p5-published-figures.mts; do not edit by hand.",
  asOf: "December 2026",
  generatedOn: NOW.toISOString().slice(0, 10),
  p5Commit,
  rulesVersion: price.ESTIMATOR_RULES_VERSION,
  costBookRelease: liveRows.release,
  inputs: { brand: BRAND, address: "A Boise address, no property record", finishes: TIER_NAMES },
  cases,
  said,
};
const text = JSON.stringify(figures, null, 2) + "\n";
if (process.argv.includes("--check")) {
  const current = JSON.parse(readFileSync(outFile, "utf8"));
  const strip = (x: Record<string, unknown>) => JSON.stringify({ ...x, p5Commit: null });
  if (strip(current) !== strip(figures)) { console.error("The estimator's answers differ from shared/content/p5PublishedFigures.json. Run npm run pricing:p5-figures and update the copy."); process.exit(1); }
  console.log("Published figures match the estimator.");
} else {
  writeFileSync(outFile, text);
  console.log(`Wrote ${Object.keys(cases).length} cases to ${path.relative(repo, outFile)}.`);
}
