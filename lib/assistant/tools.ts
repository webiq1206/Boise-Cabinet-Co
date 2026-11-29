import { z } from "zod";
import { NextRequest } from "next/server";
import {
  KNOWLEDGE_TOPIC_KEYS,
  getKnowledgeTopic,
} from "@/shared/assistantKnowledge";
import { preferToTextLine, SITE_CONFIG } from "@/shared/siteConfig";
import { CABINET_WORKMANSHIP_SCOPE, CABINET_WORKMANSHIP_WARRANTY, FINAL_COMPLETION_EXPLAINED, MANUFACTURER_WARRANTY_PASS_THROUGH, publicText, showLifetimeWarranty, SUBCONTRACTOR_HELP_LINE } from "@/shared/claims";

/**
 * Deterministic tool layer for the site assistant.
 *
 * The assistant states no dollar figure. The site's own planning engine was
 * retired (owner, 29 November 2026: nothing uses the old estimators), so
 * there is no pricing tool here: a visitor who wants a price is pointed to
 * the instant estimate at /instant-estimate. Every business fact originates
 * in get_business_info, which reads the controlled knowledge module.
 *
 * Executors are pure functions of (input, context) so they are unit-testable
 * without an LLM in the loop.
 */

export interface AssistantToolContext {
  /** Plain-text transcript of the conversation so far (built by the route). */
  transcript: string;
  /** Original client IP, forwarded to the consultation route for rate limiting. */
  clientIp: string;
  /** Set true once a lead is saved this turn, so the route can tell the client. */
  leadSaved: boolean;
  /** Set true when a human handoff was requested. */
  handoffRequested: boolean;
}

// ── Tool definitions (Anthropic Messages API shape) ─────────────────────────

export const ASSISTANT_TOOLS = [
  {
    name: "get_business_info",
    description:
      "Look up verified Boise Cabinet Co business information - the ONLY source of business facts (warranty, lead times, service areas, process, products, policies) you may state. If the answer isn't in the returned content, say you don't have that detail and offer the free consultation.",
    strict: true,
    input_schema: {
      type: "object" as const,
      additionalProperties: false,
      properties: {
        topic: {
          enum: KNOWLEDGE_TOPIC_KEYS,
          description: "The topic to retrieve.",
        },
      },
      required: ["topic"],
    },
  },
  {
    name: "save_lead",
    description:
      "Save the homeowner's consultation request - the same pipeline as the site's forms. Only call AFTER the homeowner has clearly agreed to be contacted and has given at least their name, phone, and email. Never invent or guess contact details.",
    strict: true,
    input_schema: {
      type: "object" as const,
      additionalProperties: false,
      properties: {
        name: { type: "string", description: "Homeowner's full name, as they gave it." },
        phone: { type: "string", description: "Phone number, as they gave it." },
        email: { type: "string", description: "Email address, as they gave it." },
        address: {
          type: ["string", "null"],
          description: "Property address if shared; null otherwise.",
        },
        message: {
          type: ["string", "null"],
          description:
            "Short summary of their goals/notes in their own words; null if none.",
        },
        budget: {
          type: ["string", "null"],
          description: 'Stated budget band if shared (e.g. "$30k - $50k"); null otherwise.',
        },
        timeline: {
          type: ["string", "null"],
          description: 'Stated start timeline if shared (e.g. "1 - 3 months"); null otherwise.',
        },
      },
      required: ["name", "phone", "email", "address", "message", "budget", "timeline"],
    },
  },
  {
    name: "request_human_handoff",
    description:
      "Hand the conversation to the Boise Cabinet Co team when the homeowner asks for a human, has a question you cannot answer from tools, or has a complaint/warranty/scheduling matter. If contact details are known, this saves a priority lead flagged for follow-up; otherwise it returns the direct phone number to share.",
    strict: true,
    input_schema: {
      type: "object" as const,
      additionalProperties: false,
      properties: {
        reason: {
          type: "string",
          description: "One sentence on why the handoff is needed.",
        },
        name: { type: ["string", "null"], description: "Homeowner's name if known." },
        phone: { type: ["string", "null"], description: "Phone if known." },
        email: { type: ["string", "null"], description: "Email if known." },
      },
      required: ["reason", "name", "phone", "email"],
    },
  },
];

// ── Executors ───────────────────────────────────────────────────────────────

const saveLeadInput = z.object({
  name: z.string().min(2),
  phone: z.string().min(7),
  email: z.string().email(),
  address: z.string().nullable(),
  message: z.string().nullable(),
  budget: z.string().nullable(),
  timeline: z.string().nullable(),
});

const handoffInput = z.object({
  reason: z.string().min(1),
  name: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
});

function executeGetBusinessInfo(input: unknown) {
  const parsed = z.object({ topic: z.string() }).safeParse(input);
  const topic = parsed.success ? getKnowledgeTopic(parsed.data.topic) : null;
  if (!topic) {
    return {
      error: "Unknown topic.",
      availableTopics: KNOWLEDGE_TOPIC_KEYS,
    };
  }
  const content = topic.key === "warranty" && !showLifetimeWarranty()
    ? `${MANUFACTURER_WARRANTY_PASS_THROUGH}. ${CABINET_WORKMANSHIP_WARRANTY}. ${FINAL_COMPLETION_EXPLAINED}. ${CABINET_WORKMANSHIP_SCOPE}. ${SUBCONTRACTOR_HELP_LINE}. Ask us which written terms apply to your project.`
    : publicText(topic.content);
  return { topic: topic.key, content };
}

/**
 * Build the request body the consultation form submits. No estimate is ever
 * attached: this site prices nothing. Exported for the tests.
 */
export function buildAssistantLeadBody(
  input: z.infer<typeof saveLeadInput>,
  ctx: Pick<AssistantToolContext, "transcript">,
  sourceDetail: "assistant_chat" | "assistant_handoff" = "assistant_chat",
) {
  return {
    name: input.name,
    phone: input.phone,
    email: input.email,
    address: input.address ?? "",
    zip: "",
    projectType: "other",
    message: input.message ?? "",
    budget: input.budget ?? "",
    timeline: input.timeline ?? "",
    companyWebsite: "",
    propertyProfile: null,
    estimate: null,
    estimateRecord: null,
    source: "assistant" as const,
    sourceDetail,
    conversationTranscript: ctx.transcript.slice(0, 60_000),
  };
}

async function submitLead(
  body: Record<string, unknown>,
  ctx: AssistantToolContext,
): Promise<{ ok: boolean; status: number; json: unknown }> {
  // One lead ingress: invoke the consultation route directly (no extra HTTP
  // hop) with the caller's IP forwarded so rate limiting stays per-visitor.
  const { POST: consultationPost } = await import("@/app/api/consultation/route");
  const request = new NextRequest("http://localhost/api/consultation", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ctx.clientIp,
    },
    body: JSON.stringify(body),
  });
  const response = await consultationPost(request);
  const json = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, json };
}

async function executeSaveLead(input: unknown, ctx: AssistantToolContext) {
  const parsed = saveLeadInput.safeParse(input);
  if (!parsed.success) {
    return {
      saved: false,
      error:
        "Contact details are incomplete or invalid. Ask the homeowner for the missing or corrected details.",
      details: parsed.error.flatten().fieldErrors,
    };
  }
  const body = buildAssistantLeadBody(parsed.data, ctx);
  const result = await submitLead(body, ctx);
  if (!result.ok) {
    console.error(`[assistant] save_lead failed (${result.status}):`, result.json);
    return {
      saved: false,
      error:
        result.status === 400
          ? "The submission was rejected - a contact field looks invalid. Ask the homeowner to confirm their phone and email."
          : `The lead could not be saved right now. Apologize and share the direct line instead: call or text ${SITE_CONFIG.phone}.`,
    };
  }
  ctx.leadSaved = true;
  return {
    saved: true,
    whatHappensNext:
      `The team will follow up to answer their questions and help them plan the free 60-90 minute in-home visit. No spam. ${preferToTextLine()}`,
  };
}

async function executeHandoff(input: unknown, ctx: AssistantToolContext) {
  const parsed = handoffInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid handoff request." };
  }
  ctx.handoffRequested = true;
  const { reason, name, phone, email } = parsed.data;
  if (name && phone && email) {
    const body = buildAssistantLeadBody(
      {
        name,
        phone,
        email,
        address: null,
        message: `HUMAN HANDOFF REQUESTED - ${reason}`,
        budget: null,
        timeline: null,
      },
      ctx,
      "assistant_handoff",
    );
    const result = await submitLead(body, ctx);
    if (result.ok) {
      ctx.leadSaved = true;
      return {
        ok: true,
        saved: true,
        tellTheHomeowner: `The request is saved and the team will follow up to answer their questions. For anything urgent they can call or text ${SITE_CONFIG.phone}. ${preferToTextLine()}`,
      };
    }
    console.error(`[assistant] handoff lead save failed (${result.status})`);
  }
  return {
    ok: true,
    saved: false,
    tellTheHomeowner: `The direct way to reach the team is to call or text ${SITE_CONFIG.phone}, or email ${SITE_CONFIG.email}. If they share their name, phone, and email here, the team will follow up to answer their questions. ${preferToTextLine()}`,
  };
}

export async function executeAssistantTool(
  name: string,
  input: unknown,
  ctx: AssistantToolContext,
): Promise<Record<string, unknown>> {
  switch (name) {
    case "get_business_info":
      return executeGetBusinessInfo(input);
    case "save_lead":
      return executeSaveLead(input, ctx);
    case "request_human_handoff":
      return executeHandoff(input, ctx);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}
