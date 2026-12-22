import { createContext, useContext } from "react";
import type {
  Draft,
  DraftItem,
  FeedbackPayload,
  FeedbackResult,
  OrderSummary,
  Preset,
  Pricing,
  PrintSettings,
  SubmitDraftPayload,
  SubmitDraftResult,
} from "@/lib/api";

export type User = {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  roll?: string;
  dept?: string;
  role?: string;
  isGuest?: boolean;
};

export type Theme = "dark" | "light";

// src/hooks/store/context.ts
export type OrdersError = {
  code: string;        // e.g. "NETWORK_ERROR" | "UNAUTHENTICATED" | "HTTP_500"
  message: string;
  status?: number;     // optional HTTP status
};


export type Store = {
  /* auth */
  user: User | null;
  setUser: (u: User | null) => void;
  token: string | null;
  role: string | null;
  isAuthenticated: boolean;
  setAuth: (t: string | null, n: string | null) => void;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<void>;

  /* draft */
  draftId: string | null;
  draftToken: string | null;
  draft: Draft | null;
  pricing: Pricing | null;
  defaultSettings: PrintSettings | null;
  items: DraftItem[];
  uploading: boolean;
  lastOrder: SubmitDraftResult | null;

  ensureDraft: (ds?: PrintSettings | null) => Promise<void>;
  refreshDraft: () => Promise<void>;
  uploadFile: (file: File) => Promise<{ item: DraftItem; pricing: Pricing }>;
  removeItem: (itemId: string) => Promise<void>;
  applySettingsToAll: (sourceItemId: string) => Promise<void>;
  submitDraft: (payload: SubmitDraftPayload) => Promise<SubmitDraftResult>;
  clearLastOrder: () => void;
  resetSession: () => void;

  orders: OrderSummary[];
  ordersError: string | null;
  ordersLoading: boolean;
  loadOrders: () => Promise<void>;

  //Feedback
  submitFeedback: (payload: FeedbackPayload) => Promise<FeedbackResult>;
  feedbackBusy: boolean;

  /* presets */
  presets: Preset[];
  loadPresets: () => Promise<void>;

  /* ui */
  activeSection: string;
  setActiveSection: (s: string) => void;
  theme: Theme;
  toggleTheme: () => void;

  /* legacy */
  refreshAll: () => Promise<void>;
};

export const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used within StoreProvider");
  return c;
}
