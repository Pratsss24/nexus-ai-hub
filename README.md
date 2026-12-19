# Nexus — one chat window for several LLMs

A small Next.js app that puts six model providers behind a single chat interface, so free
and local models can be used side by side with paid ones without switching tabs.

| Provider | How it is called | Cost |
|---|---|---|
| Gemini | Google Generative Language API | free tier |
| Groq | OpenAI-compatible endpoint | free tier |
| Ollama | Local server, `http://localhost:11434` | free, offline |
| FreeLLMAPI | Local router ([tashfeenahmed/freellmapi](https://github.com/tashfeenahmed/freellmapi)), one key, automatic failover | free |
| Claude | Anthropic Messages API | paid |
| OpenAI | Chat Completions API | paid |

## How it works

- `app/api/chat/route.ts` — one server route; picks the provider, translates the message
  history into that provider's format and returns the reply.
- `lib/providers.ts` — provider list, default models and where to get a key.
- `lib/keys.ts` — keys and local URLs are kept in the browser's `localStorage`, never in the
  repository. Server-side, `<PROVIDER>_API_KEY` and `FREELLMAPI_URL` environment variables
  are used as a fallback.
- `components/Settings.tsx` — enter keys and local endpoints.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
```

Open Settings, add a key for any provider (or start Ollama locally), pick a model and chat.

## What this does not do yet

- Replies are returned whole, not streamed.
- No conversation history is saved between sessions.
- Phase 1 only: side-by-side comparison of several models on the same prompt is planned, not built.

— Prathamesh Bedre
