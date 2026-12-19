// src/hooks/store/StoreProvider.tsx

import { useCallback } from "react";
import { Ctx, Store } from "./context";
import { useAuth } from "./useAuth";
import { useDraft } from "./useDraft";
import { usePresets } from "./usePresets";
import { useUI } from "./useUI";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const ui = useUI();
  const auth = useAuth();
  const draft = useDraft();
  const presets = usePresets(auth.token);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      draft.refreshDraft().catch(() => {}),
      presets.loadPresets().catch(() => {}),
    ]);
  }, [draft, presets]);

  const logout = useCallback(async () => {
    await auth.logout();
    draft.clearDraft();
    draft.clearLastOrder();
    ui.setActiveSection("dashboard");
  }, [auth, draft, ui]);

  const resetSession = useCallback(() => {
    auth.logout().catch(() => {});
    draft.clearDraft();
    draft.clearLastOrder();
    ui.setActiveSection("dashboard");
  }, [auth, draft, ui]);

  const value: Store = {
    /* auth */
    user: auth.user,
    setUser: auth.setUser,
    token: auth.token,
    role: auth.role,
    isAuthenticated: auth.isAuthenticated,
    setAuth: auth.setAuth,
    login: auth.login,
    logout,
    refreshTokens: auth.refreshTokens,

    /* draft */
    draftId: draft.draftId,
    draftToken: draft.draftToken,
    draft: draft.draft,
    pricing: draft.pricing,
    defaultSettings: draft.defaultSettings,
    items: draft.items,
    uploading: draft.uploading, // ← was draft.loading
    lastOrder: draft.lastOrder,

    /* draft actions */
    ensureDraft: draft.ensureDraft,
    refreshDraft: draft.refreshDraft,
    uploadFile: draft.uploadFile,
    removeItem: draft.removeItem,
    applySettingsToAll: draft.applySettingsToAll,
    submitDraft: draft.submitDraft, // ← fixed by matching types (see §3)
    clearLastOrder: draft.clearLastOrder,
    resetSession,

    /* presets */
    presets: presets.presets,
    loadPresets: presets.loadPresets,

    /* ui */
    activeSection: ui.activeSection,
    setActiveSection: ui.setActiveSection,
    theme: ui.theme,
    toggleTheme: ui.toggleTheme,

    /* legacy */
    refreshAll,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
