// src/lib/api/index.ts
export * from "./types";
export {
  ApiError,
  setAccessToken,
  getAccessToken,
  refreshAccessToken,
} from "./client";
export {
  loadAuth,
  saveAuth,
  clearAuth,
  loadStoredDraft,
  saveStoredDraft,
  clearStoredDraft,
  loadLastOrder,
  saveLastOrder,
  clearLastOrder,
} from "./storage";

import { publicApi } from "./endpoints/public";
import { authApi } from "./endpoints/auth";
import { presetsApi } from "./endpoints/presets";

/* Flat namespace kept backwards-compatible with all existing call sites. */
export const api = {
  // G-* (public)
  health: publicApi.health,
  publicConfig: publicApi.publicConfig,
  createDraft: publicApi.createDraft,
  getDraft: publicApi.getDraft,
  uploadDraftFile: publicApi.uploadDraftFile,
  deleteDraftFile: publicApi.deleteDraftFile,
  reorderDraft: publicApi.reorderDraft,
  setDefaultSettings: publicApi.setDefaultSettings,
  setItemSettings: publicApi.setItemSettings,
  applySettings: publicApi.applySettings,
  submitDraft: publicApi.submitDraft,
  draftFile: publicApi.draftFile,

  // A-* (auth)
  auth: authApi,

  // H-* (presets) — keep both names for compatibility
  presets: presetsApi,
  applyPreset: presetsApi.applyPreset,

  statusByToken: publicApi.statusByToken,
  recordPayment: publicApi.recordPayment,
};
