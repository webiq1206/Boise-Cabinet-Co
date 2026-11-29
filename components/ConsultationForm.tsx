"use client";

import { useEffect, useState } from "react";
import { clearWizardState } from "@/lib/estimate/wizardPersistence";
import { QuoteRequestForm } from "@/components/quote/QuoteRequestForm";
import { track, trackGoogleAdsLeadOnce } from "@/lib/analytics/track";
import { trackMetaLead } from "@/lib/analytics/metaPixel";
import { trackEstimatorEvent } from "@/lib/design/designAnalytics";
import { markEstimatorCompleted } from "@/lib/estimatorSession";

/**
 * Standalone consultation form for the homepage `#consult` section, the
 * installation page and the contact page: the family short form
 * ({@link QuoteRequestForm}).
 *
 * It attaches no price. The site's own planning engine was retired (owner,
 * 29 November 2026: nothing uses the old estimators), so a planning range a
 * visitor built on an older page is cleared from the browser here and never
 * sent. Prices come from the instant estimator at /instant-estimate.
 *
 * Style preferences from the finder (`brc_finder`) still pre-fill the message.
 * The form fires the same events it always has (form_started, form_completed,
 * form_error, the Google Ads lead with GA4 generate_lead, the Meta Lead with
 * the shared event id) exactly once at Step 1, and lead_details_added (counts
 * only) when Step 2 is saved.
 */
export function ConsultationForm({
  idPrefix = "qf",
}: {
  /** Stable field ids for the short form; one form per page. */
  idPrefix?: string;
} = {}) {
  const [defaultProjectType, setDefaultProjectType] = useState("");
  const [defaultMessage, setDefaultMessage] = useState("");

  // A planning range saved by the retired wizard is removed, never read.
  useEffect(() => {
    try { sessionStorage.removeItem("brc_estimate"); } catch { /* storage unavailable; non-fatal */ }
    try { clearWizardState(); } catch { /* storage unavailable; non-fatal */ }
  }, []);

  // Pre-fill from the guided finder ("Find your look"), if the visitor used it.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("brc_finder");
      if (!raw) return;
      const f = JSON.parse(raw) as {
        room?: string;
        look?: string;
        mood?: string;
        recommendedDoor?: string;
        finishNames?: string[];
      };
      const roomMap: Record<string, string> = {
        kitchen: "kitchen",
        bathroom: "bathroom",
        laundry: "laundry",
        mudroom: "laundry",
        pantry: "kitchen",
      };
      if (f.room && roomMap[f.room]) {
        setDefaultProjectType(roomMap[f.room]);
      }
      const parts: string[] = [];
      if (f.look) parts.push(`Style: ${f.look}`);
      if (f.mood) parts.push(`Color mood: ${f.mood}`);
      if (f.recommendedDoor) parts.push(`Door: ${f.recommendedDoor}`);
      if (f.finishNames?.length) parts.push(`Finishes I like: ${f.finishNames.slice(0, 4).join(", ")}`);
      if (parts.length) {
        setDefaultMessage(`From the finder - ${parts.join(". ")}.`);
      }
    } catch {
      /* sessionStorage unavailable; non-fatal */
    }
  }, []);

  return (
    <QuoteRequestForm
      idPrefix={idPrefix}
      defaultProjectType={defaultProjectType}
      defaultMessage={defaultMessage}
      onFirstFocus={() => track("form_started", { form: "consultation" })}
      onFailed={() => track("form_error", { form: "consultation" })}
      onAccepted={({ submissionId, replayed, projectType }) => {
        markEstimatorCompleted("consultation");
        if (replayed) return;
        trackEstimatorEvent("estimator_lead_submitted");
        track("form_completed", { form: "consultation" });
        trackGoogleAdsLeadOnce(submissionId, { projectType });
        // The shared event id dedupes this browser Lead with the server's Conversions API Lead.
        trackMetaLead(submissionId);
      }}
      onDetailsSaved={({ fields, files }) =>
        track("lead_details_added", { form: "consultation", fields_count: fields, files_count: files })
      }
    />
  );
}
