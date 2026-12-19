import { useCallback, useEffect, useState } from "react";
import { api, ApiError, Preset } from "@/lib/api";
import { toast } from "sonner";

export function usePresets(token: string | null) {
  const [presets, setPresets] = useState<Preset[]>([]);

  const loadPresets = useCallback(async () => {
    if (!token) {
      setPresets([]);
      return;
    }
    try {
      setPresets(await api.presets.list());
    } catch (err) {
      if (err instanceof ApiError && err.status !== 401) {
        toast.error("Could not load presets");
      }
    }
  }, [token]);

  useEffect(() => {
    if (token) loadPresets().catch(() => {});
    else setPresets([]);
  }, [token, loadPresets]);

  return { presets, loadPresets, setPresets };
}
