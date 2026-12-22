import { call, uuid, ReqOpts, callMaybeAuth } from "../client";
import type {
  Draft,
  DraftItem,
  OrderStatus,
  PaymentRecordPayload,
  PaymentRecordResult,
  PaymentStatus,
  Pricing,
  PrintSettings,
  StatusResponse,
  SubmitDraftPayload,
  SubmitDraftResult,
} from "../types";

type RawSubmitResponse = {
  order: {
    order_id: string;
    status: OrderStatus;
    payment_status: PaymentStatus;
    created_at: string;
    retention_expires_at: string;
    pricing: Pricing;
    items: Array<{
      item_id: string;
      original_filename: string;
      page_count: number;
      line_price: string;
      settings: {
        copies: number;
        colour_mode: string;
        paper_size: string;
        [k: string]: unknown;
      };
      [k: string]: unknown;
    }>;
  };
  pickup_code: string;
  status_token: string;
  status_url: string;
};

function toSubmitResult(raw: RawSubmitResponse): SubmitDraftResult {
  return {
    order: {
      order_id: raw.order.order_id,
      status: raw.order.status,
      payment_status: raw.order.payment_status,
      created_at: raw.order.created_at,
      retention_expires_at: raw.order.retention_expires_at,
      pricing: raw.order.pricing,
      items: raw.order.items.map((it) => ({
        item_id: it.item_id,
        original_filename: it.original_filename,
        page_count: it.page_count,
        line_price: it.line_price,
        copies: it.settings.copies,
        colour_mode: it.settings.colour_mode,
        paper_size: it.settings.paper_size,
      })),
    },
    pickup_code: raw.pickup_code,
    status_token: raw.status_token,
    status_url: raw.status_url,
  };
}

export const publicApi = {
  health: () => call<{ status: string; time: string }>("/health"),

  publicConfig: () =>
    call<{
      upload_limits: {
        allowed_file_types: string[];
        max_file_size_mb: number;
        max_files_per_order: number;
      };
      print_options: Record<string, unknown>;
      defaults: PrintSettings;
      currency: string;
      retention_hours: number;
    }>("/public/config"),

  /* G-03 — binds the draft to the signed-in user if a token is present;
     otherwise creates an anonymous guest draft. */
  createDraft: (defaultSettings?: PrintSettings | null) =>
    callMaybeAuth<Draft>("/public/drafts", {
      method: "POST",
      body: { default_settings: defaultSettings ?? null },
      idempotencyKey: uuid(),
    }),

  getDraft: (draftId: string, draftToken: string) =>
    callMaybeAuth<Draft>(`/public/drafts/${draftId}`, { draftToken }),

  uploadDraftFile: (
    draftId: string,
    draftToken: string,
    file: File,
    settings?: Partial<PrintSettings>,
  ) => {
    const fd = new FormData();
    fd.append("file", file);
    if (settings) fd.append("settings", JSON.stringify(settings));
    return callMaybeAuth<{ item: DraftItem; pricing: Pricing }>(
      `/public/drafts/${draftId}/files`,
      { method: "POST", draftToken, body: fd, idempotencyKey: uuid() },
    );
  },

  deleteDraftFile: (draftId: string, draftToken: string, itemId: string) =>
    callMaybeAuth<{ deleted_item_id: string; pricing: Pricing }>(
      `/public/drafts/${draftId}/files/${itemId}`,
      { method: "DELETE", draftToken },
    ),

  reorderDraft: (draftId: string, draftToken: string, itemIds: string[]) =>
    callMaybeAuth<{ item_id: string; position: number }[]>(
      `/public/drafts/${draftId}/reorder`,
      { method: "PUT", draftToken, body: { item_ids: itemIds } },
    ),

  setDefaultSettings: (
    draftId: string,
    draftToken: string,
    settings: PrintSettings,
  ) =>
    callMaybeAuth<{ draft_id: string }>(
      `/public/drafts/${draftId}/default-settings`,
      {
        method: "PUT",
        draftToken,
        body: { settings },
      },
    ),

  setItemSettings: (
    draftId: string,
    draftToken: string,
    itemId: string,
    settings: PrintSettings,
  ) =>
    callMaybeAuth<{ item: DraftItem; pricing: Pricing }>(
      `/public/drafts/${draftId}/files/${itemId}/settings`,
      { method: "PUT", draftToken, body: { settings } },
    ),

  applySettings: (
    draftId: string,
    draftToken: string,
    sourceItemId: string,
    target: "all" | { item_ids: string[] },
  ) =>
    callMaybeAuth<{ items: DraftItem[]; pricing: Pricing }>(
      `/public/drafts/${draftId}/apply-settings`,
      {
        method: "POST",
        draftToken,
        body: {
          source_item_id: sourceItemId,
          target_item_ids: target,
          confirm_overwrite: true,
        },
      },
    ),

  /* G-11 — auth-aware. For a logged-in user the body is {} (contact comes
   from the Bearer profile). For a guest the body carries contact +
   payment_method + recovery_pin. */
  submitDraft: (
    draftId: string,
    draftToken: string,
    payload: SubmitDraftPayload,
  ) =>
    callMaybeAuth<SubmitDraftResult>(`/public/drafts/${draftId}/submit`, {
      method: "POST",
      draftToken,
      body: payload,
      idempotencyKey: uuid(),
    }),

  /* binary stream for preview — add G-16 backend endpoint */
  draftFile: async (
    draftId: string,
    draftToken: string,
    itemId: string,
  ): Promise<Blob> => {
    return call<Blob>(`/public/drafts/${draftId}/files/${itemId}/file`, {
      draftToken,
      raw: true,
    } as ReqOpts);
  },

  /* G-13 */
  statusByToken: (statusToken: string) =>
    call<StatusResponse>(`/public/status/${encodeURIComponent(statusToken)}`),

  /* G-14 */
  recordPayment: (statusToken: string, payload: PaymentRecordPayload) =>
    call<PaymentRecordResult>(
      `/public/status/${encodeURIComponent(statusToken)}/payment`,
      { method: "POST", body: payload, idempotencyKey: uuid() },
    ),
};
