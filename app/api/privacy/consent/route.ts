import { NextRequest, NextResponse } from "next/server";
import { AD_CONSENT_COOKIE } from "@/lib/privacy/serverConsent";

export const dynamic = "force-dynamic";

function gpcActive(request: NextRequest): boolean {
  return request.headers.get("sec-gpc") === "1" || request.headers.get("x-p5-gpc") === "1";
}

function testSuppressed(request: NextRequest): boolean {
  return request.headers.get("x-p5-test-suppressed") === "1";
}

function response(request: NextRequest, decision: "denied" | "granted", hasStoredChoice: boolean) {
  return NextResponse.json(
    { decision: gpcActive(request) || testSuppressed(request) ? "denied" : decision,
      gpcActive: gpcActive(request), testSuppressed: testSuppressed(request), hasStoredChoice },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}

export async function GET(request: NextRequest) {
  const stored = request.cookies.get(AD_CONSENT_COOKIE)?.value;
  const hasStoredChoice = stored === "granted" || stored === "denied";
  return response(request, stored === "granted" ? "granted" : "denied", hasStoredChoice);
}

export async function POST(request: NextRequest) {
  let requested: unknown;
  try {
    requested = (await request.json())?.decision;
  } catch {
    return NextResponse.json(
      { message: "Invalid privacy choice." },
      { status: 400, headers: { "Cache-Control": "private, no-store, max-age=0" } },
    );
  }
  if (requested !== "granted" && requested !== "denied") {
    return NextResponse.json(
      { message: "Invalid privacy choice." },
      { status: 400, headers: { "Cache-Control": "private, no-store, max-age=0" } },
    );
  }

  const effective = requested === "granted" && !gpcActive(request) && !testSuppressed(request)
    ? "granted"
    : "denied";
  const result = response(request, effective, true);
  result.cookies.set({
    name: AD_CONSENT_COOKIE,
    value: effective,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  return result;
}
