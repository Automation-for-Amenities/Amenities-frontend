// src/hooks/store/useDraft.ts
import { useCallback, useEffect, useRef, useState } from "react";
import {
  api,
  ApiError,
  clearStoredDraft,
  loadStoredDraft,
  saveStoredDraft,
  clearLastOrder,
  loadLastOrder,
  saveLastOrder,
} from "@/lib/api";
import type {
  Draft,
  DraftItem,
  Pricing,
  PrintSettings,
  SubmitDraftPayload,
  SubmitDraftResult,
} from "@/lib/api";
import { toast } from "sonner";

/* ============================================================
   useDraft — draft lifecycle slice

   Endpoints covered:
     G-03  createDraft
     G-04  getDraft
     G-05  uploadDraftFile
     G-06  deleteDraftFile
     G-10  applySettings
     G-11  submitDraft
   Persistence:
     printshop.draft.v1      — draft id + token + expiry
     printshop.lastOrder.v1  — most recent submit result (QR pass)
   ============================================================ */

export function useDraft() {
  /* ---------------- draft state ---------------- */
  const [draftId, setDraftId] = useState<string | null>(null);
  const [draftToken, setDraftToken] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [defaultSettings, setDefaultSettings] = useState<PrintSettings | null>(
    null,
  );
  const [items, setItems] = useState<DraftItem[]>([]);

  /* ---------------- upload gate ---------------- */
  const [uploading, setUploading] = useState(false);

  /* ---------------- last submitted order (QR pass) ---------------- */
  const [lastOrder, setLastOrder] = useState<SubmitDraftResult | null>(() =>
    loadLastOrder(),
  );

  /* ---------------- guards ---------------- */
  const bootstrappedRef = useRef(false);

  /* ============================================================
     Bootstrap: restore draft from localStorage and validate (G-04)
     ============================================================ */
  useEffect(() => {
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;

    const stored = loadStoredDraft();
    if (!stored) return;

    console.info("[draft] restoring", stored.draftId);

    setDraftId(stored.draftId);
    setDraftToken(stored.draftToken);
    setDefaultSettings(stored.defaultSettings);

    api
      .getDraft(stored.draftId, stored.draftToken)
      .then((d) => {
        console.info("[draft] restored OK", d.draft_id);
        setDraft(d);
        setItems(d.items);
        setPricing(d.pricing ?? null);
        setDefaultSettings(d.default_settings ?? stored.defaultSettings);

        saveStoredDraft({
          draftId: d.draft_id,
          draftToken: stored.draftToken,
          expiresAt: d.expires_at ?? null,
          defaultSettings: d.default_settings ?? stored.defaultSettings,
          savedAt: Date.now(),
        });
      })
      .catch((err) => {
        const gone =
          err instanceof ApiError &&
          (err.status === 403 || err.status === 404 || err.status === 410);
        console.warn("[draft] restore failed", { gone, err });
        if (gone) {
          clearStoredDraft();
          setDraftId(null);
          setDraftToken(null);
          setDraft(null);
          setItems([]);
          setPricing(null);
          setDefaultSettings(null);
        }
        // Non-fatal (network) — keep identifiers, next action retries.
      });
  }, []);

  /* ============================================================
     Persist draft identifiers + expiry to localStorage
     whenever they change.
     ============================================================ */
  useEffect(() => {
    if (!draftId || !draftToken) return;
    saveStoredDraft({
      draftId,
      draftToken,
      expiresAt: draft?.expires_at ?? null,
      defaultSettings: defaultSettings ?? null,
      savedAt: Date.now(),
    });
  }, [draftId, draftToken, draft?.expires_at, defaultSettings]);

  /* ============================================================
     G-03 — create a fresh draft if none exists
     ============================================================ */
  const ensureDraft = useCallback(
    async (ds?: PrintSettings | null) => {
      if (draftId && draftToken) return;
      try {
        const d = await api.createDraft(ds ?? null);
        console.info("[draft] created", d.draft_id);

        setDraftId(d.draft_id);
        setDraftToken(d.draft_token ?? null);
        setDraft(d);
        setDefaultSettings(d.default_settings ?? null);
        setItems(d.items ?? []);
        setPricing(d.pricing ?? null);

        // Persist effect fires after state updates — no manual save needed.
      } catch (err) {
        toast.error(
          err instanceof ApiError ? err.message : "Could not start draft",
        );
        throw err;
      }
    },
    [draftId, draftToken],
  );

  /* ============================================================
     G-04 — refresh from server; auto-recover on 410
     ============================================================ */
  const refreshDraft = useCallback(async () => {
    if (!draftId || !draftToken) return;
    try {
      const d = await api.getDraft(draftId, draftToken);
      setDraft(d);
      setDefaultSettings(d.default_settings ?? null);
      setItems(d.items);
      setPricing(d.pricing ?? null);
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.code === "ORDER_EXPIRED" || err.status === 410)
      ) {
        clearStoredDraft();
        setDraftId(null);
        setDraftToken(null);
        setDraft(null);
        setItems([]);
        setPricing(null);
        toast.message("Draft expired — starting a new one");
        await ensureDraft();
        return;
      }
      toast.error(
        err instanceof ApiError ? err.message : "Failed to refresh draft",
      );
    }
  }, [draftId, draftToken, ensureDraft]);

  /* ============================================================
     G-05 — upload a file (simple loader, no fake progress)
     ============================================================ */
  const uploadFile = useCallback(
    async (file: File) => {
      await ensureDraft(defaultSettings);
      if (!draftId || !draftToken) throw new Error("No active draft");

      setUploading(true);
      try {
        const res = await api.uploadDraftFile(
          draftId,
          draftToken,
          file,
          defaultSettings ?? undefined,
        );
        await refreshDraft();
        toast.success(`${file.name} added`, {
          description: `Pages ${res.item.page_count} • line ${res.item.line_price} ${res.pricing.currency}`,
        });
        return res;
      } catch (err) {
        toast.error(
          err instanceof ApiError
            ? `${err.code}: ${err.message}`
            : "Upload failed",
        );
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [defaultSettings, draftId, draftToken, ensureDraft, refreshDraft],
  );

  /* ============================================================
     G-06 — delete a file
     ============================================================ */
  const removeItem = useCallback(
    async (itemId: string) => {
      if (!draftId || !draftToken) return;
      try {
        await api.deleteDraftFile(draftId, draftToken, itemId);
        await refreshDraft();
        toast.success("File removed");
      } catch (err) {
        toast.error(err instanceof ApiError ? err.message : "Delete failed");
      }
    },
    [draftId, draftToken, refreshDraft],
  );

  /* ============================================================
     G-10 — apply one item's settings to every item
     ============================================================ */
  const applySettingsToAll = useCallback(
    async (sourceItemId: string) => {
      if (!draftId || !draftToken) return;
      try {
        const res = await api.applySettings(
          draftId,
          draftToken,
          sourceItemId,
          "all",
        );
        await refreshDraft();
        toast.success("Applied to all files", {
          description: `Total ${res.pricing.total} ${res.pricing.currency}`,
        });
      } catch (err) {
        toast.error(err instanceof ApiError ? err.message : "Apply failed");
        throw err;
      }
    },
    [draftId, draftToken, refreshDraft],
  );

  /* ============================================================
     G-11 — submit draft → order. Persists the result so the QR
            pass section can render even after reload.
     ============================================================ */
  const submitDraft = useCallback(
    async (payload: SubmitDraftPayload): Promise<SubmitDraftResult> => {
      if (!draftId || !draftToken) throw new Error("No active draft");

      const res = await api.submitDraft(draftId, draftToken, payload);

      // Persist for QR pass + survives page reload
      saveLastOrder(res);
      setLastOrder(res);

      // Draft is consumed — wipe it
      clearStoredDraft();
      setDraftId(null);
      setDraftToken(null);
      setDraft(null);
      setItems([]);
      setPricing(null);
      setDefaultSettings(null);

      return res;
    },
    [draftId, draftToken],
  );

  /* ============================================================
     Clear draft (used by logout / reset session)
     ============================================================ */
  const clearDraft = useCallback(() => {
    clearStoredDraft();
    setDraftId(null);
    setDraftToken(null);
    setDraft(null);
    setItems([]);
    setPricing(null);
    setDefaultSettings(null);
  }, []);

  /* ============================================================
     Clear last order (used by logout / reset session / "new order")
     ============================================================ */
  const clearLastOrderState = useCallback(() => {
    clearLastOrder();
    setLastOrder(null);
  }, []);

  /* ============================================================
     Expose
     ============================================================ */
  return {
    /* state */
    draftId,
    draftToken,
    draft,
    pricing,
    defaultSettings,
    items,
    uploading,
    lastOrder,

    /* actions */
    ensureDraft,
    refreshDraft,
    uploadFile,
    removeItem,
    applySettingsToAll,
    submitDraft,
    clearDraft,
    clearLastOrder: clearLastOrderState,
  };
}
