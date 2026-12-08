/**
 * Published prices come from the instant estimator (owner rule, applied to
 * this site on 8 December 2026).
 *
 * Every cabinet, vanity, built-in, refacing, painting or refinishing price this
 * site publishes must be one the P5 instant estimator (the tool behind "Get an
 * instant estimate") shows for the inputs the copy states, so a visitor who
 * opens the estimator is never told a different story.
 * scripts/pricing/p5-published-figures.mts runs the estimator and writes
 * shared/content/p5PublishedFigures.json; these tests pin the copy to it.
 *
 * A dollar amount in published copy must be a number in the JSON (a low, a
 * high, a per foot value or a span value), and an amount written as a range
 * ("$X to $Y") must be one of its ranges. Any other dollar figure must be
 * listed below with the reason it is not a price for our work (a city permit
 * fee, a budget band the visitor picks). Work the estimator does not price
 * (hardware pieces, countertops alone, appliances, outdoor kitchens, whole-home
 * programs) carries no figure at all.
 *
 * When the cost book changes: re-run the script (npm run pricing:p5-figures),
 * then change the copy until these tests pass. Never allowlist a cabinet price.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

type Range = { low: number; high: number };
type Tier = Range & { finish: string; perFoot?: Range };
type Span = Range & { perFoot?: Range };
type Case = {
  project: string;
  label: string;
  inputs: Record<string, string | number | boolean>;
  feet?: number;
  feetLabel?: string;
  tiers: Record<'builder' | 'mid' | 'high' | 'luxury', Tier>;
  spans: Record<'essentialToSignature' | 'signatureToPremium' | 'premiumToLuxury' | 'allFinishes', Span>;
};
type Figures = {
  about: string;
  asOf: string;
  rulesVersion: string;
  costBookRelease: string;
  inputs: { brand: string; finishes: Record<string, string> };
  cases: Record<string, Case>;
  said: Record<string, { rangeNotes: string[]; excluded: string[]; undetermined: string[] }>;
};

const FIGURES_FILE = 'shared/content/p5PublishedFigures.json';
const figures = JSON.parse(readFileSync(FIGURES_FILE, 'utf8')) as Figures;
const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const range = (r: Range) => `${money(r.low)} to ${money(r.high)}`;

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(full);
  }
  return out;
}
const unix = (f: string) => f.split(path.sep).join('/');

/**
 * Not published copy: this site's retired planning engine and the screens that
 * ran it (unreachable, see tests/p5-local-estimators-retired.test.ts), the
 * shared document estimator's code, admin and signed-in screens, the lead
 * marketplace and the figures file itself.
 */
const NOT_COPY: RegExp[] = [
  /^shared\/estimate(Engine|Validation|Record|InputSchema)\.ts$/,
  /^shared\/planningCurrency\.ts$/,
  /^shared\/portalPlaceholder\.ts$/,
  /^shared\/(schema|leadMarketplace)[^/]*\.ts$/,
  /^shared\/supplier\//,
  /^lib\/(p5|design|assistant|pdf|assessors)\//,
  /^lib\/(leadDashboard|googleAdsConversion)\.ts$/,
  /^components\/(estimate|admin|portal|marketplace)\//,
  /^components\/approved\/KitchenPlanningRange\.tsx$/,
  /^components\/P5[^/]*$/,
  /^components\/ProjectService[^/]*$/,
  /^app\/(admin|api|portal|marketplace|contractor|contractors)\//,
];

/** Every file whose text is published: posts, guides, FAQs, room and city pages, the worksheet PDF, project pages. */
const COPY_FILES = [
  ...walk('shared'),
  ...walk('app'),
  ...walk('components'),
  ...walk('lib'),
  'data/projects.json',
]
  .map(unix)
  .filter((f) => !NOT_COPY.some((r) => r.test(f)));

/**
 * Dollar figures that are not a price for our work, by file, as the exact text
 * they sit in. A cabinet, vanity, built-in or refresh price never belongs here.
 */
const NOT_OUR_PRICE: Record<string, Array<{ text: string; why: string }>> = {
  'shared/content/cityCabinetGuides.ts': [
    {
      text: "Kuna\\'s fee schedule charges $65 for a plumbing permit on an existing home, with $10 added per extra fixture, and residential building submittals carry a $70 fee",
      why: 'City of Kuna permit fees, attributed to its fee schedule',
    },
  ],
  'components/consultation/ConsultationFields.tsx': [
    {
      text: '"Under $15k",\n  "$15k - $30k",\n  "$30k - $50k",\n  "$50k - $75k",\n  "$75k - $100k",\n  "Over $100k",',
      why: "the request form's budget bands: the visitor's own budget, chosen by them, not a price we state",
    },
  ],
  'shared/claims.ts': [
    { text: '"$1"', why: 'a regular expression replacement token, not a figure' },
  ],
  'shared/addressValidation.ts': [
    { text: '"$1 "', why: 'a regular expression replacement token, not a figure' },
  ],
  'components/catalog/CatalogBrowser.tsx': [
    { text: '" $1"', why: 'a regular expression replacement token, not a figure' },
  ],
};

/** Comments are not published. */
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const AMOUNT = String.raw`\d{1,3}(?:,\d{3})+|\d+`;
const FIGURE = new RegExp(String.raw`\$(${AMOUNT})(?:\.\d+)?(k\b)?(?:(\s*(?:to|and|-|–|—|\\u2013|\\u2014)\s*)\$(${AMOUNT})(k\b)?)?`, 'g');

const allowedAmounts = new Set<string>();
const allowedRanges = new Set<string>();
const add = (r: Range | undefined) => {
  if (!r) return;
  allowedAmounts.add(money(r.low));
  allowedAmounts.add(money(r.high));
  allowedRanges.add(range(r));
};
for (const c of Object.values(figures.cases)) {
  for (const t of Object.values(c.tiers)) {
    add(t);
    add(t.perFoot);
  }
  for (const s of Object.values(c.spans)) {
    add(s);
    add(s.perFoot);
  }
}

type Found = { at: number; text: string; first: string; second?: string; separator?: string; suffixed: boolean };
function figuresIn(file: string): { text: string; found: Found[] } {
  const text = stripComments(readFileSync(file, 'utf8'));
  const found: Found[] = [];
  for (const m of text.matchAll(FIGURE)) {
    found.push({
      at: m.index!,
      text: m[0],
      first: `$${m[1]}`,
      separator: m[3]?.trim(),
      second: m[4] === undefined ? undefined : `$${m[4]}`,
      suffixed: Boolean(m[2] || m[5]) || /\.\d/.test(m[0]),
    });
  }
  return { text, found };
}

function inAllowlist(file: string, text: string, at: number): boolean {
  for (const { text: snippet } of NOT_OUR_PRICE[file] ?? []) {
    for (let j = text.indexOf(snippet); j >= 0; j = text.indexOf(snippet, j + 1)) {
      if (at >= j && at < j + snippet.length) return true;
    }
  }
  return false;
}

/** A figure is ours when each amount is in the JSON and, written as a range, the pair is one of its ranges. */
function fromTheEstimator(f: Found): boolean {
  if (f.suffixed) return false;
  if (!allowedAmounts.has(f.first)) return false;
  if (f.second === undefined) return true;
  if (!allowedAmounts.has(f.second)) return false;
  // "$X for a single vanity and $Y for a double" lists two figures; "$X to $Y" is a range.
  if (f.separator === 'and') return true;
  return f.separator === 'to' && allowedRanges.has(`${f.first} to ${f.second}`);
}

test('the figures file states its inputs: cabinet brand, every finish, December 2026', () => {
  assert.equal(figures.asOf, 'December 2026');
  assert.equal(figures.inputs.brand, 'cabinet');
  assert.match(figures.about, /scripts\/pricing\/p5-published-figures\.mts/);
  assert.ok(figures.rulesVersion, 'the estimator rules version is recorded');
  assert.ok(figures.costBookRelease, 'the cost book release is recorded');
  assert.deepEqual(figures.inputs.finishes, { builder: 'Essential', mid: 'Signature', high: 'Premium', luxury: 'Luxury' });
  for (const id of ['kitchen-small', 'kitchen-medium', 'kitchen-large', 'kitchen-medium-ready', 'kitchen-large-island-stacked', 'kitchen-medium-quartz', 'vanity-single', 'vanity-double', 'vanity-custom-4', 'vanity-floating-4', 'vanity-single-linen', 'refresh-paint-medium', 'refresh-reface-medium', 'refresh-restain-medium', 'builtin-mudroom-8', 'builtin-laundry-8', 'builtin-closet-8', 'builtin-office-8', 'builtin-bookshelves-8', 'builtin-media']) {
    assert.ok(figures.cases[id], `the JSON prices ${id}`);
  }
  for (const [id, c] of Object.entries(figures.cases)) {
    assert.ok(c.label.length > 0, `${id} states its inputs`);
    assert.ok(figures.said[id], `${id} records what the estimator says is left out`);
    for (const t of Object.values(c.tiers)) assert.ok(Number.isInteger(t.low) && t.low > 0 && t.low < t.high, `${id} is a range`);
    assert.ok(c.tiers.builder.high < c.tiers.luxury.high && c.tiers.builder.low < c.tiers.mid.low, `${id} rises with finish`);
    assert.deepEqual({ low: c.spans.allFinishes.low, high: c.spans.allFinishes.high }, { low: c.tiers.builder.low, high: c.tiers.luxury.high }, `${id} all finishes is the full band`);
  }
});

test('the scope wording in copy is the estimator\'s own', () => {
  assert.deepEqual(figures.said['kitchen-medium'].excluded, ['Plumbing, electrical and appliance changes', 'Backsplash tile, flooring and painting', 'Countertops and reconnecting the sink']);
  assert.deepEqual(figures.said['kitchen-medium'].undetermined, ['Permits, if your jurisdiction requires one for this work.']);
  assert.deepEqual(figures.said['vanity-single'].excluded, ['Moving plumbing or electrical', 'Flooring, wall repair and painting behind the old vanity', 'Mirrors and lighting']);
  assert.deepEqual(figures.said['builtin-bookshelves-8'].excluded, ['Electrical, lighting and plumbing', 'Wall repair and painting around the new built-in']);
  const guide = readFileSync('shared/content/wave1/boiseRemodelingCostGuide.ts', 'utf8');
  assert.match(guide, /Not included, in the estimator\\'s own words: plumbing, electrical and appliance changes; backsplash tile, flooring and painting; countertops and reconnecting the sink/);
  assert.match(guide, /Permits, if your jurisdiction requires one for this work, are not yet determined/);
});

test('every dollar amount in published copy is an instant estimate figure from the JSON', () => {
  assert.ok(COPY_FILES.length > 200, 'the copy files were found');
  const problems: string[] = [];
  let ours = 0;
  for (const file of COPY_FILES) {
    if (!existsSync(file)) continue;
    const { text, found } = figuresIn(file);
    for (const f of found) {
      if (fromTheEstimator(f)) {
        ours += 1;
        continue;
      }
      if (inAllowlist(file, text, f.at)) continue;
      problems.push(`${file}: ${f.text}`);
    }
  }
  assert.deepEqual(problems, [], 'a figure that is not in p5PublishedFigures.json (re-run the script, or name the inputs the estimator prices)');
  assert.ok(ours > 50, 'the copy quotes the estimator');
});

test('every allowlisted figure is still in its file', () => {
  for (const [file, entries] of Object.entries(NOT_OUR_PRICE)) {
    const text = stripComments(readFileSync(file, 'utf8'));
    for (const e of entries) {
      assert.ok(text.includes(e.text), `${file} no longer holds "${e.text.slice(0, 50)}": remove it from the allowlist`);
      assert.ok(e.why.length > 10, 'each entry says why');
      assert.equal(/cabinet|vanity|built-in|refac|kitchen/i.test(e.why) && !/Kuna|budget/i.test(e.why), false, 'a cabinet price is never allowlisted');
    }
  }
});

test('the retired market figures are gone from published copy', () => {
  const retired = [
    /\$15,000/, /\$45,000/, /\$2,500/, /\$8,000/, /\$25,000/, /\$3,500/, /\$12,000/, /\$40,000/, /\$120,000/,
    /\$1,200\+?(?! to)/, /\$450/, /\$900/, /\$300/, /\$500\b/, /\$30,000/, /\$22,000/, /\$31,000/, /\$16,000/, /\$28,000/,
    /June 2026 (?:cost index|planning bands)/,
  ];
  for (const file of COPY_FILES) {
    if (!existsSync(file)) continue;
    const text = stripComments(readFileSync(file, 'utf8'));
    for (const r of retired) assert.equal(text.match(r)?.[0] ?? null, null, `${file} still publishes ${r}`);
  }
});

test('copy that carries an estimator figure says it is a preliminary instant estimate range, dated', () => {
  for (const file of COPY_FILES) {
    if (!existsSync(file)) continue;
    const { text, found } = figuresIn(file);
    if (!found.some(fromTheEstimator)) continue;
    assert.ok(/instant estimate/i.test(text), `${file} names the instant estimate`);
    assert.ok(/preliminary/i.test(text), `${file} calls the figure preliminary`);
    assert.ok(/December 2026/.test(text), `${file} dates the figure`);
    assert.equal(text.match(/instant (?:quote|bid)|guaranteed price|final price/i)?.[0] ?? null, null, file);
  }
});

test('no two cases are added together', () => {
  // A whole-home or kitchen and bath figure would be a sum of cases; the estimator shows no such range.
  const sums = new Set<string>();
  const kitchen = figures.cases['kitchen-medium'];
  for (const id of ['vanity-single', 'vanity-double', 'builtin-mudroom-8', 'builtin-laundry-8', 'builtin-closet-8', 'builtin-bookshelves-8', 'builtin-media']) {
    const other = figures.cases[id];
    for (const s of Object.keys(kitchen.spans) as Array<keyof Case['spans']>) {
      sums.add(money(kitchen.spans[s].low + other.spans[s].low));
      sums.add(money(kitchen.spans[s].high + other.spans[s].high));
    }
    for (const t of Object.keys(kitchen.tiers) as Array<keyof Case['tiers']>) {
      sums.add(money(kitchen.tiers[t].low + other.tiers[t].low));
      sums.add(money(kitchen.tiers[t].high + other.tiers[t].high));
    }
  }
  for (const s of sums) if (allowedAmounts.has(s)) sums.delete(s);
  for (const file of COPY_FILES) {
    if (!existsSync(file)) continue;
    const text = stripComments(readFileSync(file, 'utf8'));
    for (const s of sums) assert.equal(text.includes(s), false, `${file} adds two cases into ${s}`);
  }
});

test('the pages that open the instant estimate quote its own range for a stated room', async () => {
  const kitchen = range(figures.cases['kitchen-medium'].spans.allFinishes);
  const single = range(figures.cases['vanity-single'].spans.allFinishes);
  const double = range(figures.cases['vanity-double'].spans.allFinishes);
  const stated = /medium kitchen with about 20 feet of base cabinets, standard uppers and no island/;

  const { getRoomFaqs } = await import('../shared/catalog/roomFaqs.ts');
  const { ROOM_CATEGORIES } = await import('../shared/catalog/roomCategories.ts');
  const faqsFor = (slug: string) => getRoomFaqs(ROOM_CATEGORIES.find((room: { slug: string }) => room.slug === slug)!);
  const kitchenFaq = faqsFor('kitchen')[0].answer;
  assert.ok(kitchenFaq.includes(kitchen), 'the kitchen room FAQ quotes the medium kitchen');
  assert.match(kitchenFaq, stated);
  assert.match(kitchenFaq, /preliminary/);
  assert.match(kitchenFaq, /December 2026/);
  const vanityFaq = faqsFor('bathroom')[0].answer;
  assert.ok(vanityFaq.includes(single) && vanityFaq.includes(double), 'the bathroom room FAQ quotes both vanities');

  // FAQ answers feed the FAQPage structured data, so the schema carries the same figures.
  const cities = readFileSync('shared/content/cityCabinetGuides.ts', 'utf8');
  assert.equal(cities.split(kitchen).length - 1, 7, 'Meridian (twice), Nampa, Kuna, Star, Caldwell and Middleton quote the medium kitchen');
  assert.ok(cities.includes(range(figures.cases['kitchen-large-island'].spans.premiumToLuxury)), 'Eagle quotes the large kitchen with an island at Premium to Luxury');

  const worksheet = readFileSync('shared/resourcePdfContent.ts', 'utf8');
  const k = figures.cases['kitchen-medium'].spans.allFinishes;
  assert.ok(worksheet.includes(`'${money(k.low)}', '${money(k.high)}', '___________']`), 'the worksheet row is the medium kitchen');

  const posts = readFileSync('shared/content/premiumPosts.ts', 'utf8');
  for (const t of ['builder', 'mid', 'high', 'luxury'] as const) {
    const tier = figures.cases['kitchen-medium'].tiers[t];
    assert.ok(posts.includes(`<tr><td>${tier.finish}</td><td>${range(tier.perFoot!)}</td>`), `the per foot table row for ${tier.finish}`);
  }
});
