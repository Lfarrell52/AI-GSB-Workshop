import { NextResponse } from "next/server";
import { GenerateRequest, GeneratedQuestion } from "@/lib/schemas";
import { buildSystemContext } from "@/lib/personalization";
import { systemPromptGenerate, userPromptGenerate } from "@/lib/prompts";
import { callClaudeJson } from "@/lib/llm";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = GenerateRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.issues }, { status: 400 });
  }
  const { type, difficulty, answerMode, jobDescription, profileOverride } = parsed.data;

  try {
    const systemCtx = buildSystemContext(profileOverride);
    const data = await callClaudeJson({
      system: systemPromptGenerate(systemCtx),
      user: userPromptGenerate({ type, difficulty, answerMode, jobDescription }),
      schema: GeneratedQuestion,
      maxTokens: 1200,
    });

    // Strip choices if caller asked for freeform (model may include them).
    if (answerMode === "freeform") delete (data as { choices?: unknown }).choices;

    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
