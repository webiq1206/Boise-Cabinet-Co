/**
 * Standing rule (Jared t2199u, 4 December 2026): no hardcoded price on a
 * published page. Dollar amounts in customer content, the retired local
 * engine, and page components fail the build. The cost book and the
 * owner rate checks live in lib/p5 and are not scanned here.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = join(import.meta.dirname, "../..");
const ROOTS = ["app", "components", "shared", "data"];
/** Customer answer copy that lives outside those roots. */
const EXTRA_FILES = ["lib/phase1Answers.ts"];
const MONEY = /\$\s?\d[\d,]*(?:\.\d+)?(?:\s?[kKmM])?/g;
/** Staff screens that state the owner rate, company overhead, or a shared
 * planning assumption. ProjectServiceEditor is copied byte for byte with the
 * shared engine, so its unit basis stays in that file. */
const ALLOW_FILES = new Set([
  "components/ProjectServiceDefaultsEditor.tsx",
  "components/ProjectServiceEditor.tsx",
  "components/P5OverheadReview.tsx",
  "components/consultation/ConsultationFields.tsx",
]);

function files(dir, out = []) {
  for (const name of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${name}`;
    if (name === "node_modules" || name.startsWith(".")) continue;
    if (statSync(join(ROOT, rel)).isDirectory()) files(rel, out);
    else if (/\.(ts|tsx|json|md|mdx)$/.test(name)) out.push(rel);
  }
  return out;
}

export function hardcodedPrices() {
  const hits = [];
  for (const rel of [...ROOTS.flatMap((dir) => files(dir)), ...EXTRA_FILES]) {
    if (ALLOW_FILES.has(rel) || rel.startsWith("lib/p5/") || rel.includes("/generated/")) continue;
    const lines = readFileSync(join(ROOT, rel), "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      if (line.includes("hardcoded-price-allow")) return;
      const matches = line.match(MONEY) ?? [];
      const prices = matches.filter((token) => !/^\$\d$/.test(token));
      if (prices.length) hits.push(`${rel}:${index + 1}: ${prices.join(", ")}`);
    });
  }
  return hits;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const hits = hardcodedPrices();
  if (hits.length) {
    console.error(`Hardcoded prices (${hits.length}):\n${hits.join("\n")}`);
    process.exit(1);
  }
  console.log("no-hardcoded-prices: OK");
}
