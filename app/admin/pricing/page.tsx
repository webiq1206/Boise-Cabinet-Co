"use client";

import { PortalShell } from "@/components/portal/PortalShell";

/**
 * Notice only (Jared, 4 December 2026, t2161u).
 * Retired on 29 November 2026 (owner: "Absolutely nothing can use the old
 * original estimators"). This address is where a brand site used to edit its
 * own unit costs. Nothing on this site reads or edits those costs. Every rate
 * comes from the published P5 cost book.
 */
export function PricingMovedNotice() {
  return (
    <div className="max-w-xl space-y-3">
      <h1 className="text-xl">Unit costs have moved</h1>
      <p className="text-sm text-muted-foreground">
        Every price now comes from the one published P5 cost book. This site's own unit costs are no longer read by anything, so they are no longer edited here.
      </p>
      <a
        className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm"
        href="https://p5homeco.com/admin/pricing"
        target="_blank"
        rel="noreferrer"
      >
        Open P5 pricing
      </a>
    </div>
  );
}

export default function RetiredPricingPage() {
  return (
    <PortalShell variant="admin" title="Unit costs">
      <PricingMovedNotice />
    </PortalShell>
  );
}
