export type ConsentDecision = "denied" | "granted";

export type P5ConsentState = {
  ad_storage: ConsentDecision;
  analytics_storage: ConsentDecision;
  ad_user_data: ConsentDecision;
  ad_personalization: ConsentDecision;
  gpc: boolean;
};

const CONSENT_EVENT = "p5:consent";
const CAMPAIGN_KEYS = [
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;
const ATTRIBUTION_KEYS = [
  "p5_attribution_first_v1",
  "p5_attribution_latest_v1",
  "p5.quote-attribution.v1",
  "p5_entry_path",
] as const;

type PrivacyWindow = Window & {
  p5Consent?: P5ConsentState;
  __p5PendingCampaign?: Record<string, string>;
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
  clarity?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

export function isPrivacyTestSuppressed(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof navigator !== "undefined" && navigator.webdriver === true) return true;
  try {
    return window.sessionStorage.getItem("p5_analytics_disabled") === "1";
  } catch {
    return false;
  }
}

export function isGlobalPrivacyControlActive(): boolean {
  if (typeof window === "undefined") return false;
  const browserSignal = (navigator as Navigator & { globalPrivacyControl?: boolean })
    .globalPrivacyControl === true;
  return browserSignal || (window as PrivacyWindow).p5Consent?.gpc === true;
}

export function optionalTrackingAllowed(): boolean {
  if (typeof window === "undefined" || isPrivacyTestSuppressed() || isGlobalPrivacyControlActive()) {
    return false;
  }
  const consent = (window as PrivacyWindow).p5Consent;
  return consent?.ad_storage === "granted" &&
    consent?.analytics_storage === "granted" &&
    consent?.ad_user_data === "granted" &&
    consent?.ad_personalization === "granted";
}

export function consentedCampaignFromUrl(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const query = new URLSearchParams(window.location.search);
  const campaign: Record<string, string> = {};
  for (const key of CAMPAIGN_KEYS) {
    const value = query.get(key);
    if (value && value.length <= 300 && /^[A-Za-z0-9._~:-]+$/.test(value)) {
      campaign[key] = value;
    }
  }
  return campaign;
}

/**
 * Keep paid-click values in memory only while the visitor is deciding. The
 * query is removed from the address bar; it is persisted only after consent.
 */
export function capturePendingCampaignBeforeConsent(): void {
  if (typeof window === "undefined") return;
  const campaign = consentedCampaignFromUrl();
  const gpc = isGlobalPrivacyControlActive();
  if (Object.keys(campaign).length && !gpc && !isPrivacyTestSuppressed()) {
    (window as PrivacyWindow).__p5PendingCampaign = campaign;
  }
  stripCampaignFromAddressBar();
}

export function stripCampaignFromAddressBar(): void {
  if (typeof window === "undefined") return;
  try {
    const current = new URL(window.location.href);
    for (const key of CAMPAIGN_KEYS) current.searchParams.delete(key);
    const next = `${current.pathname}${current.search}${current.hash}`;
    window.history.replaceState(window.history.state, "", next);
  } catch {
    // Address-bar cleanup must never interfere with navigation or a form.
  }
}

export function clearCampaignAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    for (const key of ATTRIBUTION_KEYS) window.sessionStorage.removeItem(key);
    delete (window as PrivacyWindow).__p5PendingCampaign;
  } catch {
    // Storage may be disabled; tracking remains denied regardless.
  }
  stripCampaignFromAddressBar();
}

export function applyWindowConsent(decision: ConsentDecision, gpc: boolean): void {
  if (typeof window === "undefined") return;
  const granted = decision === "granted" && !gpc && !isPrivacyTestSuppressed();
  const state: P5ConsentState = {
    ad_storage: granted ? "granted" : "denied",
    analytics_storage: granted ? "granted" : "denied",
    ad_user_data: granted ? "granted" : "denied",
    ad_personalization: granted ? "granted" : "denied",
    gpc,
  };
  (window as PrivacyWindow).p5Consent = state;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
}

export function revokeOptionalTracking(): void {
  clearCampaignAttribution();
  disableLoadedTrackers();
}

export function disableLoadedTrackers(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const target = window as PrivacyWindow;
  try {
    // Revoke the already-loaded Pixel before replacing its callable entry point.
    target.fbq?.("consent", "revoke");
  } catch {
    // Vendor shutdown must not affect the site.
  }
  target.gtag = () => {};
  target.fbq = () => {};
  target.clarity = () => {};
  if (target.dataLayer) target.dataLayer.length = 0;

  document
    .querySelectorAll(
      'script#ga-init, script#p5-google-tag, script#meta-pixel, script#ms-clarity, script[src*="googletagmanager.com/gtag/js"], script[src*="connect.facebook.net/en_US/fbevents.js"], script[src*="clarity.ms/tag/"]',
    )
    .forEach((script) => script.remove());

  const cookieNames = document.cookie
    .split(";")
    .map((part) => part.trim().split("=")[0])
    .filter((name) => /^(?:_fbp|_fbc|_ga(?:_|$)|_gcl_)/.test(name));
  const host = window.location.hostname;
  const domains = [undefined, host, host.endsWith(".boisecabinet.co") || host === "boisecabinet.co" ? ".boisecabinet.co" : undefined];
  for (const name of cookieNames) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}

export function privacyRequestHeaders(): Record<string, string> {
  const gpc = isGlobalPrivacyControlActive();
  return {
    "X-P5-Ad-Consent": optionalTrackingAllowed() ? "granted" : "denied",
    "X-P5-GPC": gpc ? "1" : "0",
    "X-P5-Test-Suppressed": isPrivacyTestSuppressed() ? "1" : "0",
  };
}
