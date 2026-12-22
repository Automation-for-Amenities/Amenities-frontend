// src/hooks/store/useOrders.ts
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { OrderSummary, SubmitDraftResult } from "@/lib/api";

/* Guest: turn the single persisted last order into a summary row. */
function guestSummary(lo: SubmitDraftResult): OrderSummary {
  return {
    order_id: lo.order.order_id,
    pickup_code: lo.pickup_code,
    status: lo.order.status,
    payment_status: lo.order.payment_status,
    item_count: lo.order.items.length,
    total: lo.order.pricing.total,
    contact_name: null,
    contact_phone: null,
    code_status: "active",
    created_at: lo.order.created_at,
    retention_expires_at: lo.order.retention_expires_at,
  };
}

export function useOrders(opts: {
  token: string | null;
  lastOrder: SubmitDraftResult | null;
}) {
  const { token, lastOrder } = opts;

  const [serverOrders, setServerOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!token) {
      setServerOrders([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.orders.list();
      setServerOrders(res.items);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setServerOrders([]);
      } else {
        setError(
          err instanceof ApiError ? err.message : "Could not load orders",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const orders = useMemo<OrderSummary[]>(() => {
    if (token) return serverOrders;
    if (!lastOrder) return [];
    const exp = Date.parse(lastOrder.order.retention_expires_at);
    if (Number.isFinite(exp) && exp <= Date.now()) return [];
    return [guestSummary(lastOrder)];
  }, [token, serverOrders, lastOrder]);

  return {
    orders,
    loading: token ? loading : false,
    error: token ? error : null,
    loadOrders,
  };
}
