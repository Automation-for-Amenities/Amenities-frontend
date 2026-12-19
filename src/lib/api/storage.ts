// src/lib/api/storage.ts
import type { StoredAuth, StoredDraft, PrintSettings, SubmitDraftResult } from "./types";

const AUTH_KEY = "printshop.auth.v1";
const DRAFT_KEY = "printshop.draft.v1";

/* ---------- auth ---------- */
export function loadAuth(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const a = JSON.parse(raw) as StoredAuth;
    if (!a?.accessToken || !a?.refreshToken) return null;
    if (a.refreshExpiresAt && a.refreshExpiresAt <= Date.now()) {
      clearAuth();
      return null;
    }
    return a;
  } catch {
    return null;
  }
}
export function saveAuth(a: StoredAuth): void {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(a));
  } catch {}
}
export function clearAuth(): void {
  try {
    localStorage.removeItem(AUTH_KEY);
  } catch {}
}

/* ---------- draft ---------- */
export function loadStoredDraft(): StoredDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as StoredDraft;
    if (!p?.draftId || !p?.draftToken) return null;
    if (p.expiresAt) {
      const exp = Date.parse(p.expiresAt);
      if (Number.isFinite(exp) && exp <= Date.now()) {
        clearStoredDraft();
        return null;
      }
    }
    return p;
  } catch {
    return null;
  }
}
export function saveStoredDraft(d: StoredDraft): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
  } catch {}
}
export function clearStoredDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {}
}

const LAST_ORDER_KEY = "printshop.lastOrder.v1";

export function loadLastOrder(): SubmitDraftResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SubmitDraftResult;
  } catch {
    return null;
  }
}

export function saveLastOrder(o: SubmitDraftResult): void {
  try {
    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(o));
  } catch {}
}

export function clearLastOrder(): void {
  try { 
    localStorage.removeItem(LAST_ORDER_KEY);
  } catch {}
}