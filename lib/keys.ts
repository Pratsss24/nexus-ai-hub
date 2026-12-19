"use client";

import type { ProviderId } from "./providers";

const KEYS_STORAGE = "aihub.keys";
const OLLAMA_URL = "aihub.ollamaUrl";
const FREELLM_URL = "aihub.freellmUrl";

type KeyMap = Partial<Record<ProviderId, string>>;

export function getKeys(): KeyMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEYS_STORAGE) || "{}");
  } catch {
    return {};
  }
}

export function getKey(id: ProviderId): string {
  return getKeys()[id] || "";
}

export function setKey(id: ProviderId, value: string): void {
  const keys = getKeys();
  if (value) keys[id] = value;
  else delete keys[id];
  try {
    localStorage.setItem(KEYS_STORAGE, JSON.stringify(keys));
  } catch {}
}

export function getOllamaUrl(): string {
  if (typeof window === "undefined") return "http://localhost:11434";
  return localStorage.getItem(OLLAMA_URL) || "http://localhost:11434";
}

export function setOllamaUrl(url: string): void {
  try {
    localStorage.setItem(OLLAMA_URL, url || "http://localhost:11434");
  } catch {}
}

export const DEFAULT_FREELLM_URL = "http://127.0.0.1:31415"; // desktop app; Docker/self-hosted uses :3001

export function getFreellmUrl(): string {
  if (typeof window === "undefined") return DEFAULT_FREELLM_URL;
  return localStorage.getItem(FREELLM_URL) || DEFAULT_FREELLM_URL;
}

export function setFreellmUrl(url: string): void {
  try {
    localStorage.setItem(FREELLM_URL, url || DEFAULT_FREELLM_URL);
  } catch {}
}
