// src/lib/api/endpoints/feedback.ts
import { call, uuid } from "../client";

export type FeedbackCategory =
  | "Printing Service"
  | "Temporary Vault"
  | "QR Collection Pass"
  | "Campus File Sharing"
  | "Other";

export type FeedbackPayload = {
  category: FeedbackCategory;
  rating: number; // 1..5
  message: string;
};

export type FeedbackResult = {
  feedback_id: string;
  created_at: string;
};

/* Anonymous — `call()` is used without `token` or `draftToken`, so no
   Authorization header is attached. Idempotency-Key collapses retries. */
export const feedbackApi = {
  submit: (payload: FeedbackPayload) =>
    call<FeedbackResult>("/feedback", {
      method: "POST",
      body: payload,
      idempotencyKey: uuid(),
    }),
};
