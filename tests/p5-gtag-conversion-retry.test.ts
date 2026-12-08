import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test, { mock } from "node:test";
import { trackGoogleAdsLeadOnce } from "../lib/analytics/track";
import {
  GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL,
  GOOGLE_ADS_LEAD_LABEL,
  GTAG_RETRY_LIMIT,
  GTAG_RETRY_MS,
  trackGoogleAdsLeadConversion,
} from "../lib/googleAdsConversion";

type Store = Map<string, string>;
type Call = unknown[];

function installWindow(store: Store) {
  const win = {
    p5Consent: { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' },
    sessionStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    },
    setTimeout: (fn: TimerHandler, ms?: number) => setTimeout(fn, ms),
    location: { pathname: "/" },
    gtag: undefined as ((...args: unknown[]) => void) | undefined,
  };
  (globalThis as { window?: typeof win }).window = win;
  return win;
}

function sendTo(call: Call): string {
  return (call[2] as { send_to: string }).send_to;
}

function transactionId(call: Call): string {
  return (call[2] as { transaction_id: string }).transaction_id;
}

test("an estimator key fires both labels once and a repeat fires nothing", () => {
  const store: Store = new Map();
  const win = installWindow(store);
  const calls: Call[] = [];
  win.gtag = (...args: unknown[]) => {
    if (args[1] === "conversion") calls.push(args);
  };
  const key = "estimator:draft-1";

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, key), true);
  assert.deepEqual(calls.map(sendTo).sort(), [GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL, GOOGLE_ADS_LEAD_LABEL].sort());
  const estimatorCall = calls.find((call) => sendTo(call) === GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL)!;
  const leadCall = calls.find((call) => sendTo(call) === GOOGLE_ADS_LEAD_LABEL)!;
  assert.equal(estimatorCall[0], "event");
  assert.equal(estimatorCall[1], "conversion");
  assert.equal(transactionId(estimatorCall), key);
  assert.equal(transactionId(leadCall), key);
  assert.equal(store.get(`google_ads_lead:${key}`), "sent");

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, key), false);
  assert.equal(calls.length, 2);

  delete (globalThis as { window?: unknown }).window;
});

test("an intake key fires both labels once and a repeat fires nothing", () => {
  const store: Store = new Map();
  const win = installWindow(store);
  const calls: Call[] = [];
  win.gtag = (...args: unknown[]) => {
    if (args[1] === "conversion") calls.push(args);
  };
  const key = "intake:project-9";

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, key), true);
  assert.deepEqual(calls.map(sendTo).sort(), [GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL, GOOGLE_ADS_LEAD_LABEL].sort());
  const estimatorCall = calls.find((call) => sendTo(call) === GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL)!;
  const leadCall = calls.find((call) => sendTo(call) === GOOGLE_ADS_LEAD_LABEL)!;
  assert.equal(transactionId(estimatorCall), key);
  assert.equal(transactionId(leadCall), key);
  assert.equal(store.get(`google_ads_lead:${key}`), "sent");
  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, key), false);
  assert.equal(calls.length, 2);

  delete (globalThis as { window?: unknown }).window;
});

test("a form key fires the form label only", () => {
  const store: Store = new Map();
  const win = installWindow(store);
  const calls: Call[] = [];
  win.gtag = (...args: unknown[]) => {
    if (args[1] === "conversion") calls.push(args);
  };
  const id = "form-submission-1";

  assert.equal(trackGoogleAdsLeadOnce(id, { projectType: "kitchen" }), true);
  assert.equal(calls.length, 1);
  assert.equal(sendTo(calls[0]), GOOGLE_ADS_LEAD_LABEL);
  assert.equal(transactionId(calls[0]), id);
  assert.equal(
    calls.some((call) => sendTo(call) === GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL),
    false,
  );
  assert.equal(trackGoogleAdsLeadOnce(id, { projectType: "kitchen" }), false);
  assert.equal(calls.length, 1);

  delete (globalThis as { window?: unknown }).window;
});

test("an estimator key waits for gtag and does not mark sent early", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const store: Store = new Map();
  const win = installWindow(store);
  const calls: Call[] = [];
  const key = "estimator:draft-late";

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, key), false);
  assert.equal(store.get(`google_ads_estimator:${key}`), undefined);
  assert.equal(store.get(`google_ads_lead:${key}`), undefined);
  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, key), false);

  mock.timers.tick(GTAG_RETRY_MS * 3);
  assert.equal(calls.length, 0);

  win.gtag = (...args: unknown[]) => {
    if (args[1] === "conversion") calls.push(args);
  };
  mock.timers.tick(GTAG_RETRY_MS);
  assert.deepEqual(calls.map(sendTo).sort(), [GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL, GOOGLE_ADS_LEAD_LABEL].sort());
  assert.equal(store.get(`google_ads_estimator:${key}`), "sent");
  assert.equal(store.get(`google_ads_lead:${key}`), "sent");
  assert.equal(transactionId(calls.find((call) => sendTo(call) === GOOGLE_ADS_LEAD_LABEL)!), key);

  trackGoogleAdsLeadConversion({ service: "kitchen" }, key);
  mock.timers.tick(GTAG_RETRY_MS * 4);
  assert.equal(calls.length, 2);

  mock.timers.reset();
  delete (globalThis as { window?: unknown }).window;
});

test("a conversion is dropped after about ten seconds without gtag", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const store: Store = new Map();
  installWindow(store);
  const key = "intake:gone";

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, key), false);
  mock.timers.tick(GTAG_RETRY_MS * (GTAG_RETRY_LIMIT + 2));
  assert.equal(store.get(`google_ads_estimator:${key}`), undefined);
  assert.equal(store.get(`google_ads_lead:${key}`), undefined);

  mock.timers.reset();
  delete (globalThis as { window?: unknown }).window;
});

test("a throwing gtag does not escape the conversion helper", () => {
  const store: Store = new Map();
  const win = installWindow(store);
  win.gtag = () => {
    throw new Error("gtag failed");
  };
  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, "estimator:throws"), false);
  assert.equal(store.get("google_ads_estimator:estimator:throws"), undefined);
  assert.equal(store.get("google_ads_lead:estimator:throws"), undefined);
  delete (globalThis as { window?: unknown }).window;
});

test("each accepted finish key fires the form label once for that key", () => {
  const store: Store = new Map();
  const win = installWindow(store);
  const calls: Call[] = [];
  win.gtag = (...args: unknown[]) => {
    if (args[1] === "conversion") calls.push(args);
  };
  const id = "11111111-2222-4333-8444-555555555555";
  const intakeKey = `intake:cabinet:${id}`;
  const estimatorKey = `estimator:${id}`;

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen", acceptedLead: true }, intakeKey), true);
  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen", acceptedLead: true }, estimatorKey), true);

  const formCalls = calls.filter((call) => sendTo(call) === GOOGLE_ADS_LEAD_LABEL);
  const completionCalls = calls.filter((call) => sendTo(call) === GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL);
  assert.deepEqual(formCalls.map(transactionId), [intakeKey, estimatorKey]);
  assert.deepEqual(completionCalls.map(transactionId), [intakeKey, estimatorKey]);
  assert.equal(store.get(`google_ads_lead:${intakeKey}`), "sent");
  assert.equal(store.get(`google_ads_lead:${estimatorKey}`), "sent");

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen", acceptedLead: true }, intakeKey), false);
  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen", acceptedLead: true }, estimatorKey), false);
  assert.equal(calls.length, 4);

  delete (globalThis as { window?: unknown }).window;
});

test("a submit replay fires only the estimator label", () => {
  const store: Store = new Map();
  const win = installWindow(store);
  const calls: Call[] = [];
  win.gtag = (...args: unknown[]) => {
    if (args[1] === "conversion") calls.push(args);
  };
  const key = "estimator:draft-replay";

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen", acceptedLead: false }, key), true);
  assert.equal(calls.length, 1);
  assert.equal(sendTo(calls[0]), GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL);
  assert.equal(transactionId(calls[0]), key);
  assert.equal(store.get(`google_ads_estimator:${key}`), "sent");
  assert.equal(store.get(`google_ads_lead:${key}`), undefined);

  assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen", acceptedLead: false }, key), false);
  assert.equal(calls.length, 1);

  delete (globalThis as { window?: unknown }).window;
});

test("the engine passes the accepted flag, and an estimator finish is a lead only when accepted", () => {
  const source = readFileSync(new URL("../components/P5Estimator.tsx", import.meta.url), "utf8");
  const intakeCall =
    "trackGoogleAdsLeadConversion({service:latest.answers.service},`intake:${receipt.projectId}`,{accepted:receipt.accepted===true})";
  const submitCall =
    "trackGoogleAdsLeadConversion({service:d.answers.service},`estimator:${d.id}`,{accepted:data.accepted===true})";
  const intakeAt = source.indexOf(intakeCall);
  const submitAt = source.indexOf(submitCall);
  assert.ok(intakeAt !== -1);
  // A refused intake answer throws before the helper is reached.
  const rejectedAt = source.lastIndexOf("if(!response.ok)throw", intakeAt);
  assert.ok(rejectedAt !== -1 && rejectedAt < intakeAt);
  // The flag travels as the third argument, never inside the context.
  assert.equal(source.includes("acceptedLead"), false);
  assert.equal(source.includes("receipt.accepted===true"), true);
  assert.equal(source.includes("data.accepted===true"), true);
  assert.ok(submitAt > intakeAt);

  // The helper's side of that call: accepted true is a lead, anything else is a finish only.
  const store: Store = new Map();
  const win = installWindow(store);
  const calls: Call[] = [];
  win.gtag = (...args: unknown[]) => {
    if (args[1] === "conversion") calls.push(args);
  };
  for (const prefix of ["intake", "estimator"]) {
    calls.length = 0;
    const acceptedKey = `${prefix}:engine-accepted`;
    assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, acceptedKey, { accepted: true }), true);
    assert.deepEqual(calls.map(sendTo), [GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL, GOOGLE_ADS_LEAD_LABEL]);
    assert.deepEqual(calls.map(transactionId), [acceptedKey, acceptedKey]);
    assert.equal(store.get(`google_ads_lead:${acceptedKey}`), "sent");
    assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, acceptedKey, { accepted: true }), false);
    assert.equal(calls.length, 2);

    for (const [name, acceptance] of [["refused", { accepted: false }], ["unstated", {}]] as const) {
      calls.length = 0;
      const key = `${prefix}:engine-${name}`;
      assert.equal(trackGoogleAdsLeadConversion({ service: "kitchen" }, key, acceptance), true);
      assert.deepEqual(calls.map(sendTo), [GOOGLE_ADS_ESTIMATOR_COMPLETED_LABEL], `${prefix} ${name}`);
      assert.equal(transactionId(calls[0]), key);
      assert.equal(store.get(`google_ads_estimator:${key}`), "sent");
      assert.equal(store.get(`google_ads_lead:${key}`), undefined, `${prefix} ${name}: not a lead`);
    }
  }
  delete (globalThis as { window?: unknown }).window;
});

test("the shared estimator engine matches its manifest and calls the helper with the accepted flag", () => {
  const source = readFileSync(new URL("../components/P5Estimator.tsx", import.meta.url), "utf8");
  assert.match(source, /import \{trackGoogleAdsLeadConversion\} from '@\/lib\/googleAdsConversion'/);
  assert.match(
    source,
    /trackGoogleAdsLeadConversion\(\{service:latest\.answers\.service\},`intake:\$\{receipt\.projectId\}`,\{accepted:receipt\.accepted===true\}\)/,
  );
  assert.match(
    source,
    /trackGoogleAdsLeadConversion\(\{service:d\.answers\.service\},`estimator:\$\{d\.id\}`,\{accepted:data\.accepted===true\}\)/,
  );
  // Every call from the engine carries the flag: the import plus exactly these two calls.
  assert.equal(source.split("trackGoogleAdsLeadConversion").length - 1, 3);
  assert.equal(source.includes("trackEstimatorCompletion"), false);
  const manifest = JSON.parse(
    readFileSync(new URL("../lib/p5/shared-manifest.json", import.meta.url), "utf8"),
  ) as { files: Record<string, string> };
  const hash = createHash("sha256").update(source.replace(/\r\n/g, "\n")).digest("hex");
  assert.equal(hash, manifest.files["components/P5Estimator.tsx"]);
});
