"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ApprovedBrand } from "@/components/approved/ApprovedBrand";
import { AccountForm } from "./AccountForm";
import { useAuth } from "@/hooks/useAuth";
import { PortalShell } from "@/components/portal/PortalShell";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface PortalAuthGateProps {
  children: ReactNode;
  /** Required role; defaults to customer */
  role?: "customer" | "admin";
  title?: string;
}

export function PortalAuthGate({
  children,
  role = "customer",
  title = "Client Portal",
}: PortalAuthGateProps) {
  const { isLoading, isAuthenticated, isCustomer, isAdmin } = useAuth();

  const path = usePathname();
  if (role === "customer" && (isLoading || !isAuthenticated || !isCustomer)) {
    return (
      <section className="bcc-entry pt-0" aria-label="Cabinet account">
        <header className="bcc-top">
          <a aria-label="Boise Cabinet Co home" href="/"><ApprovedBrand /></a>
          <a href="/contact">Get help</a>
        </header>
        <div className="bcc-columns">
          <div className="bcc-title">
            <h1>Cabinet projects</h1>
            <p>Sign in to review your cabinet selections and message your project team.</p>
          </div>
          <div className="bcc-access">
            {isLoading ? <p role="status">Checking your account…</p> :
              <Suspense fallback={<p role="status">Loading sign-in…</p>}>
                <AccountForm projectPath={path || "/portal"}/>
              </Suspense>}
          </div>
          <section className="bcc-billing">
            <h2>Looking for an invoice?</h2>
            <p>Use the email on your P5 project for contract details, invoices and your balance.</p>
            <a href="https://p5homeco.com/portal">Open P5 client portal ↗</a>
          </section>
        </div>
      </section>
    );
  }
  if (isLoading) {
    return (
      <PortalShell variant="admin" title={title}>
        <div className="max-w-5xl mx-auto space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </PortalShell>
    );
  }

  const allowed = role === "admin" ? isAdmin : isCustomer;

  if (!isAuthenticated || !allowed) {
    const returnTo = typeof window !== "undefined" ? window.location.pathname : "/portal";
    const loginHref = `/login?returnTo=${encodeURIComponent(returnTo)}`;

    return (
      <PortalShell variant="admin" title={title}>
        <div className="max-w-md mx-auto pt-8">
          <Card>
            <CardContent className="pt-6 text-center space-y-4">
              <p className="text-card-foreground text-sm">
                Sign in to access your dashboard.
              </p>
              <Button
                variant="brand"
                type="button"
                className="w-full"
                onClick={() => {
                  window.location.assign(loginHref);
                }}
              >
                Sign in
              </Button>
            </CardContent>
          </Card>
        </div>
      </PortalShell>
    );
  }

  return <>{children}</>;
}
