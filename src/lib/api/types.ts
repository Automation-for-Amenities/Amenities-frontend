// src/lib/api/types.ts
export type ApiOk<T> = {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
};
export type ApiErr = {
  success: false;
  error: { code: string; message: string; details?: Record<string, unknown> };
  meta?: Record<string, unknown>;
};

/* enums */
export type ColourMode = "bw" | "colour";
export type Sides = "single" | "double_long_edge" | "double_short_edge";
export type Orientation = "auto" | "portrait" | "landscape";
export type PaperSize = string;
export type Finishing = string;
export type PaymentMethod = "counter" | "online";
export type Role = "account_holder" | "operator" | "administrator";

export type DraftItem = {
  item_id: string;
  position: number;
  original_filename: string;
  page_count: number;
  page_count_source: "detected" | "manual" | string;
  settings: PrintSettings;
  overridden: boolean;
  line_price: string;
};

export type Draft = {
  draft_id: string;
  draft_token?: string;
  expires_at?: string;
  default_settings?: PrintSettings;
  items: DraftItem[];
  pricing?: Pricing;
};

/* presets */
export type Preset = {
  preset_id: string;
  name: string;
  settings: PrintSettings;
};

/* auth */
export type AuthUser = {
  role: Role | string;
  full_name: string;
  user_id: string;
};
export type LoginResponse = {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  user: AuthUser;
};
export type MeResponse = AuthUser & { email?: string; phone?: string };

/* submission */
export type GuestContact = { full_name: string; phone: string };

export type SubmitDraftPayload = {
  contact?: GuestContact;
  payment_method?: PaymentMethod;
  recovery_pin?: string;
};

/** What we persist + render from the G-11 response. */
export type SubmittedOrderItem = {
  item_id: string;
  original_filename: string;
  page_count: number;
  line_price: string;
  copies: number;
  colour_mode: string;
  paper_size: string;
};

export type SubmittedOrder = {
  order_id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  created_at: string;
  retention_expires_at: string;
  pricing: Pricing; // { currency, total }
  items: SubmittedOrderItem[];
};

export type OrderStatus =
  | "uploaded"
  | "awaiting_payment"
  | "paid"
  | "printing"
  | "ready_for_collection"
  | "collected"
  | "expired";

export type PaymentStatus = "unpaid" | "paid";

export type Pricing = { currency: string; total: string };

export type PrintSettings = {
  paper_size: string;
  colour_mode: string;
  sides: string;
  copies: number;
  orientation: string;
  page_range: string;
  pages_per_sheet: number;
  finishing: string;
};

/* One row from H-01 (GET /me/orders). Matches the server payload exactly. */
export type OrderSummary = {
  order_id: string;
  pickup_code: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  item_count: number;
  total: string;
  contact_name: string | null;
  contact_phone: string | null;
  code_status: "active" | "revoked";
  created_at: string;
  retention_expires_at: string;
};

/* The envelope returned by ordersApi.list. */
export type MyOrdersResponse = {
  items: OrderSummary[];
};

/* Full order from H-02. */
export type OrderItem = {
  item_id: string;
  position: number;
  original_filename: string;
  page_count: number;
  page_count_source: string;
  settings: PrintSettings;
  line_price: string;
  printed: boolean;
};

export type Order = {
  order_id: string;
  pickup_code: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  contact_name: string | null;
  contact_phone: string | null;
  code_status: "active" | "revoked";
  created_at: string;
  retention_expires_at: string;
  pricing: Pricing;
  items: OrderItem[];
  status_token?: string;
  status_url?: string;
};

export type MyOrdersMeta = {
  request_id?: string;
  page?: number;
  page_size?: number;
  total_items?: number;
  total_pages?: number;
};

export type SubmitDraftResult = {
  order: SubmittedOrder;
  pickup_code: string;
  status_token: string;
  status_url: string;
};

/* storage */
export type StoredAuth = {
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: number;
  refreshExpiresAt: number;
  role: string;
  name: string;
  userId: string;
};
export type StoredDraft = {
  draftId: string;
  draftToken: string;
  expiresAt: string | null;
  defaultSettings: PrintSettings | null;
  savedAt: number;
};


/** G-13 response shape — mirrors G-11's order but reads fresher state. */
export type StatusOrderItem = {
  item_id: string;
  original_filename: string;
  page_count: number;
  line_price: string;
  copies: number;
  colour_mode: string;
  paper_size: string;
  printed: boolean;
};

export type StatusOrder = {
  order_id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  created_at: string;
  retention_expires_at: string;
  pricing: Pricing;
  items: StatusOrderItem[];
  pickup_code?: string;       // may be returned; keep optional for safety
};

export type StatusResponse = {
  order: StatusOrder;
  pickup_code: string;
  status_url?: string;
  /** G-13 may or may not echo the token; keep optional. */
  status_token?: string;
};

/** G-14 — attach online payment reference. */
export type PaymentRecordPayload = {
  provider: string;           // e.g. "razorpay", "upi", "manual"
  reference: string;          // provider's txn id
  amount: string;             // decimal string, matches currency
  currency?: string;
};

export type PaymentRecordResult = {
  order_id: string;
  payment_status: PaymentStatus;
};

