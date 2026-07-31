const KEY = "flora-kz-api-base";
const TOKEN_KEY = "flora-kz-reviewer-token";

/** Адрес Python API. Меняется на странице настроек, по умолчанию — тот же хост. */
export function getApiBase(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(KEY) || import.meta.env.VITE_API_URL || "http://localhost:8000";
}

export function setApiBase(url: string) {
  window.localStorage.setItem(KEY, url.replace(/\/$/, ""));
}

/** Токен биолога — выдаётся администратором, хранится только на его устройстве. */
export function getReviewerToken(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(TOKEN_KEY) || "";
}

export function setReviewerToken(token: string) {
  if (token) window.localStorage.setItem(TOKEN_KEY, token.trim());
  else window.localStorage.removeItem(TOKEN_KEY);
}

export function authHeaders(): Record<string, string> {
  const token = getReviewerToken();
  return token ? { "X-Reviewer-Token": token } : {};
}

export async function apiFetch(path: string, init?: RequestInit) {
  const res = await fetch(`${getApiBase()}${path}`, init);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export type Prediction = { species: string; confidence: number };
export type Reviewer = { name: string; role: "biologist" | "admin"; token: string };
