import { NextResponse } from "next/server";
import { FeedbackRequest, Feedback } from "@/lib/schemas";
import { buildSystemContext } from "@/lib/personalization";
import { systemPromptFeedback, userPromptFeedback } from "@/lib/prompts";
import { callClaudeJson } from "@/lib/llm";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = FeedbackRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.issues }, { status: 400 });
  }
  const { type, question, rubric, answer, choices, profileOverride } = parsed.data;

  try {
    const systemCtx = buildSystemContext(profileOverride);
    const data = await callClaudeJson({
      system: systemPromptFeedback(systemCtx),
      user: userPromptFeedback({ type, question, rubric, answer, choices }),
      schema: Feedback,
      maxTokens: 1500,
    });

    if (type !== "behavioral") delete (data as { starScores?: unknown }).starScores;

    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
