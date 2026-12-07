export const AD_CONSENT_COOKIE = "p5_ad_measurement_consent";

export type ServerConsentRequest = {
  cookieValue?: string;
  consentHeader?: string;
  secGpcHeader?: string | null;
  gpcHeader?: string | null;
  testSuppressedHeader?: string | null;
};

export function serverGpcActive(input: ServerConsentRequest): boolean {
  return input.secGpcHeader === "1" || input.gpcHeader === "1";
}

export function serverTestSuppressed(input: ServerConsentRequest): boolean {
  return input.testSuppressedHeader === "1";
}

export function serverOptionalTrackingAllowed(input: ServerConsentRequest): boolean {
  return input.cookieValue === "granted" &&
    input.consentHeader === "granted" &&
    !serverGpcActive(input) &&
    !serverTestSuppressed(input);
}

export function safeEventSourceUrl(rawUrl: string | null | undefined, canonicalOrigin: string): string {
  try {
    const parsed = new URL(rawUrl || canonicalOrigin);
    const canonical = new URL(canonicalOrigin);
    if (parsed.origin !== canonical.origin) return `${canonical.origin}/contact`;
    return `${canonical.origin}${parsed.pathname || "/"}`;
  } catch {
    return `${new URL(canonicalOrigin).origin}/contact`;
  }
}
