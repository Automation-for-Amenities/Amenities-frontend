import type { PrintSettings } from "@/lib/api";

const KEY = "printshop.draft.v1";

export type StoredDraft = {
  draftId: string;
  draftToken: string;
  expiresAt: string | null;
  defaultSettings: PrintSettings | null;
  savedAt: number;
};

export function loadStoredDraft(): StoredDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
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
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* quota */
  }
}

export function clearStoredDraft(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
