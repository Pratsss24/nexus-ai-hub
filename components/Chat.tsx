"use client";

import { useEffect, useRef, useState } from "react";
import { PROVIDERS, PROVIDER_MAP, type ProviderId } from "@/lib/providers";
import { getKey, getOllamaUrl, getFreellmUrl } from "@/lib/keys";
import styles from "./Chat.module.css";

type Msg = { role: "user" | "assistant"; content: string; via?: string };

export default function Chat({ onNeedKey }: { onNeedKey: () => void }) {
  const [provider, setProvider] = useState<ProviderId>("gemini");
  const [model, setModel] = useState(PROVIDER_MAP.gemini.models[0]);
  const [log, setLog] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [liveModels, setLiveModels] = useState<string[]>([]);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setModel(PROVIDER_MAP[provider].models[0]);
  }, [provider]);

  // For the FreeLLMAPI router, add the models that can answer right now to the dropdown.
  useEffect(() => {
    if (provider !== "freellmapi" || !getKey("freellmapi")) return;
    let cancelled = false;
    fetch("/api/freellm/models", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: getFreellmUrl(), apiKey: getKey("freellmapi") }),
    })
      .then((r) => (r.ok ? r.json() : { models: [] }))
      .then((j) => !cancelled && setLiveModels(j.models ?? []))
      .catch(() => !cancelled && setLiveModels([]));
    return () => {
      cancelled = true;
    };
  }, [provider]);

  const prov = PROVIDER_MAP[provider];
  const models =
    provider === "freellmapi" ? [...new Set([...prov.models, ...liveModels])] : prov.models;

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;

    if (prov.needsKey && !getKey(provider)) {
      onNeedKey();
      return;
    }

    const next: Msg[] = [...log, { role: "user", content: text }];
    setLog(next);
    setInput("");
    setBusy(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model,
          messages: next.map((m) => ({ role: m.role, content: m.content })),
          apiKey: getKey(provider),
          ollamaUrl: getOllamaUrl(),
          freellmUrl: getFreellmUrl(),
        }),
      });
      const j = await r.json();
      setLog((l) => [
        ...l,
        r.ok
          ? {
              role: "assistant",
              content: j.text,
              via: j.via ? `${prov.label} · ${model} → ${j.via}` : `${prov.label} · ${model}`,
            }
          : { role: "assistant", content: `⚠ ${j.error}`, via: prov.label },
      ]);
    } catch {
      setLog((l) => [...l, { role: "assistant", content: "⚠ Connection failed." }]);
    } finally {
      setBusy(false);
      requestAnimationFrame(() => scroller.current?.scrollTo({ top: 1e9, behavior: "smooth" }));
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.bar}>
        <div className={styles.selects}>
          <select
            className={styles.sel}
            value={provider}
            onChange={(e) => setProvider(e.target.value as ProviderId)}
          >
            {PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} {p.free ? "(free)" : "(paid)"}
              </option>
            ))}
          </select>
          <select className={styles.sel} value={model} onChange={(e) => setModel(e.target.value)}>
            {models.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <span className={prov.free ? "badge-free" : "badge-paid"}>{prov.free ? "FREE" : "PAID"}</span>
        </div>
        {log.length > 0 && (
          <button className={styles.clear} onClick={() => setLog([])}>Clear</button>
        )}
      </div>

      <div className={styles.log} ref={scroller}>
        {log.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>◇</div>
            <h3>Nexus</h3>
            <p>
              Chat with any model. You&apos;re on <strong>{prov.label}</strong> — {prov.note}
            </p>
          </div>
        )}
        {log.map((m, i) => (
          <div key={i} className={`${styles.msg} ${m.role === "user" ? styles.user : styles.bot}`}>
            {m.via && <div className={styles.via}>{m.via}</div>}
            <div className={styles.content}>{m.content}</div>
          </div>
        ))}
        {busy && <div className={`${styles.msg} ${styles.bot}`}><div className={styles.content}>…</div></div>}
      </div>

      <div className={styles.inputRow}>
        <textarea
          className={styles.input}
          value={input}
          placeholder={`Message ${prov.label}…`}
          rows={1}
          disabled={busy}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button className={styles.send} onClick={send} disabled={busy}>Send</button>
      </div>
    </div>
  );
}
