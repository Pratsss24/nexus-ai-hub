"use client";

import { useEffect, useState } from "react";
import { PROVIDERS } from "@/lib/providers";
import {
  getKeys,
  setKey,
  getOllamaUrl,
  setOllamaUrl,
  getFreellmUrl,
  setFreellmUrl,
  DEFAULT_FREELLM_URL,
} from "@/lib/keys";
import styles from "./Settings.module.css";

export default function Settings({ onClose }: { onClose: () => void }) {
  const [vals, setVals] = useState<Record<string, string>>({});
  const [ollama, setOllama] = useState("http://localhost:11434");
  const [freellm, setFreellm] = useState(DEFAULT_FREELLM_URL);

  useEffect(() => {
    setVals(getKeys() as Record<string, string>);
    setOllama(getOllamaUrl());
    setFreellm(getFreellmUrl());
  }, []);

  const save = () => {
    for (const p of PROVIDERS) {
      if (p.needsKey) setKey(p.id, (vals[p.id] || "").trim());
    }
    setOllamaUrl(ollama.trim());
    setFreellmUrl(freellm.trim());
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.head}>
          <h2>Providers & Keys</h2>
          <button className={styles.x} onClick={onClose}>✕</button>
        </div>
        <p className={styles.intro}>
          Keys are stored only in this browser. Start with the free ones — Gemini and Groq
          give free API keys; Ollama runs locally with no key at all.
        </p>

        <div className={styles.list}>
          {PROVIDERS.map((p) => (
            <div key={p.id} className={styles.row}>
              <div className={styles.rowHead}>
                <span className={styles.name}>{p.label}</span>
                <span className={p.free ? "badge-free" : "badge-paid"}>{p.free ? "FREE" : "PAID"}</span>
                {p.keyUrl && (
                  <a className={styles.get} href={p.keyUrl} target="_blank" rel="noopener noreferrer">
                    {p.needsKey ? "get key ↗" : "install ↗"}
                  </a>
                )}
              </div>
              <div className={styles.note}>{p.note}</div>
              {p.id === "freellmapi" && (
                <input
                  className={styles.input}
                  type="text"
                  placeholder={DEFAULT_FREELLM_URL}
                  value={freellm}
                  onChange={(e) => setFreellm(e.target.value)}
                />
              )}
              {p.needsKey ? (
                <input
                  className={styles.input}
                  type="password"
                  placeholder={p.id === "freellmapi" ? "Unified key (FreeLLMAPI → Keys page)" : `${p.label} API key`}
                  value={vals[p.id] || ""}
                  onChange={(e) => setVals({ ...vals, [p.id]: e.target.value })}
                />
              ) : (
                <input
                  className={styles.input}
                  type="text"
                  placeholder="http://localhost:11434"
                  value={ollama}
                  onChange={(e) => setOllama(e.target.value)}
                />
              )}
            </div>
          ))}
        </div>

        <div className={styles.actions}>
          <button className={styles.cancel} onClick={onClose}>Cancel</button>
          <button className={styles.save} onClick={save}>Save</button>
        </div>
      </div>
    </div>
  );
}
