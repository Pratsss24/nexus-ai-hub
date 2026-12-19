import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lists the FreeLLMAPI models that can serve a request right now. Proxied through the
// server so the browser never has to make a cross-origin call to the router.
export async function POST(req: Request) {
  let body: { url?: string; apiKey?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const url = (body.url || process.env.FREELLMAPI_URL || "http://127.0.0.1:31415").replace(/\/$/, "");
  const key = body.apiKey || process.env.FREELLMAPI_API_KEY || "";
  if (!key) return NextResponse.json({ error: "No FreeLLMAPI key." }, { status: 400 });

  try {
    const r = await fetch(`${url}/v1/models?execution_status=ready`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(5000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      return NextResponse.json({ error: j?.error?.message || `HTTP ${r.status}` }, { status: 502 });
    }
    const models: string[] = Array.isArray(j.data)
      ? j.data.map((m: { id?: string }) => m.id).filter((id: unknown): id is string => typeof id === "string")
      : [];
    return NextResponse.json({ models });
  } catch {
    return NextResponse.json({ error: `Cannot reach FreeLLMAPI at ${url}.` }, { status: 502 });
  }
}
