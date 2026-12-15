"use client";

import { type ReactNode } from "react";
import { PortalNavProvider } from "@/components/portal/PortalNavProvider";
import { PortalAuthGate } from "@/components/portal/PortalAuthGate";

export function PortalLayoutClient({ children }: { children: ReactNode }) {
  return (
    <PortalAuthGate role="customer">
      <PortalNavProvider>{children}</PortalNavProvider>
    </PortalAuthGate>
  );
}
