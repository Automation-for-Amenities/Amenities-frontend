const KEY = "printshop.auth.v1";

export type StoredAuth = {
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: number;
  refreshExpiresAt: number;
  role: string;
  name: string;
  userId: string;
};

export function loadAuth(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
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
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* quota */
  }
}

export function clearAuth(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
