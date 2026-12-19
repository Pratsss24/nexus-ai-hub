import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Msg = { role: "system" | "user" | "assistant"; content: string };

async function callOpenAICompatible(base: string, model: string, messages: Msg[], apiKey: string) {
  const r = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `HTTP ${r.status}`);
  return j.choices?.[0]?.message?.content ?? "";
}

// FreeLLMAPI is OpenAI-compatible; it also says which provider/model actually served the
// request (x-routed-via header, falling back to the response's model field).
async function callFreellm(url: string, model: string, messages: Msg[], apiKey: string) {
  const base = `${url.replace(/\/$/, "")}/v1`;
  const r = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages }),
  }).catch(() => {
    throw new Error(`Cannot reach FreeLLMAPI at ${url}. Is the app running?`);
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j?.error?.message || `HTTP ${r.status}`);
  const via = r.headers.get("x-routed-via") || (typeof j.model === "string" ? j.model : "");
  return { text: j.choices?.[0]?.message?.content ?? "", via };
}

async function callGemini(model: string, messages: Msg[], apiKey: string) {
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  const body: Record<string, unknown> = { contents };
  if (system) body.systemInstruction = { parts: [{ text: system }] };

  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
  );
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `HTTP ${r.status}`);
  const cand = j.candidates?.[0];
  if (!cand) throw new Error("No response (possibly blocked by safety filters).");
  return (cand.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
}

async function callOllama(url: string, model: string, messages: Msg[]) {
  const r = await fetch(`${url.replace(/\/$/, "")}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, stream: false }),
  }).catch(() => {
    throw new Error("Cannot reach Ollama. Is it running on your PC? (ollama serve)");
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error || `HTTP ${r.status}`);
  return j.message?.content ?? "";
}

async function callClaude(model: string, messages: Msg[], apiKey: string) {
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const conv = messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role, content: m.content }));
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model, max_tokens: 2048, ...(system ? { system } : {}), messages: conv }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || `HTTP ${r.status}`);
  return (j.content ?? [])
    .filter((b: { type: string }) => b.type === "text")
    .map((b: { text: string }) => b.text)
    .join("");
}

export async function POST(req: Request) {
  let body: {
    provider?: string;
    model?: string;
    messages?: Msg[];
    apiKey?: string;
    ollamaUrl?: string;
    freellmUrl?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const {
    provider,
    model,
    messages = [],
    apiKey = "",
    ollamaUrl = "http://localhost:11434",
    freellmUrl = process.env.FREELLMAPI_URL || "http://127.0.0.1:31415",
  } = body;
  if (!provider || !model) return NextResponse.json({ error: "Missing provider or model." }, { status: 400 });
  if (messages.length === 0) return NextResponse.json({ error: "No messages." }, { status: 400 });

  const needsKey = provider !== "ollama";
  const key = apiKey || process.env[`${provider.toUpperCase()}_API_KEY`] || "";
  if (needsKey && !key) {
    return NextResponse.json(
      { error: `No API key for ${provider}. Add it in Settings.` },
      { status: 400 }
    );
  }

  try {
    let text = "";
    let via = "";
    switch (provider) {
      case "freellmapi": ({ text, via } = await callFreellm(freellmUrl, model, messages, key)); break;
      case "gemini": text = await callGemini(model, messages, key); break;
      case "groq": text = await callOpenAICompatible("https://api.groq.com/openai/v1", model, messages, key); break;
      case "openai": text = await callOpenAICompatible("https://api.openai.com/v1", model, messages, key); break;
      case "ollama": text = await callOllama(ollamaUrl, model, messages); break;
      case "claude": text = await callClaude(model, messages, key); break;
      default: return NextResponse.json({ error: `Unknown provider: ${provider}` }, { status: 400 });
    }
    return NextResponse.json({ text: text || "(empty response)", ...(via ? { via } : {}) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Request failed.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
