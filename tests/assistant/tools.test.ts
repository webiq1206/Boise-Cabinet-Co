/**
 * Deterministic tests for the assistant's tool layer - no LLM in the loop.
 *
 * Run with: npm run test:assistant   (npx tsx tests/assistant/tools.test.ts)
 *
 * Covers: the retirement of the local pricing tools (owner, 29 November
 * 2026: nothing uses the old estimators), knowledge grounding (every topic
 * resolves; no dollar figures can leak in via knowledge), and the save_lead
 * body, which never carries an estimate.
 */

import {
  ASSISTANT_TOOLS,
  buildAssistantLeadBody,
  executeAssistantTool,
  type AssistantToolContext,
} from "../../lib/assistant/tools";
import {
  KNOWLEDGE_TOPICS,
  KNOWLEDGE_TOPIC_KEYS,
} from "../../shared/assistantKnowledge";
let passed = 0;
let failed = 0;

function check(condition: boolean, message: string) {
  if (condition) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL: ${message}`);
  }
}

function ctx(): AssistantToolContext {
  return {
    transcript: "Homeowner: hi\nAssistant: hello",
    clientIp: "test",
    leadSaved: false,
    handoffRequested: false,
  };
}

async function main() {
  // ── Tool definitions are well-formed ──────────────────────────────────────
  check(ASSISTANT_TOOLS.length === 3, "three tools defined");
  check(
    !ASSISTANT_TOOLS.some((tool) => tool.name === "calculate_estimate" || tool.name === "update_project"),
    "the assistant has no pricing tool",
  );
  for (const tool of ASSISTANT_TOOLS) {
    check(
      tool.input_schema.additionalProperties === false &&
        Array.isArray(tool.input_schema.required),
      `${tool.name}: strict schema shape`,
    );
  }

  // ── the retired pricing tools answer as unknown tools ─────────────────────
  for (const retired of ["calculate_estimate", "update_project"]) {
    const result = (await executeAssistantTool(retired, { rooms: [] }, ctx())) as Record<string, unknown>;
    check(Boolean(result.error), `${retired} is no longer a tool`);
    check(!("priceLow" in result) && !("priceHigh" in result), `${retired} returns no price`);
  }

  // ── get_business_info ─────────────────────────────────────────────────────
  {
    for (const key of KNOWLEDGE_TOPIC_KEYS) {
      const result = (await executeAssistantTool("get_business_info", { topic: key }, ctx())) as {
        content?: string;
      };
      check(Boolean(result.content && result.content.length > 40), `topic "${key}" resolves`);
    }
    const unknown = (await executeAssistantTool(
      "get_business_info",
      { topic: "secret-discounts" },
      ctx(),
    )) as { error?: string; availableTopics?: string[] };
    check(
      Boolean(unknown.error) && Array.isArray(unknown.availableTopics),
      "unknown topic returns the topic index, not fabricated content",
    );

    // Spot-check grounding against the published sources.
    const warranty = KNOWLEDGE_TOPICS.find((t) => t.key === "warranty")!;
    check(
      warranty.content.toLowerCase().includes("passes the manufacturer's warranty through"),
      "warranty topic states the published warranty",
    );
    const leadTime = KNOWLEDGE_TOPICS.find((t) => t.key === "lead-time")!;
    check(leadTime.content.includes("4-8 weeks"), "lead-time topic states the published figure");
    const areas = KNOWLEDGE_TOPICS.find((t) => t.key === "service-areas")!;
    // Owner decisions, 20 November 2026: the official list is nine cities.
    for (const place of ["Boise", "Meridian", "Nampa", "Eagle", "Kuna", "Caldwell", "Star", "Middleton", "Garden City", "Ada County", "Canyon County"]) {
      check(areas.content.includes(place), `service areas include ${place}`);
    }

    // No dollar figures may ever enter through knowledge - prices come only
    // from the instant estimate.
    for (const topic of KNOWLEDGE_TOPICS) {
      check(
        !/\$\s?\d/.test(topic.content),
        `topic "${topic.key}" contains no dollar figures`,
      );
    }
  }

  // ── save_lead body: the request, never an estimate ───────────────────────
  {
    const input = {
      name: "Test Homeowner",
      phone: "(208) 555-0100",
      email: "test@example.com",
      address: "123 Main St, Boise, ID 83702",
      message: "Kitchen and bath refresh",
      budget: "$30k - $50k",
      timeline: "1 - 3 months",
    };
    const body = buildAssistantLeadBody(input, { transcript: "Homeowner: hi" });
    check(body.estimate === null && body.estimateRecord === null, "a lead from chat attaches no estimate");
    check(body.projectType === "other", "the team sorts the project from the conversation");
    check(body.source === "assistant" && body.sourceDetail === "assistant_chat", "source fields set");
    check(typeof body.conversationTranscript === "string", "transcript attached");
    check(body.companyWebsite === "", "honeypot left empty");

    // Invalid contact details are rejected before any submission.
    const invalid = (await executeAssistantTool(
      "save_lead",
      { ...input, email: "not-an-email" },
      ctx(),
    )) as { saved: boolean; error?: string };
    check(invalid.saved === false && Boolean(invalid.error), "invalid email rejected pre-submit");
  }

  // ── unknown tool ──────────────────────────────────────────────────────────
  {
    const result = (await executeAssistantTool("rm_rf", {}, ctx())) as { error?: string };
    check(Boolean(result.error), "unknown tool name returns an error");
  }

  console.log(`\n${passed} checks passed, ${failed} failed.`);
  if (failed > 0) {
    console.error("Assistant tool suite FAILED.");
    process.exit(1);
  }
  console.log("Assistant tool suite passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
