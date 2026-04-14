import { NextResponse } from "next/server";
import { JdFetchRequest } from "@/lib/schemas";
import { fetchJobDescription } from "@/lib/jd";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = JdFetchRequest.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });

  const result = await fetchJobDescription(parsed.data.url);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 422 });
  return NextResponse.json({ text: result.text });
}
