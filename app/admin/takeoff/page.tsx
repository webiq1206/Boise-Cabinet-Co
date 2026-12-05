"use client";

import { PortalShell } from "@/components/portal/PortalShell";

/**
 * Notice only (Jared, 4 December 2026, t2161u).
 * Retired on 29 November 2026 (owner: "Absolutely nothing can use the old
 * original estimators"). This address is where a brand site used to price a
 * takeoff from its own rate book. Scopes and plans are read and priced in P5
 * Scopes, from the one published cost book.
 */
export function TakeoffMovedNotice() {
  return (
    <div className="max-w-xl space-y-3">
      <h1 className="text-xl">Takeoff bidding has moved</h1>
      <p className="text-sm text-muted-foreground">
        Scopes and plan sets are read, matched to the cost book and priced in P5 Scopes. This site no longer prices a takeoff or keeps a rate book of its own.
      </p>
      <a
        className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm"
        href="https://p5homeco.com/scopes"
        target="_blank"
        rel="noreferrer"
      >
        Open P5 Scopes
      </a>
    </div>
  );
}

export default function RetiredTakeoffPage() {
  return (
    <PortalShell variant="admin" title="Takeoff bidding">
      <TakeoffMovedNotice />
    </PortalShell>
  );
}
