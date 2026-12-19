import { authedCall } from "../client";
import type { DraftItem, Preset, Pricing, PrintSettings } from "../types";

export const presetsApi = {
  list: () => authedCall<Preset[]>("/me/presets"),

  create: (name: string, settings: PrintSettings) =>
    authedCall<Preset>("/me/presets", {
      method: "POST",
      body: { name, settings },
    }),

  update: (presetId: string, p: { name?: string; settings?: PrintSettings }) =>
    authedCall<Preset>(`/me/presets/${presetId}`, { method: "PUT", body: p }),

  remove: (presetId: string) =>
    authedCall<null>(`/me/presets/${presetId}`, { method: "DELETE" }),

  applyPreset: (
    draftId: string,
    presetId: string,
    target:  string[],
  ) =>
    authedCall<{ items: DraftItem[]; pricing: Pricing }>(
      `/me/drafts/${draftId}/apply-preset`,
      {
        method: "POST",
        body: {
          preset_id: presetId,
          target_item_ids: target,
          confirm_overwrite: true,
        },
      },
    ),
};
