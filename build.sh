#!/bin/bash
set -e
# Install the reviewed dependency graph. Isolate generated downloads from
# tracked public assets so build timestamps do not dirty the source tree.
node scripts/review-dependencies.mjs
npm ci --include=dev --no-audit --no-fund
P5_BUILD_DOWNLOADS="$(mktemp -d)"
export P5_BUILD_DOWNLOADS
test -d "$P5_BUILD_DOWNLOADS"
trap 'rm -rf "$P5_BUILD_DOWNLOADS"' EXIT
# Keep the pdf.js worker served from /public in sync with the installed
# pdfjs-dist version. IMPORTANT: this must be the LEGACY build — the modern
# worker/library require features like Promise.withResolvers (iOS 17.4+) and
# break the interactive catalog on older iPhones/Safari.
cp node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs public/pdf.worker.min.mjs
# NOTE: the deploy build must never run `db:push` (or any schema mutation).
# Replit's Publish flow diffs the dev database against production and applies
# the schema changes itself, asking the user to confirm anything destructive.
# A db:push here targets the production DATABASE_URL and hangs the whole
# deploy whenever drizzle-kit raises its interactive data-loss prompt.
# Remove any previous standalone tree so each deploy assembles a clean one. The
# Replit workspace persists across deploys, so a stale standalone (including its
# traced node_modules) can survive on disk and leave a missing dependency that
# crashes the server with MODULE_NOT_FOUND at startup. (.next/cache is kept for
# fast incremental builds; it is pruned at the end of this script.)
rm -rf .next/standalone
npm run build

# The standalone server (server.js) chdir's to .next/standalone and serves
# /_next/static from ./.next/static and public/ assets from ./public. `next build`
# creates neither, so we provide both here.
#
# _next/static is small — copy it.
rm -rf .next/standalone/.next/static
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/static
#
# Link the large public assets individually so downloads can live inside
# the standalone bundle without duplicating the full catalog image library.
mkdir -p .next/standalone/public
for item in public/* public/.[!.]*; do
  [ -e "$item" ] || continue
  [ "$item" != public/downloads ] || continue
  ln -sfn "../../../$item" ".next/standalone/$item"
done
mkdir -p .next/standalone/public/downloads
cp -a public/downloads/. .next/standalone/public/downloads/
node scripts/package-downloads.mjs
# Include a verified runtime in the deployment artifact, not just the workspace.
bash scripts/package-node-runtime.sh
# Submit sitemap URLs to IndexNow for search engine indexing.
if command -v node &>/dev/null; then
  node scripts/submit-indexnow.mjs || echo "IndexNow submission skipped (non-fatal)"
fi
# Remove regenerable build/tooling caches so they are not shipped in the deployment
# image. The standalone runtime (.next/standalone/server.js) reads none of them, but
# Replit's Repl layer ships the whole workspace regardless of .gitignore, so anything
# left on disk bloats that layer AND its duplicate cache layer during image assembly
# on the small cr-2-4 (2 vCPU / 4 GB) build machine.
#   .next/cache : webpack/build incremental cache (hundreds of MB).
#   .cache      : Playwright browsers + bun/npm tooling caches (~1GB+).
# Both regenerate on demand, so removing them here is safe. Also drop the small
# catalog-verification scratch files left in the repo root.
if ! rm -rf .next/cache .cache; then
  echo "[build] Cache cleanup was incomplete; continuing because these caches are regenerable." >&2
fi
rm -f .tmp-osc-*.txt
