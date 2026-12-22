// src/lib/api/endpoints/orders.ts
import { authedCall } from "../client";
import type {
  MyOrdersResponse,
  Order,
  OrderSummary,
  OrderStatus,
  PaymentStatus,
} from "../types";

type RawOrderRow = {
  order_id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  contact_name: string | null;
  contact_phone: string | null;
  item_count: number;
  total: string;
  created_at: string;
  retention_expires_at: string;
  pickup_code: string;
  code_status: "active" | "revoked";
};

export const ordersApi = {
  /* H-01 — order history (authenticated). */
  list: async (params?: {
    status?: string;
    page?: number;
    page_size?: number;
  }): Promise<MyOrdersResponse> => {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.page_size) qs.set("page_size", String(params.page_size));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";

    const res = await authedCall<{ orders: RawOrderRow[] }>(
      `/me/orders${suffix}`,
    );

    return {
      items: (res.orders ?? []).map<OrderSummary>((o) => ({
        order_id: o.order_id,
        pickup_code: o.pickup_code,
        status: o.status,
        payment_status: o.payment_status,
        item_count: o.item_count,
        total: o.total,
        contact_name: o.contact_name,
        contact_phone: o.contact_phone,
        code_status: o.code_status,
        created_at: o.created_at,
        retention_expires_at: o.retention_expires_at,
      })),
    };
  },

  /* H-02 — full order detail (authenticated). */
  get: (orderId: string) =>
    authedCall<Order>(`/me/orders/${encodeURIComponent(orderId)}`),

  /* H-03 — regenerate pickup code. */
  regenerateCode: (orderId: string) =>
    authedCall<{ pickup_code: string }>(
      `/me/orders/${encodeURIComponent(orderId)}/code/regenerate`,
      { method: "POST" },
    ),

  /* H-04 — revoke pickup code. */
  revokeCode: (orderId: string) =>
    authedCall<null>(`/me/orders/${encodeURIComponent(orderId)}/code/revoke`, {
      method: "POST",
    }),
};
