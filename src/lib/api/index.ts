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

export type {
  FeedbackCategory,
  FeedbackPayload,
  FeedbackResult,
} from "./endpoints/feedback";

import { publicApi } from "./endpoints/public";
import { authApi } from "./endpoints/auth";
import { presetsApi } from "./endpoints/presets";
import { feedbackApi } from "./endpoints/feedback";
import { ordersApi } from "./endpoints/orders";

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

  // inside `export const api = { ... }`:
  orders: ordersApi,
  // A-* (auth)
  auth: authApi,

  // H-* (presets) — keep both names for compatibility
  presets: presetsApi,
  applyPreset: presetsApi.applyPreset,

  feedback: feedbackApi,

  statusByToken: publicApi.statusByToken,
  recordPayment: publicApi.recordPayment,
};
