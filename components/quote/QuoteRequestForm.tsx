"use client";

/**
 * The family quote form, v2 (owner, 1 November: "the easiest user experience
 * possible", files "might be helpful", and "the more information we have, the
 * better"; 11 November, after a client found the form confusing because "it
 * just kept asking more questions", and then of the first fix: "it looks
 * cluttered. It cannot look cluttered. It needs to look very clean."). So the
 * form is fields, one button and one quiet line, and nothing else:
 *
 *   (the heading the page already has)
 *   What can we help with?
 *   Name, Phone                      (side by side from 640px)
 *   + Add address, email or contact preference (optional)   a quiet text toggle, no box
 *   Send my request
 *   Prefer to talk? Call (number) or have us call you.
 *   No obligation. Privacy Policy.
 *
 * No step indicator, no tabs, no footnote under the button, no trust row and
 * no bordered panel. The toggle is a native details that starts closed; opened,
 * Project address (owner, 11 November: most projects have one, never required),
 * Email and "How should we reach you?" sit in the normal field flow. The
 * address travels as `address` on the same /api/consultation request the
 * estimator's contact step uses, and the server derives the ZIP from it.
 *
 * After sending (components/quote/QuoteFollowUp.tsx): a tick and the thanks,
 * one sentence ending "Nothing else is needed.", and the same kind of quiet
 * toggle, "Add photos, plans or details (optional)", which adds project type,
 * address, timing and files to the SAME request. The lead never waits on it.
 *
 * "Have us call you" is the text link in the line under the button. It is
 * still the same native radio pair as before ("Send a request" | "Have us call
 * you"): only the option you are NOT in is shown, as an underlined link, and
 * the checked one stays in the page for assistive technology. Callback mode
 * reduces the form to name, phone and a best time, and posts through the same
 * /api/consultation pipeline with requestKind "callback"; the server marks the
 * notes "CALLBACK REQUEST" for the team
 * (server/services/consultationRequest.ts). "Best time to call" stays visible
 * in callback mode: the shared scripts/p5-launcher-forms.mjs check waits for it
 * to appear and disappear with the mode.
 *
 * Native inputs, radios, select and details only (no Radix inside the form),
 * so nothing sets state during hydration. Every field keeps its label visible,
 * is 48px tall, carries an autocomplete token and is masked for Clarity.
 *
 * Owner-approved checks this form has to keep passing, read before changing a
 * label, a test id or the dock (scripts/lib/shortBrandEntry.mjs, run by
 * e2e/calculator.spec.ts, and scripts/cabinet-current-entry-browser.mjs):
 * - the accessible labels match exactly "Name", "Phone", "Email" and
 *   "Project". The project field shows "What can we help with?" and is also
 *   labelled by a visually hidden "Project" (aria-labelledby), and the note
 *   beside the Email label is not inside it, so those exact names still
 *   resolve. The reply options stay "Call me", "Text me", "Email me" so no
 *   other control is named "Email";
 * - the send button sits in the docked WizardActionBar on /estimate and its
 *   test id is "button-estimate-quote-continue" until every required field is
 *   valid, then "button-estimate-quote-submit" (pressing it early checks the
 *   form and moves focus to the first field that needs attention);
 * - exactly one role="alert" message per check, inside the form;
 * - data-quote-step reads "project" once the form is complete;
 * - fields survive a reload on /estimate (sessionStorage, this tab only);
 * - "button-quote-callback" is the label of the "Have us call you" radio and
 *   "button-estimate-quote-back" the label of the "Send a request" radio: the
 *   second is the visible link while in callback mode, returns to the full
 *   request and keeps every value.
 * Stable test ids for the shared helpers: input-project, input-name,
 * input-phone, input-address, input-email, quote-options (the optional-fields toggle),
 * button-quote-callback, quote-form-success, quote-all-set,
 * quote-details-panel and quote-details-disclosure (the toggle on the success
 * screen), input-quote-files and quote-file-tile (inside it),
 * button-save-details, quote-details-saved.
 */
import type { QuoteFileProfile } from "@/shared/quoteFiles";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AttachmentTile, type PickedFile } from "@/components/quote/AttachmentTile";
import { QuoteFollowUp } from "@/components/quote/QuoteFollowUp";
import {
  ERROR_CLASS,
  FIELD_CLASS,
  LABEL_CLASS,
  MUTED_LINE_CLASS,
  MUTED_LINK_CLASS,
  PILL_CLASS,
  QUIET_PLUS_CLASS,
  QUIET_SUMMARY_CLASS,
  QUIET_TOGGLE_CLASS,
} from "@/components/quote/quoteStyles";
import { WizardActionBar } from "@/components/estimate/wizard/WizardActionBar";
import { useKeyboardInset } from "@/components/estimate/wizard/useKeyboardInset";
import { useEstimateKeyboardFlag } from "@/components/estimate/wizard/useEstimateKeyboardFlag";
import { ConsultationAttempt } from "@/lib/consultationAttempt";
import { requireConsultationReceipt } from "@/lib/consultationReceipt";
import { consultationReferenceId } from "@/lib/consultationReferenceId";
import { clearConsultationSessionKey, consultationSessionKey } from "@/lib/consultationRetrySession";
import type { DetailsKey } from "@/lib/quoteUploads";
import { cn } from "@/lib/utils";
import { PHONE_VALIDATION_MESSAGE, phoneHasEnoughDigits } from "@/shared/phoneValidation";
import { SITE_CONFIG } from "@/shared/siteConfig";

export type QuoteMode = "request" | "callback";
type Mode = QuoteMode;
type Reach = "call" | "text" | "email";
type FieldKey = "name" | "phone" | "project" | "email";

/** Files are added on Step 2, after the request is saved; Step 1 hands none over. */
const NO_FILES: never[] = [];
/** The first-screen tile's title where a page turns attachFiles on (/builders). */
const ATTACH_TITLE = "Attach plans or files (optional)";

const CALLBACK_PROJECT_TYPE = "Callback request";

const BEST_TIMES = ["Any time", "Morning", "Midday", "Afternoon"] as const;

const REACH_OPTIONS: ReadonlyArray<{ value: Reach; label: string }> = [
  { value: "call", label: "Call me" },
  { value: "text", label: "Text me" },
  { value: "email", label: "Email me" },
];

const FIELD_NAMES: Record<FieldKey, string> = {
  project: "what we can help with",
  name: "your name",
  phone: "your phone number",
  email: "a valid email",
};

/** Default reply channel: the site has a text line, so a text. */
const DEFAULT_REACH: Reach = "text";

function emailLooksValid(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function listJoin(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export interface QuoteAcceptedInfo {
  submissionId: string;
  replayed: boolean;
  projectType: string;
  requestKind: Mode;
}

export interface QuoteRequestFormProps {
  /** Prefix for stable field ids (useId can differ between server and client HTML). */
  idPrefix: string;
  /** "h2" shows the family heading ("Request a quote" / "Request a call"); null when the page H1 is the heading. */
  headingLevel?: "h2" | "h3" | null;
  /** Lead context prefix the old form sent in projectType ("built-ins: ..."). */
  context?: string;
  /** The quote surfaces sent the visitor's own words as the project type when no context applied. */
  freeTextProjectType?: boolean;
  /** Placeholder for "What can we help with?", e.g. "Which room, and what would you like to store?". */
  projectPlaceholder?: string;
  /** Project type to send when the visitor picks no room (an attached estimate, the style finder). */
  defaultProjectType?: string;
  /** The estimate already decided the project: Step 2 does not ask for a project type. */
  projectTypeLocked?: boolean;
  /** Prefill for the project field (the style finder). */
  defaultMessage?: string;
  /** A planning range is attached; say so plainly. */
  estimateAttached?: boolean;
  /** Extra payload built at send time (estimate, estimate record). */
  extraPayload?: (input: { notes: string; zip: string }) => Record<string, unknown>;
  /** sessionStorage key for this tab's draft; omit to keep nothing. */
  persistKey?: string;
  /** Dock the send button to the bottom of the screen (the /estimate page owns the screen). */
  dock?: boolean;
  /** Analytics hooks, so each surface keeps firing exactly what it fired before. */
  onFirstFocus?: () => void;
  onAccepted?: (info: QuoteAcceptedInfo) => void;
  onFailed?: () => void;
  /** Step 2 saved (counts only, for the lead_details_added event). */
  onDetailsSaved?: (counts: { fields: number; files: number }) => void;
  className?: string;
  /** Start in "Have us call you" (the contact page opens it from its own switch). */
  initialMode?: Mode;
  /** When set, choosing "Send a request" hands back to the page's own request form. */
  onRequestMode?: () => void;
  /** False where the page already shows the phone beside the form (/estimate): the line under the button does not repeat it. */
  showPhone?: boolean;
  /**
   * Show the attachment tile on the first screen, above the optional toggle
   * (owner, 19 November 2026: builders send plans). Off everywhere else, where
   * files are offered on the success screen. The files are only collected
   * here: they go up after the request is saved (QuoteFollowUp), so a failed
   * upload can never cost the lead.
   */
  attachFiles?: boolean;
  /** The tile's title when attachFiles is on. */
  attachTitle?: string;
  /** "builder" on the builders form: its attachments may be DWG or DXF drawings too. */
  fileProfile?: QuoteFileProfile;
}

interface Draft {
  mode?: Mode;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  project?: string;
  reach?: Reach;
  bestTime?: string;
  room?: string;
  zip?: string;
}

/** useLayoutEffect in the browser, useEffect on the server (no warning during SSR). */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Runs while the HTML is parsed, before hydration: if this tab holds a draft,
 * the fields stay hidden until React has put the saved values back, so nobody
 * sees (or types into) an empty form that is about to be refilled. Released
 * after 3 seconds whatever happens, so a failed script can never hide the form.
 */
function draftGateScript(key: string): string {
  return `try{var d=sessionStorage.getItem(${JSON.stringify(key)});if(d){var j=JSON.parse(d);if(j&&(j.name||j.phone||j.email||j.project)){var r=document.documentElement;r.setAttribute("data-quote-draft-pending","");setTimeout(function(){r.removeAttribute("data-quote-draft-pending")},3000)}}}catch(e){}`;
}

/**
 * The one quiet line under the send button, which is also the mode control:
 * "Prefer to talk? Call (number) or have us call you." and, in callback mode,
 * "Rather write it down? Send a request". The two options are the same native
 * radios as ever, with the same names and test ids on their labels; only the
 * label of the mode you are not in is visible, as an underlined text link, and
 * the checked one is visually hidden but still in the page.
 */
export function QuoteModeSwitch({
  name,
  mode,
  onChange,
  hintId,
  showPhone = true,
}: {
  name: string;
  mode: Mode;
  onChange: (mode: Mode) => void;
  hintId?: string;
  /** False where the page already shows the phone beside the form (/estimate). */
  showPhone?: boolean;
}) {
  const afterCall = mode === "request" && showPhone;
  const option = (value: Mode, label: string, testId: string) => (
    <label
      className={
        mode === value
          ? "sr-only"
          : cn(MUTED_LINK_CLASS, "inline-block cursor-pointer", value === "callback" && afterCall && "lowercase")
      }
      data-testid={testId}
    >
      <input
        type="radio"
        name={name}
        value={value}
        className="sr-only"
        checked={mode === value}
        onChange={() => onChange(value)}
        aria-describedby={value === "callback" ? hintId : undefined}
        data-clarity-mask="True"
      />
      {label}
    </label>
  );
  return (
    <div className={MUTED_LINE_CLASS} data-quote-talk="" data-quote-mode-switch="">
      {mode === "request" ? "Prefer to talk? " : "Rather write it down? "}
      {afterCall ? (
        <>
          <a href={SITE_CONFIG.phoneHref} className={MUTED_LINK_CLASS}>
            Call {SITE_CONFIG.phone}
          </a>
          {" or "}
        </>
      ) : null}
      {/* The last link and its full stop stay together, so the stop never wraps alone. */}
      <span className="whitespace-nowrap">
      <fieldset className="m-0 inline min-w-0 border-0 p-0 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background">
        <legend className="sr-only">How would you like to start?</legend>
        {/* Test id kept from the four-step form's Back button (see the header comment). */}
        {option("request", "Send a request", "button-estimate-quote-back")}
        {option("callback", "Have us call you", "button-quote-callback")}
      </fieldset>
      {mode === "request" ? "." : null}
      </span>
    </div>
  );
}

export function QuoteRequestForm({
  idPrefix,
  headingLevel = "h2",
  context,
  freeTextProjectType = false,
  projectPlaceholder,
  defaultProjectType = "",
  projectTypeLocked = false,
  defaultMessage = "",
  estimateAttached = false,
  extraPayload,
  persistKey,
  dock = false,
  onFirstFocus,
  onAccepted,
  onFailed,
  className,
  initialMode = "request",
  onRequestMode,
  onDetailsSaved,
  showPhone = true,
  attachFiles = false,
  attachTitle,
  fileProfile = "standard",
}: QuoteRequestFormProps) {
  const [mode, setMode] = useState<Mode>(initialMode);
  /** Files chosen on the first screen (attachFiles only); uploaded after the request is saved. */
  const [attached, setAttached] = useState<PickedFile[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [project, setProject] = useState("");
  const [reach, setReach] = useState<Reach>(DEFAULT_REACH);
  const [bestTime, setBestTime] = useState<string>(BEST_TIMES[0]);
  /** The quiet toggle of optional fields (email, how to reach you); closed until asked for. */
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [checked, setChecked] = useState(false);
  const [summary, setSummary] = useState("");
  /** "check": the list of missing fields (goes away once fixed); "send": a send or receipt problem (stays). */
  const [summaryKind, setSummaryKind] = useState<"check" | "send">("send");
  const [submitting, setSubmitting] = useState(false);
  const [locked, setLocked] = useState(false);
  const [done, setDone] = useState<{
    firstName: string;
    kind: Mode;
    phone: string;
    bestTime: string;
    hasEmail: boolean;
    hasAddress: boolean;
    reach: Reach;
    detailsKey: DetailsKey | null;
  } | null>(null);
  const [restored, setRestored] = useState(!persistKey);
  const attemptRef = useRef<ConsultationAttempt | null>(null);
  if (!attemptRef.current) {
    attemptRef.current = new ConsultationAttempt(
      () => consultationSessionKey(consultationReferenceId),
      clearConsultationSessionKey,
    );
  }
  const startedRef = useRef(false);
  const summaryRef = useRef<HTMLParagraphElement | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);
  const keyboardInset = useKeyboardInset();
  useEstimateKeyboardFlag(dock);
  /** A flow below the form (the /estimate planner) is open and on screen: it owns the bottom edge. */
  const [dockYielded, setDockYielded] = useState(false);

  // One docked bar at a time. The planner under the form on /estimate has its
  // own Continue and Back bar; while its disclosure is open and its wizard is
  // on screen, this form's send button stays in its place in the form. It docks
  // again when the planner is closed or scrolled away.
  useEffect(() => {
    if (!dock) return;
    const owner = document.querySelector<HTMLElement>("[data-quote-dock-yield]");
    if (!owner) return;
    const target = owner.querySelector<HTMLElement>("[data-estimate-wizard]") ?? owner;
    let onScreen = false;
    const isOpen = () => !(owner instanceof HTMLDetailsElement) || owner.open;
    const update = () => setDockYielded(isOpen() && onScreen);
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            update();
          });
    observer?.observe(target);
    owner.addEventListener("toggle", update);
    update();
    return () => {
      observer?.disconnect();
      owner.removeEventListener("toggle", update);
    };
  }, [dock]);

  const ids = useMemo(
    () => ({
      heading: `${idPrefix}-heading`,
      projectQuestion: `${idPrefix}-project-question`,
      projectName: `${idPrefix}-project-name`,
      emailNote: `${idPrefix}-email-note`,
      name: `${idPrefix}-name`,
      phone: `${idPrefix}-phone`,
      project: `${idPrefix}-project`,
      email: `${idPrefix}-email`,
      address: `${idPrefix}-address`,
      bestTime: `${idPrefix}-best-time`,
      company: `${idPrefix}-company`,
      summary: `${idPrefix}-summary`,
      modeHint: `${idPrefix}-mode-hint`,
    }),
    [idPrefix],
  );

  // Late defaults (the style finder, an attached estimate) never overwrite typing.
  useEffect(() => {
    if (defaultMessage) setProject((current) => current || defaultMessage);
  }, [defaultMessage]);

  // Right after hydration, before anything re-renders: keep what the visitor
  // typed while the page was still loading (the server HTML is a working form,
  // and React's first update would otherwise reset those fields to empty), then
  // fill the rest from this tab's draft and release the pre-hydration gate.
  useIsomorphicLayoutEffect(() => {
    const typed = (id: string) => {
      const el = document.getElementById(id);
      return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.value : "";
    };
    const early = {
      name: typed(ids.name),
      phone: typed(ids.phone),
      email: typed(ids.email),
      address: typed(ids.address),
      project: typed(ids.project),
    };
    let draft: Draft = {};
    if (persistKey) {
      try {
        const raw = sessionStorage.getItem(persistKey);
        if (raw) draft = JSON.parse(raw) as Draft;
      } catch {
        /* storage unavailable; the form simply starts empty */
      }
    }
    if (draft.mode === "callback" || draft.mode === "request") setMode(draft.mode);
    if (early.name || draft.name) setName(early.name || draft.name || "");
    if (early.phone || draft.phone) setPhone(early.phone || draft.phone || "");
    if (early.email || draft.email) setEmail(early.email || draft.email || "");
    if (early.address || draft.address) setAddress(early.address || draft.address || "");
    if (early.project || draft.project) setProject(early.project || draft.project || "");
    if (draft.reach === "call" || draft.reach === "text" || draft.reach === "email") setReach(draft.reach);
    if (draft.bestTime && (BEST_TIMES as readonly string[]).includes(draft.bestTime)) setBestTime(draft.bestTime);
    // Anything already entered behind the optional toggle is shown, never hidden.
    if (early.email || draft.email || early.address || draft.address || (draft.reach && draft.reach !== DEFAULT_REACH)) {
      setOptionsOpen(true);
    }
    setRestored(true);
    // Once, on mount: ids and persistKey are fixed for a mounted form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (restored) document.documentElement.removeAttribute("data-quote-draft-pending");
  }, [restored]);

  useEffect(() => {
    if (!persistKey || !restored || done) return;
    try {
      const draft: Draft = { mode, name, phone, email, address, project, reach, bestTime };
      sessionStorage.setItem(persistKey, JSON.stringify(draft));
    } catch {
      /* ignore */
    }
  }, [persistKey, restored, done, mode, name, phone, email, address, project, reach, bestTime]);

  // Keep the focused field above the docked send button while the phone keyboard is open.
  useEffect(() => {
    if (!dock || keyboardInset <= 0) return;
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !active.matches("input, textarea, select")) return;
    const header = document.querySelector("header, .site-header");
    const headerH = header ? header.getBoundingClientRect().height : 64;
    const usableBottom = window.innerHeight - keyboardInset - 96;
    const rect = active.getBoundingClientRect();
    if (rect.bottom > usableBottom || rect.top < headerH + 8) {
      window.scrollTo({ top: Math.max(0, rect.top + window.scrollY - headerH - 8), behavior: "instant" as ScrollBehavior });
    }
  }, [dock, keyboardInset]);

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (name.trim().length < 2) next.name = "Enter your name.";
    if (!phoneHasEnoughDigits(phone.trim())) next.phone = PHONE_VALIDATION_MESSAGE;
    if (mode === "request") {
      if (!project.trim()) next.project = "Tell us a little about the project.";
      const trimmedEmail = email.trim();
      if (trimmedEmail && !emailLooksValid(trimmedEmail)) next.email = "Enter a valid email, or leave it blank.";
      else if (!trimmedEmail && reach === "email") next.email = "Enter your email so we can reply by email.";
    }
    return next;
  }, [mode, name, phone, project, email, reach]);

  // Visual order, so the first field needing attention is the one focused.
  const order: FieldKey[] = mode === "request" ? ["project", "name", "phone", "email"] : ["name", "phone"];
  const invalid = order.filter((key) => errors[key]);
  const ready = invalid.length === 0;
  const showError = (key: FieldKey) => Boolean(errors[key] && (checked || touched[key]));

  // Once the visitor has fixed what the summary asked for, the summary goes away.
  useEffect(() => {
    if (summary && summaryKind === "check" && checked && ready && !submitting) setSummary("");
  }, [summary, summaryKind, checked, ready, submitting]);

  /**
   * Inline errors appear on blur, a moment later: leaving a field by pressing
   * the send button would otherwise grow the form under the pointer between
   * mousedown and click, and the click would land beside the button.
   */
  const markTouched = useCallback((key: FieldKey) => {
    window.setTimeout(() => setTouched((t) => (t[key] ? t : { ...t, [key]: true })), 200);
  }, []);

  const markStarted = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    onFirstFocus?.();
  }, [onFirstFocus]);

  function projectTypeFor(kind: Mode): string {
    // Step 1 asks no project type: an estimate or the style finder may supply
    // one, otherwise the context or the visitor's own words, and Step 2 refines it.
    const chosen = defaultProjectType;
    if (kind === "callback") {
      if (chosen) return chosen;
      return context ? `${context}: ${CALLBACK_PROJECT_TYPE}` : CALLBACK_PROJECT_TYPE;
    }
    if (chosen) return context ? `${context}: ${chosen}` : chosen;
    // The quote surfaces always sent "context: what you need"; the consultation
    // surfaces sent a room value, and "other" when the visitor had none.
    if (context) return `${context}: ${project.trim()}`;
    return freeTextProjectType ? project.trim() : "other";
  }

  async function send() {
    const attempt = attemptRef.current!;
    if (attempt.busy || locked) return;
    const kind = mode;
    const trimmed = {
      name: name.trim(),
      phone: phone.trim(),
      email: kind === "request" ? email.trim() : "",
      // Callback mode stays name and phone only.
      address: kind === "request" ? address.trim() : "",
      project: kind === "request" ? project.trim() : "",
      zip: "",
    };
    const projectType = projectTypeFor(kind);
    const notes = trimmed.project;
    let submission: { id: string; body: string };
    try {
      submission = attempt.begin(
        { kind, ...trimmed, projectType, reach, bestTime },
        (metaEventId) => ({
          name: trimmed.name,
          phone: trimmed.phone,
          email: trimmed.email,
          zip: trimmed.zip,
          // Optional; with no address the request is exactly what it was before
          // the field existed. The server derives the ZIP from the address.
          ...(trimmed.address ? { address: trimmed.address } : null),
          projectType,
          message: notes,
          companyWebsite,
          metaEventId,
          source: "consultation",
          requestKind: kind,
          preferredContact: kind === "callback" ? "call" : reach,
          bestTime: kind === "callback" ? bestTime : "",
          ...(kind === "request" ? extraPayload?.({ notes, zip: trimmed.zip }) : null),
        }),
      );
    } catch (error) {
      setSummary(error instanceof Error ? error.message : "Please call or text us.");
      return;
    }
    setSubmitting(true);
    setSummary("");
    try {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": submission.id },
        body: submission.body,
      });
      const body = (await res.json().catch(() => ({}))) as {
        message?: string;
        submissionId?: string;
        requestId?: string;
        detailsToken?: string;
      };
      if (!res.ok) {
        // Validation happens before anything is saved, so a 400 may be corrected and resent.
        if (res.status === 400) attempt.confirmed();
        if (res.status === 409) setLocked(true);
        setSummary(body.message || "Something went wrong. Please call or text us.");
        onFailed?.();
        return;
      }
      let receipt: ReturnType<typeof requireConsultationReceipt>;
      try {
        receipt = requireConsultationReceipt(body);
      } catch (error) {
        // Not locked: the attempt keeps its key and exact body, so sending again
        // is a safe replay the server recognises (lib/consultationAttempt.ts).
        setSummary(error instanceof Error ? error.message : "We could not confirm receipt. Please call or text us.");
        onFailed?.();
        return;
      }
      attempt.confirmed();
      if (persistKey) {
        try {
          sessionStorage.removeItem(persistKey);
        } catch {
          /* ignore */
        }
      }
      onAccepted?.({
        submissionId: receipt.submissionId || submission.id,
        replayed: Boolean(receipt.replayed),
        projectType,
        requestKind: kind,
      });
      setDone({
        firstName: trimmed.name.split(/\s+/)[0] ?? trimmed.name,
        kind,
        phone: trimmed.phone,
        bestTime,
        hasEmail: Boolean(trimmed.email),
        hasAddress: Boolean(trimmed.address),
        reach: kind === "callback" ? "call" : reach,
        detailsKey:
          typeof body.requestId === "string" && typeof body.detailsToken === "string"
            ? { requestId: body.requestId, token: body.detailsToken }
            : null,
      });
    } catch {
      setSummary(
        "We could not confirm receipt. Retry here with the same details, or call or text us. Keep this page open; after a refresh, contact us before sending again if receipt is still uncertain.",
      );
      onFailed?.();
    } finally {
      attempt.finish();
      setSubmitting(false);
    }
  }

  function onPrimary() {
    setChecked(true);
    setSummaryKind("send");
    if (!ready) {
      const names = invalid.map((key) => FIELD_NAMES[key]);
      setSummaryKind("check");
      setSummary(`Please add ${listJoin(names)}.`);
      const first = invalid[0];
      if (first === "email" && !optionsOpen) {
        // The email sits behind the optional toggle: open it, then focus the field.
        setOptionsOpen(true);
        window.requestAnimationFrame(() => document.getElementById(ids.email)?.focus());
      } else if (first) document.getElementById(ids[first])?.focus();
      return;
    }
    void send();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onPrimary();
  }

  useEffect(() => {
    const receipt = successRef.current;
    if (!done || !receipt) return;
    receipt.focus({ preventScroll: true });
    // A shorter confirmation can replace a long form above the current scroll position.
    // Keep a visible receipt still. Reposition only when it would be obscured.
    const frame = window.requestAnimationFrame(() => {
      const bounds = receipt.getBoundingClientRect();
      const headerBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
      if (bounds.top < Math.max(0, headerBottom) + 8 || bounds.bottom > window.innerHeight - 8) {
        receipt.scrollIntoView({ block: "center", behavior: "instant" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [done]);

  useEffect(() => {
    if (summary) summaryRef.current?.scrollIntoView({ block: "nearest" });
  }, [summary]);

  const Heading = headingLevel ?? null;
  const headingText = mode === "callback" ? "Request a call" : "Request a quote";

  if (done) {
    return (
      <QuoteFollowUp
        ref={successRef}
        idPrefix={idPrefix}
        firstName={done.firstName}
        kind={done.kind}
        phone={done.phone}
        bestTime={done.bestTime}
        detailsKey={done.detailsKey}
        initialFiles={attachFiles && done.kind === "request" && attached.length ? attached : NO_FILES}
        fileProfile={fileProfile}
        hasEmail={done.hasEmail}
        hasAddress={done.hasAddress}
        showPhone={showPhone}
        reach={done.reach}
        projectTypeLocked={projectTypeLocked}
        panelHeading={headingLevel === "h2" ? "h3" : headingLevel === "h3" ? "h4" : "h2"}
        onDetailsSaved={onDetailsSaved}
        className={className}
      />
    );
  }

  const describedBy = (key: FieldKey, hint?: string) =>
    [hint, showError(key) ? `${ids[key]}-error` : null].filter(Boolean).join(" ") || undefined;

  const fieldError = (key: FieldKey) => (
    <p id={`${ids[key]}-error`} aria-live="polite" className={cn(ERROR_CLASS, !showError(key) && "hidden")}>
      {showError(key) ? errors[key] : ""}
    </p>
  );

  const disabled = submitting || locked;
  const sendLabel = mode === "callback" ? "Request a call" : "Send my request";

  // The only two lines under the button: the talk line (which is also the
  // "Send a request" | "Have us call you" control) and the small legal line.
  const quietLines = (
    <>
      <QuoteModeSwitch
        name={`${idPrefix}-mode`}
        mode={mode}
        onChange={(next) => (next === "request" && onRequestMode ? onRequestMode() : setMode(next))}
        hintId={ids.modeHint}
        showPhone={showPhone}
      />
      <p id={ids.modeHint} className="sr-only">
        Leave your name and number and we will call you.
      </p>
      <p className={MUTED_LINE_CLASS}>
        No obligation.{" "}
        <span className="whitespace-nowrap">
          <Link href="/privacy-policy" prefetch={false} className="underline underline-offset-4 hover:text-foreground">
            Privacy Policy
          </Link>
          .
        </span>
      </p>
    </>
  );

  const nameField = (
    <div>
      <label htmlFor={ids.name} className={LABEL_CLASS}>
        Name
      </label>
      <input
        id={ids.name}
        name="name"
        autoComplete="name"
        className={FIELD_CLASS}
        value={name}
        onChange={(event) => setName(event.target.value)}
        onBlur={() => markTouched("name")}
        aria-invalid={showError("name") || undefined}
        aria-describedby={describedBy("name")}
        aria-required="true"
        disabled={disabled}
        data-testid="input-name"
        data-clarity-mask="True"
      />
      {fieldError("name")}
    </div>
  );

  const phoneField = (
    <div>
      <label htmlFor={ids.phone} className={LABEL_CLASS}>
        Phone
      </label>
      <input
        id={ids.phone}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        className={FIELD_CLASS}
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        onBlur={() => markTouched("phone")}
        aria-invalid={showError("phone") || undefined}
        aria-describedby={describedBy("phone")}
        aria-required="true"
        disabled={disabled}
        data-testid="input-phone"
        data-clarity-mask="True"
      />
      {fieldError("phone")}
    </div>
  );

  return (
    // data-family-bar-yield: the family mobile bar steps aside while this form is on screen
    // (components/family/MobileActionBar.tsx); QuoteFollowUp carries it after sending.
    <div className={cn("space-y-4", className)} data-quote-form="" data-quote-mode={mode} data-family-bar-yield="">
      {persistKey ? <script dangerouslySetInnerHTML={{ __html: draftGateScript(persistKey) }} /> : null}
      {Heading ? (
        <Heading
          id={ids.heading}
          tabIndex={-1}
          data-quote-form-heading=""
          className="text-2xl font-normal leading-tight text-foreground outline-none md:text-[1.75rem]"
        >
          {headingText}
        </Heading>
      ) : null}
      <form
        onSubmit={onSubmit}
        className="space-y-4 estimate-quote-form"
        data-clarity-mask="True"
        data-c10-estimate-quote=""
        data-quote-step={mode === "callback" ? "callback" : (invalid[0] ?? "project")}
        aria-labelledby={Heading ? ids.heading : undefined}
        aria-label={Heading ? undefined : headingText}
        aria-busy={submitting}
        noValidate
        onFocus={markStarted}
      >
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor={ids.company}>Company website</label>
          <input
            id={ids.company}
            name="companyWebsite"
            tabIndex={-1}
            autoComplete="off"
            value={companyWebsite}
            onChange={(event) => setCompanyWebsite(event.target.value)}
            data-clarity-mask="True"
          />
        </div>

        <div className="space-y-4" data-quote-fields="">
          {mode === "callback" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {nameField}
                {phoneField}
              </div>
              <div>
                <label htmlFor={ids.bestTime} className={LABEL_CLASS}>
                  Best time to call <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <select
                  id={ids.bestTime}
                  name="bestTime"
                  className={cn(FIELD_CLASS, "pr-8")}
                  value={bestTime}
                  onChange={(event) => setBestTime(event.target.value)}
                  disabled={disabled}
                  data-clarity-mask="True"
                >
                  {BEST_TIMES.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                {/* Shown as the question; the hidden "Project" keeps the field's
                    exact accessible name for the shared entry checks. */}
                <label id={ids.projectQuestion} htmlFor={ids.project} className={LABEL_CLASS}>
                  What can we help with?
                </label>
                <span id={ids.projectName} className="sr-only">
                  Project
                </span>
                <textarea
                  id={ids.project}
                  name="project"
                  rows={3}
                  autoComplete="off"
                  placeholder={projectPlaceholder ?? "For example: new kitchen cabinets with an island, a bathroom vanity, or a pantry wall"}
                  className={cn(FIELD_CLASS, "h-auto min-h-[6.5rem] resize-y py-3 leading-snug")}
                  value={project}
                  onChange={(event) => setProject(event.target.value)}
                  onBlur={() => markTouched("project")}
                  aria-labelledby={`${ids.projectQuestion} ${ids.projectName}`}
                  aria-invalid={showError("project") || undefined}
                  aria-describedby={describedBy("project", estimateAttached ? `${ids.project}-estimate` : undefined)}
                  aria-required="true"
                  disabled={disabled}
                  data-testid="input-project"
                  data-clarity-mask="True"
                />
                {estimateAttached ? (
                  <p id={`${ids.project}-estimate`} className="mt-1.5 text-sm text-muted-foreground">
                    Your planning range is attached to this request.
                  </p>
                ) : null}
                {fieldError("project")}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {nameField}
                {phoneField}
              </div>

              {attachFiles ? (
                <AttachmentTile
                  idPrefix={idPrefix}
                  files={attached}
                  onChange={setAttached}
                  disabled={disabled}
                  title={attachTitle ?? ATTACH_TITLE}
                  profile={fileProfile}
                />
              ) : null}

              {/* Everything optional sits behind this one quiet text toggle (no box, no panel). */}
              <details
                className={QUIET_TOGGLE_CLASS}
                open={optionsOpen}
                onToggle={(event) => setOptionsOpen(event.currentTarget.open)}
                data-testid="quote-options"
              >
                <summary className={QUIET_SUMMARY_CLASS}>
                  <Plus className={QUIET_PLUS_CLASS} aria-hidden="true" />
                  Add address, email or contact preference (optional)
                </summary>
                <div className="space-y-4 pt-2">
                  <div>
                    <label htmlFor={ids.address} className={LABEL_CLASS}>
                      Project address
                    </label>
                    <input
                      id={ids.address}
                      name="address"
                      autoComplete="street-address"
                      className={FIELD_CLASS}
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      maxLength={300}
                      disabled={disabled}
                      data-testid="input-address"
                      data-clarity-mask="True"
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-baseline gap-2">
                      <label htmlFor={ids.email} className="block text-sm font-medium text-foreground">
                        Email
                      </label>
                      <span id={ids.emailNote} className="text-sm text-muted-foreground">
                        {reach === "email" ? "Needed to reply by email" : ""}
                      </span>
                    </div>
                    <input
                      id={ids.email}
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      className={FIELD_CLASS}
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      onBlur={() => markTouched("email")}
                      aria-invalid={showError("email") || undefined}
                      aria-describedby={describedBy("email", reach === "email" ? ids.emailNote : undefined)}
                      aria-required={reach === "email" ? "true" : undefined}
                      disabled={disabled}
                      data-testid="input-email"
                      data-clarity-mask="True"
                    />
                    {fieldError("email")}
                  </div>

                  <fieldset>
                    <legend className={LABEL_CLASS}>How should we reach you?</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {REACH_OPTIONS.map((option) => (
                        <label key={option.value} className={PILL_CLASS}>
                          <input
                            type="radio"
                            name={`${idPrefix}-reach`}
                            value={option.value}
                            className="sr-only"
                            checked={reach === option.value}
                            onChange={() => setReach(option.value)}
                            disabled={disabled}
                            data-clarity-mask="True"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </details>
            </>
          )}
        </div>

        {summary ? (
          <p
            ref={summaryRef}
            id={ids.summary}
            role="alert"
            className="border-l-2 border-destructive pl-3 text-sm leading-snug text-destructive"
          >
            {summary}
          </p>
        ) : null}

        {/* Docked (/estimate): the button rides the bottom of the screen, so the two
            quiet lines sit with the fields instead of under the bar's reserved space. */}
        {dock ? quietLines : null}

        <WizardActionBar
          pinned={dock}
          dockWhenFormInView={dock}
          suspendDock={dockYielded}
          ownsBottomEdge={dock}
          onPrimary={onPrimary}
          primaryLabel={sendLabel}
          primaryDisabled={locked}
          busy={submitting}
          busyLabel="Sending…"
          primaryIcon="none"
          primaryTestId={ready ? "button-estimate-quote-submit" : "button-estimate-quote-continue"}
        />

        {dock ? null : quietLines}
      </form>
    </div>
  );
}
