import { useCallback, useEffect, useRef, useState } from "react";
import {
  api,
  ApiError,
  clearAuth,
  loadAuth,
  refreshAccessToken,
  saveAuth,
  setAccessToken,
  StoredAuth,
} from "@/lib/api";
import { toast } from "sonner";
import type { User } from "./context";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bootstrappedRef = useRef(false);

  const syncToken = useCallback((t: string | null) => {
    setAccessToken(t);
    setToken(t);
  }, []);

  const scheduleProactiveRefresh = useCallback(
    (stored: StoredAuth | null) => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      if (!stored) return;
      const fireAt = Math.max(0, stored.accessExpiresAt - Date.now() - 60_000);
      refreshTimer.current = setTimeout(async () => {
        try {
          const t = await refreshAccessToken();
          syncToken(t);
          scheduleProactiveRefresh(loadAuth());
        } catch {
          clearAuth();
          syncToken(null);
          setUser(null);
          setRole(null);
          toast.error("Session expired — please sign in again");
        }
      }, fireAt);
    },
    [syncToken],
  );

  /* bootstrap */
  useEffect(() => {
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;
    const stored = loadAuth();
    if (!stored) return;
    syncToken(stored.accessToken);
    setRole(stored.role);
    setUser({ id: stored.userId, name: stored.name, role: stored.role });
    scheduleProactiveRefresh(stored);
    api.auth
      .me()
      .then((profile) => {
        setUser({
          id: profile.user_id,
          name: profile.full_name,
          email: profile.email,
          phone: profile.phone,
          role: profile.role,
        });
        setRole(profile.role);
      })
      .catch(() => {
        clearAuth();
        syncToken(null);
        setUser(null);
        setRole(null);
      });
  }, [syncToken, scheduleProactiveRefresh]);

  useEffect(
    () => () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    },
    [],
  );

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await api.auth.login(identifier, password);
      const { role: userRole, full_name, user_id } = res.user;
      const ttl = res.expires_in ? res.expires_in * 1000 : 14 * 60 * 1000;
      const stored: StoredAuth = {
        accessToken: res.access_token,
        refreshToken: res.refresh_token,
        accessExpiresAt: Date.now() + ttl,
        refreshExpiresAt: Date.now() + 7 * 24 * 3600 * 1000,
        role: userRole,
        name: full_name,
        userId: user_id,
      };
      saveAuth(stored);
      syncToken(res.access_token);
      setRole(userRole);
      setUser({ id: user_id, name: full_name, role: userRole });
      scheduleProactiveRefresh(stored);
    },
    [syncToken, scheduleProactiveRefresh],
  );

  const logout = useCallback(async () => {
    const stored = loadAuth();
    if (refreshTimer.current) clearTimeout(refreshTimer.current);
    if (stored?.refreshToken) {
      try {
        await api.auth.logout(stored.refreshToken);
      } catch {}
    }
    clearAuth();
    syncToken(null);
    setUser(null);
    setRole(null);
  }, [syncToken]);

  const refreshTokens = useCallback(async () => {
    const t = await refreshAccessToken();
    syncToken(t);
    scheduleProactiveRefresh(loadAuth());
  }, [syncToken, scheduleProactiveRefresh]);

  const setAuth = useCallback(
    (accessToken: string | null, name: string | null) => {
      if (!accessToken) {
        syncToken(null);
        setUser(null);
        setRole(null);
        clearAuth();
        return;
      }
      syncToken(accessToken);
      if (name) setUser((prev) => ({ ...(prev ?? { name }), name }));
    },
    [syncToken],
  );

  const isAuthenticated = !!token && !!user && role !== null;
  return {
    user,
    setUser,
    token,
    role,
    isAuthenticated,
    setAuth,
    login,
    logout,
    refreshTokens,
  };
}
