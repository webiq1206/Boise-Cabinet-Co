"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { GoogleAnalytics } from "@/components/seo/GoogleAnalytics";
import { MetaPixel } from "@/components/seo/MetaPixel";
import { MicrosoftClarity } from "@/components/seo/MicrosoftClarity";
import { PrivacyChoices } from "@/components/privacy/PrivacyChoices";
import {
  applyWindowConsent,
  capturePendingCampaignBeforeConsent,
  isGlobalPrivacyControlActive,
  isPrivacyTestSuppressed,
  revokeOptionalTracking,
  type ConsentDecision,
} from "@/lib/privacy/browserConsent";

const STORAGE_KEY = "p5_ad_measurement_consent";

type ConsentResponse = {
  decision?: ConsentDecision;
  gpcActive?: boolean;
  hasStoredChoice?: boolean;
};

function localChoice(): ConsentDecision | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function saveLocalChoice(value: ConsentDecision): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // The server cookie remains the durable choice.
  }
}

export function PrivacyConsentProvider({ children }: { children: ReactNode }) {
  const [decision, setDecision] = useState<ConsentDecision>("denied");
  const [gpc, setGpc] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const settle = useCallback((next: ConsentDecision, hasGpc: boolean) => {
    const effective: ConsentDecision = hasGpc || isPrivacyTestSuppressed() ? "denied" : next;
    setDecision(effective);
    setGpc(hasGpc);
    applyWindowConsent(effective, hasGpc);
  }, []);

  useEffect(() => {
    let active = true;
    const browserGpc = isGlobalPrivacyControlActive();
    capturePendingCampaignBeforeConsent();
    if (browserGpc || isPrivacyTestSuppressed()) revokeOptionalTracking();
    applyWindowConsent("denied", browserGpc);

    const headers: Record<string, string> = {};
    if (browserGpc) headers["X-P5-GPC"] = "1";
    if (isPrivacyTestSuppressed()) headers["X-P5-Test-Suppressed"] = "1";

    fetch("/api/privacy/consent", { cache: "no-store", headers })
      .then(async (response) => {
        if (!response.ok) throw new Error("Consent status unavailable");
        return response.json() as Promise<ConsentResponse>;
      })
      .then((result) => {
        if (!active) return;
        const local = localChoice();
        const hasGpc = browserGpc || result.gpcActive === true;
        const serverDecision = result.decision === "granted" ? "granted" : "denied";
        // A locally saved refusal overrides a stale server grant. An allow is
        // accepted only when the server cookie confirms it.
        const next = local === "denied"
          ? "denied"
          : serverDecision === "granted" && local !== "denied"
            ? "granted"
            : "denied";
        if (hasGpc || isPrivacyTestSuppressed()) {
          saveLocalChoice("denied");
          revokeOptionalTracking();
        } else if (next === "denied" && (result.hasStoredChoice || local === "denied")) {
          revokeOptionalTracking();
        }
        settle(next, hasGpc);
        setPanelOpen((!result.hasStoredChoice && local === null) || hasGpc);
        setResolved(true);
      })
      .catch(() => {
        if (!active) return;
        settle("denied", browserGpc);
        setPanelOpen(true);
        setResolved(true);
      });

    const checkGpc = () => {
      if (isGlobalPrivacyControlActive()) {
        saveLocalChoice("denied");
        revokeOptionalTracking();
        settle("denied", true);
        setPanelOpen(true);
      }
    };
    window.addEventListener("focus", checkGpc);
    window.addEventListener("pageshow", checkGpc);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || event.newValue !== "denied") return;
      saveLocalChoice("denied");
      revokeOptionalTracking();
      settle("denied", isGlobalPrivacyControlActive());
    };
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener("focus", checkGpc);
      window.removeEventListener("pageshow", checkGpc);
      window.removeEventListener("storage", onStorage);
    };
  }, [settle]);

  const choose = useCallback(async (requested: ConsentDecision) => {
    setError(null);
    const hasGpc = isGlobalPrivacyControlActive() || gpc;
    if (requested === "denied" || hasGpc || isPrivacyTestSuppressed()) {
      saveLocalChoice("denied");
      revokeOptionalTracking();
      settle("denied", hasGpc);
      setDecision("denied");
    }
    setSaving(true);
    try {
      const response = await fetch("/api/privacy/consent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(hasGpc ? { "X-P5-GPC": "1" } : {}),
          ...(isPrivacyTestSuppressed() ? { "X-P5-Test-Suppressed": "1" } : {}),
        },
        body: JSON.stringify({ decision: requested }),
      });
      if (!response.ok) throw new Error("Could not save your privacy choice.");
      const result = (await response.json()) as ConsentResponse;
      const finalDecision: ConsentDecision =
        requested === "granted" && result.decision === "granted" && !result.gpcActive
          ? "granted"
          : "denied";
      saveLocalChoice(finalDecision);
      if (finalDecision === "denied") revokeOptionalTracking();
      settle(finalDecision, result.gpcActive === true || hasGpc);
      setDecision(finalDecision);
      setGpc(result.gpcActive === true || hasGpc);
      setPanelOpen(false);
    } catch {
      saveLocalChoice("denied");
      revokeOptionalTracking();
      settle("denied", hasGpc);
      setDecision("denied");
      setPanelOpen(true);
      setError("We could not save your choice. Optional tracking will stay off.");
    } finally {
      setSaving(false);
    }
  }, [gpc, settle]);

  const tagsAllowed =
    resolved &&
    decision === "granted" &&
    !gpc &&
    !isPrivacyTestSuppressed() &&
    process.env.NODE_ENV === "production";

  return (
    <>
      {children}
      {tagsAllowed ? (
        <>
          <GoogleAnalytics />
          <MetaPixel />
          <MicrosoftClarity />
        </>
      ) : null}
      <PrivacyChoices
        open={panelOpen}
        decision={decision}
        gpc={gpc}
        saving={saving}
        error={error}
        onAllow={() => void choose("granted")}
        onReject={() => void choose("denied")}
        onOpen={() => setPanelOpen(true)}
        onClose={() => setPanelOpen(false)}
      />
    </>
  );
}
