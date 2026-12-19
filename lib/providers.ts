export type ProviderId = "freellmapi" | "gemini" | "groq" | "ollama" | "claude" | "openai";

export type Provider = {
  id: ProviderId;
  label: string;
  free: boolean;
  needsKey: boolean;
  models: string[];
  keyUrl?: string;
  note: string;
};

// Ordered free-first so the default is zero-cost.
export const PROVIDERS: Provider[] = [
  {
    id: "freellmapi",
    label: "FreeLLMAPI (router)",
    free: true,
    needsKey: true,
    // Router entries. When a key is set, Chat adds the live "ready" models from /v1/models.
    models: ["auto", "auto:smart", "auto:fast", "auto:reliable", "fusion"],
    keyUrl: "https://github.com/tashfeenahmed/freellmapi",
    note: "Your local FreeLLMAPI router (desktop app: http://127.0.0.1:31415, Docker: http://localhost:3001). One key, many free providers, automatic failover.",
  },
  {
    id: "gemini",
    label: "Google Gemini",
    free: true,
    needsKey: true,
    models: ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-pro"],
    keyUrl: "https://aistudio.google.com/apikey",
    note: "Free API key from Google AI Studio — generous free tier. Best free default.",
  },
  {
    id: "groq",
    label: "Groq",
    free: true,
    needsKey: true,
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
    keyUrl: "https://console.groq.com/keys",
    note: "Free API key — extremely fast open models (Llama).",
  },
  {
    id: "ollama",
    label: "Ollama (local)",
    free: true,
    needsKey: false,
    models: ["llama3.2", "llama3.1", "qwen2.5", "mistral"],
    keyUrl: "https://ollama.com/download",
    note: "Runs on your PC — no key, fully offline. Install Ollama + pull a model first.",
  },
  {
    id: "claude",
    label: "Anthropic Claude",
    free: false,
    needsKey: true,
    models: ["claude-opus-4-8", "claude-sonnet-4-6", "claude-haiku-4-5"],
    keyUrl: "https://console.anthropic.com/settings/keys",
    note: "Paid API (separate from Claude Pro). Highest quality.",
  },
  {
    id: "openai",
    label: "OpenAI",
    free: false,
    needsKey: true,
    models: ["gpt-4o-mini", "gpt-4o"],
    keyUrl: "https://platform.openai.com/api-keys",
    note: "Paid API. GPT-4o family.",
  },
];

export const PROVIDER_MAP: Record<ProviderId, Provider> = Object.fromEntries(
  PROVIDERS.map((p) => [p.id, p])
) as Record<ProviderId, Provider>;
