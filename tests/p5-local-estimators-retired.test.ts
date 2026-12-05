/**
 * Local estimators retired (owner, 29 November 2026): "Absolutely nothing can
 * use the old original estimators."
 *
 * The only prices this site can produce come from the framed instant estimator
 * (/instant-estimate, priced on p5homeco.com) and the shared document
 * estimator in lib/p5 (the released cost book). The site's own planning engine
 * stays in the repository, unreachable: this test fails when any page,
 * component, route or service imports a value from it, or mounts one of the
 * retired screens.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(import.meta.dirname, "..");

/** Modules that can compute, validate or package a locally computed price. */
const ENGINE_MODULES = [
  "shared/estimateEngine",
  "shared/estimateValidation",
  "shared/estimateRecord",
  "shared/estimateInputSchema",
  "lib/design/designToEstimate",
];

/** Screens that ran the engine. They stay in the repository, unmounted. */
const RETIRED_SCREENS = [
  "components/estimate/EstimateCalculatorWizard",
  "components/estimate/LazyEstimateCalculatorWizard",
  "components/estimate/EstimateResultPanel",
];

/** The engine's own files and the retired screens may import each other. */
const RETIRED_FILES = new Set([
  ...ENGINE_MODULES.map((m) => `${m}.ts`),
  ...RETIRED_SCREENS.map((m) => `${m}.tsx`),
]);

/** Pricing functions by name, wherever they might be re-exported from. */
const PRICING_CALLS = /\b(calculateEstimate|calculateCombinedEstimate|getSelectionMultiplier|buildStoredEstimate|buildCombinedStoredEstimate|buildConsultationEstimatePayload|buildCombinedConsultationPayload|buildEstimateRecord|formatEstimateRangeShort|getDesignEstimate|safeCombinedEstimate|validateCombinedEstimate|validateEstimateResult|consultationSiteEstimate)\s*\(/;

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(join(ROOT, dir))) {
    const path = `${dir}/${name}`;
    if (name === "node_modules" || name.startsWith(".")) continue;
    if (statSync(join(ROOT, path)).isDirectory()) {
      // The shared document estimator prices from the released cost book.
      if (path === "lib/p5") continue;
      files(path, out);
    } else if (/\.(ts|tsx)$/.test(name)) out.push(path);
  }
  return out;
}

const SOURCES = ["app", "components", "server", "lib", "hooks", "shared"].flatMap((dir) => files(dir));

/** Every import statement of a file: its text and the module it names. */
function imports(source: string): { text: string; from: string }[] {
  const out: { text: string; from: string }[] = [];
  const re = /import\s+([\s\S]*?)\s+from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
  for (let m = re.exec(source); m; m = re.exec(source)) out.push({ text: m[1] ?? "dynamic", from: m[2] ?? m[3] });
  return out;
}

const resolves = (from: string, target: string) => from.replace(/^@\//, "").replace(/\.tsx?$/, "").endsWith(target) || from.replace(/\.tsx?$/, "").endsWith(`/${target.split("/").pop()}`) && target.endsWith(from.replace(/^(\.\.?\/)+/, "").replace(/\.tsx?$/, ""));

/** `import type { ... }`, or a list whose every name is marked `type`. A type computes nothing. */
function typeOnly(text: string): boolean {
  if (/^type\b/.test(text)) return true;
  const list = /^\{([\s\S]*)\}$/.exec(text.trim());
  if (!list) return false;
  const names = list[1].split(",").map((n) => n.trim()).filter(Boolean);
  return names.length > 0 && names.every((n) => /^type\s/.test(n));
}

/** Source without its comments, so a name mentioned in prose is not a call. */
const code = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

test("nothing outside the retired engine imports a value from it", () => {
  const offenders: string[] = [];
  for (const file of SOURCES) {
    if (RETIRED_FILES.has(file)) continue;
    for (const imp of imports(readFileSync(join(ROOT, file), "utf8"))) {
      const engine = ENGINE_MODULES.find((m) => resolves(imp.from, m));
      if (engine && !typeOnly(imp.text)) offenders.push(`${file} imports from ${engine}`);
    }
  }
  assert.deepEqual(offenders, [], "the local planning engine is retired: price through /instant-estimate");
});

test("no page or component mounts a retired estimator screen", () => {
  const offenders: string[] = [];
  for (const file of SOURCES) {
    if (RETIRED_FILES.has(file)) continue;
    for (const imp of imports(readFileSync(join(ROOT, file), "utf8"))) {
      const screen = RETIRED_SCREENS.find((m) => resolves(imp.from, m));
      if (screen && !typeOnly(imp.text)) offenders.push(`${file} imports ${screen}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("no pricing function is called outside the retired engine", () => {
  const offenders = SOURCES.filter((file) => !RETIRED_FILES.has(file))
    // teamEmail.ts still defines the retired planning-range builder; nothing calls it.
    .filter((file) => PRICING_CALLS.test(code(readFileSync(join(ROOT, file), "utf8")).replace(/export function \w+\s*\(/g, "")))
    .map((file) => relative(ROOT, join(ROOT, file)));
  assert.deepEqual(offenders, []);
});

test("the request route drops a posted planning range and sends no estimate to p5", () => {
  const route = readFileSync(join(ROOT, "app/api/consultation/route.ts"), "utf8");
  assert.match(route, /estimate: undefined as typeof posted\.estimate/);
  assert.match(route, /estimateRecord: undefined as typeof posted\.estimateRecord/);
  assert.equal(/consultationSiteEstimate/.test(route), false, "no structured estimate is built for p5");
  const bridgeCall = route.slice(route.lastIndexOf("forwardConsultationToP5Intake("));
  assert.equal(/^\s*estimate:(?!\s*undefined)/m.test(bridgeCall.slice(0, bridgeCall.indexOf("after(() => pending)"))), false);
});

test("the chat probe is availability only and carries no price", async () => {
  const { GET } = await import("../app/api/assistant/chat/route.ts");
  const response = await GET();
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(body), ["available"]);
  assert.equal(typeof body.available, "boolean");
  assert.equal(JSON.stringify(body).includes("$"), false);
});

test("the assistant has no pricing tool and points to the instant estimate", async () => {
  const { ASSISTANT_TOOLS, buildAssistantLeadBody } = await import("../lib/assistant/tools.ts");
  assert.deepEqual(ASSISTANT_TOOLS.map((tool) => tool.name), ["get_business_info", "save_lead", "request_human_handoff"]);
  const body = buildAssistantLeadBody(
    { name: "Dana Test", phone: "2085550100", email: "dana@example.invalid", address: null, message: null, budget: null, timeline: null },
    { transcript: "Homeowner: hello" },
  );
  assert.equal(body.estimate, null);
  assert.equal(body.estimateRecord, null);
  const { buildSystemPrompt } = await import("../lib/assistant/systemPrompt.ts");
  const prompt = buildSystemPrompt();
  assert.match(prompt, /\/instant-estimate/);
  assert.equal(/calculate_estimate|update_project/.test(prompt), false);
  assert.equal(/—/.test(prompt), false);
});

test("the quote page and room pages show the instant estimate, not a local range", () => {
  const estimatePage = readFileSync(join(ROOT, "app/estimate/page.tsx"), "utf8");
  assert.match(estimatePage, /INSTANT_ESTIMATE_HREF/);
  assert.match(estimatePage, /KitchenCabinetsQuoteForm/, "the request form stays the path to a person");
  const roomPage = readFileSync(join(ROOT, "app/cabinets/[room]/page.tsx"), "utf8");
  assert.equal(/typicalRange|formatPlanningCurrency/.test(roomPage), false);
  assert.match(roomPage, /instantEstimateHref\(estimatorProject\)/);
});
