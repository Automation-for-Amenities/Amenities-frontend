// src/lib/api/client.ts
import { loadAuth, saveAuth, clearAuth } from "./storage";
import type { ApiOk, ApiErr } from "./types";

export const BASE = "/api/v1";

export class ApiError extends Error {
  code: string;
  status: number;
  details?: Record<string, unknown>;
  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type ReqOpts = {
  method?: string;
  body?: unknown;
  token?: string | null;
  draftToken?: string | null;
  idempotencyKey?: string;
  signal?: AbortSignal;
  raw?: boolean;
};

export function uuid(): string {
  return (
    crypto.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(16).slice(2)}`
  );
}

/* ---- low-level `call` ---- */
export async function call<T>(path: string, opts: ReqOpts = {}): Promise<T> {
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;

  if (opts.body instanceof FormData) body = opts.body;
  else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }
  if (opts.token) headers["Authorization"] = `Bearer ${opts.token}`;
  if (opts.draftToken) headers["X-Draft-Token"] = opts.draftToken;
  if (opts.idempotencyKey) headers["Idempotency-Key"] = opts.idempotencyKey;

  const res = await fetch(`${BASE}${path}`, {
    method: opts.method ?? "GET",
    headers,
    body,
    credentials: "include",
    signal: opts.signal,
  });

  if (opts.raw) {
    if (!res.ok) throw new ApiError(res.status, "HTTP_ERROR", res.statusText);
    return (await res.blob()) as unknown as T;
  }

  let json: ApiOk<T> | ApiErr;
  try {
    json = await res.json();
  } catch {
    throw new ApiError(
      res.status,
      "BAD_JSON",
      `Non-JSON response (${res.status})`,
    );
  }

  if (!json.success) {
    throw new ApiError(
      res.status,
      json.error.code,
      json.error.message,
      json.error.details,
    );
  }
  return json.data;
}

/* ---- access token cache + refresh ---- */
let _accessToken: string | null = null;
export const setAccessToken = (t: string | null) => {
  _accessToken = t;
};
export const getAccessToken = () => _accessToken;

let _refreshInFlight: Promise<string> | null = null;

export async function refreshAccessToken(): Promise<string> {
  if (_refreshInFlight) return _refreshInFlight;
  _refreshInFlight = (async () => {
    const stored = loadAuth();
    if (!stored?.refreshToken) {
      throw new ApiError(401, "UNAUTHENTICATED", "No refresh token");
    }
    const res = await call<{
      access_token: string;
      refresh_token: string;
      expires_in?: number;
    }>("/auth/refresh", {
      method: "POST",
      body: { refresh_token: stored.refreshToken },
    });
    const ttl = res.expires_in ? res.expires_in * 1000 : 14 * 60 * 1000;
    saveAuth({
      ...stored,
      accessToken: res.access_token,
      refreshToken: res.refresh_token,
      accessExpiresAt: Date.now() + ttl,
    });
    setAccessToken(res.access_token);
    return res.access_token;
  })().finally(() => {
    _refreshInFlight = null;
  });
  return _refreshInFlight;
}

/* ---- authed call with single retry ---- */
export async function authedCall<T>(
  path: string,
  opts: ReqOpts = {},
): Promise<T> {
  const token = _accessToken ?? loadAuth()?.accessToken ?? null;
  try {
    return await call<T>(path, { ...opts, token });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      try {
        const fresh = await refreshAccessToken();
        return await call<T>(path, { ...opts, token: fresh });
      } catch (refreshErr) {
        clearAuth();
        setAccessToken(null);
        throw refreshErr;
      }
    }
    throw err;
  }
}

/**
 * Calls an endpoint that accepts an optional Bearer token.
 * - If the user is signed in: sends Authorization: Bearer <token>.
 * - If not: sends the request anonymously.
 * - If a 401 comes back while we did attach a token, retries once via
 *   refreshAccessToken (same as authedCall).
 */
export async function callMaybeAuth<T>(
  path: string,
  opts: ReqOpts = {},
): Promise<T> {
  const token = opts.token ?? getAccessToken();

  if (!token) {
    // guest — no Bearer header at all
    return call<T>(path, opts);
  }

  try {
    return await call<T>(path, { ...opts, token });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      try {
        const fresh = await refreshAccessToken();
        return await call<T>(path, { ...opts, token: fresh });
      } catch (refreshErr) {
        // Refresh failed — the token is dead. Still try the call anonymously
        // only if the endpoint is public. For drafts, that's the correct
        // fallback: the user effectively becomes a guest.
        clearAuth();
        setAccessToken(null);
        return call<T>(path, opts);
      }
    }
    throw err;
  }
}