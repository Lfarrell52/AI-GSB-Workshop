import type { ZodTypeAny, z } from "zod";
import { getAnthropic, MODEL } from "./anthropic";

/** Extract the first balanced JSON object from a string. */
function extractJson(s: string): string | null {
  const start = s.indexOf("{");
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  return null;
}

export async function callClaudeJson<T extends ZodTypeAny>(args: {
  system: string;
  user: string;
  schema: T;
  maxTokens?: number;
}): Promise<z.infer<T>> {
  const client = getAnthropic();
  const { system, user, schema, maxTokens = 1500 } = args;

  const run = async (extraUserSuffix?: string) => {
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: maxTokens,
      system: [
        {
          type: "text",
          text: system,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        { role: "user", content: (extraUserSuffix ? user + "\n\n" + extraUserSuffix : user) },
      ],
    });
    const block = res.content.find((c) => c.type === "text");
    const text = block && block.type === "text" ? block.text : "";
    return text;
  };

  const attempt1 = await run();
  const json1 = extractJson(attempt1);
  if (json1) {
    try {
      const parsed = schema.safeParse(JSON.parse(json1));
      if (parsed.success) return parsed.data;
    } catch {
      /* fall through to retry */
    }
  }

  // One retry with explicit correction instruction.
  const attempt2 = await run(
    "Your previous response did not match the required JSON schema. Return ONLY valid JSON matching the schema described above. Begin with `{`."
  );
  const json2 = extractJson(attempt2);
  if (!json2) throw new Error("Model did not return JSON.");
  const parsed = schema.safeParse(JSON.parse(json2));
  if (!parsed.success) {
    throw new Error("Model response failed schema validation: " + JSON.stringify(parsed.error.issues).slice(0, 500));
  }
  return parsed.data;
}
