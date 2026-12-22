// src/hooks/store/useFeedback.ts
import { useCallback, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { FeedbackPayload, FeedbackResult } from "@/lib/api";
import { toast } from "sonner";

export function useFeedback() {
  const [busy, setBusy] = useState(false);

  const submitFeedback = useCallback(
    async (payload: FeedbackPayload): Promise<FeedbackResult> => {
      setBusy(true);
      try {
        const res = await api.feedback.submit(payload);
        toast.success("Thanks for the feedback");
        return res;
      } catch (err) {
        toast.error(
          err instanceof ApiError
            ? `${err.code}: ${err.message}`
            : "Could not send feedback",
        );
        throw err;
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  return { submitFeedback, busy };
}
