// src/components/features/Orders.tsx
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/hooks/useStore";
import type { OrderSummary } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  RefreshCw,
  Loader2,
  ShoppingCart,
  Clock,
  CheckCircle2,
  CreditCard,
  AlertCircle,
  FileText,
  LogIn,
  Info,
} from "lucide-react";

const STATUS_META: Record<
  string,
  {
    label: string;
    tone: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  uploaded: {
    label: "Uploaded",
    tone: "text-slate-300 bg-white/10",
    icon: Clock,
  },
  awaiting_payment: {
    label: "Awaiting payment",
    tone: "text-amber-300 bg-amber-500/15",
    icon: CreditCard,
  },
  paid: {
    label: "Paid",
    tone: "text-emerald-300 bg-emerald-500/15",
    icon: CheckCircle2,
  },
  printing: {
    label: "Printing",
    tone: "text-blue-300 bg-blue-500/15",
    icon: Loader2,
  },
  ready_for_collection: {
    label: "Ready for collection",
    tone: "text-gold-light bg-gold/15",
    icon: CheckCircle2,
  },
  collected: {
    label: "Collected",
    tone: "text-emerald-300 bg-emerald-500/15",
    icon: CheckCircle2,
  },
  expired: {
    label: "Expired",
    tone: "text-red-300 bg-red-500/15",
    icon: AlertCircle,
  },
};

type Filter = "all" | "active" | "completed" | "unpaid";

export function Orders() {
  const {
    orders,
    ordersLoading,
    ordersError,
    loadOrders,
    setActiveSection,
    isAuthenticated,
  } = useStore();

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const counts = useMemo(
    () => ({
      all: orders.length,
      active: orders.filter((o) =>
        [
          "awaiting_payment",
          "paid",
          "printing",
          "ready_for_collection",
        ].includes(o.status),
      ).length,
      completed: orders.filter((o) => o.status === "collected").length,
      unpaid: orders.filter((o) => o.payment_status === "unpaid").length,
    }),
    [orders],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (
        filter === "active" &&
        ![
          "awaiting_payment",
          "paid",
          "printing",
          "ready_for_collection",
        ].includes(o.status)
      )
        return false;
      if (filter === "completed" && o.status !== "collected") return false;
      if (filter === "unpaid" && o.payment_status !== "unpaid") return false;
      if (!q) return true;
      return (
        o.order_id.toLowerCase().includes(q) ||
        o.pickup_code.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="section-eyebrow">ORDER HISTORY</div>
          <h2 className="text-2xl font-bold">Your Orders</h2>
          <p className="text-sm text-muted-foreground">
            {isAuthenticated
              ? "Synced across your devices."
              : "As a guest, only your most recent order is kept on this device."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <Button
              className="outline-btn"
              onClick={() => loadOrders()}
              disabled={ordersLoading}
            >
              {ordersLoading ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-1" />
              )}
              Refresh
            </Button>
          )}
          <Button
            className="outline-btn"
            onClick={() => setActiveSection("dashboard")}
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Dashboard
          </Button>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="rounded-lg border border-gold/30 bg-gold/5 px-4 py-3 flex items-start gap-3">
          <Info className="w-5 h-5 text-gold shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground leading-relaxed flex-1">
            <strong className="text-gold-light">Guest session.</strong> We keep
            only your latest order on this device. Sign in to keep a full,
            cross-device history.
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-gold-light shrink-0"
            onClick={() => setActiveSection("auth")}
          >
            <LogIn className="w-3.5 h-3.5 mr-1" /> Sign in
          </Button>
        </div>
      )}

      {ordersError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-200">
          {ordersError}
        </div>
      )}

      {orders.length > 0 && (
        <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "active", "unpaid", "completed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  filter === f
                    ? "border-gold bg-gold/15 text-gold-light"
                    : "border-white/15 text-slate-300 hover:bg-white/5"
                }`}
              >
                {cap(f)} ({counts[f]})
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order id or pickup code…"
            className="h-9 w-full md:w-64 rounded-md bg-white/5 border border-white/10 px-3 text-sm text-white placeholder:text-muted-foreground/70 focus:outline-none focus:border-gold"
          />
        </div>
      )}

      {ordersLoading && filtered.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="p-10 text-center">
            <Loader2 className="w-8 h-8 mx-auto text-gold animate-spin" />
            <p className="text-sm text-muted-foreground mt-3">
              Loading your orders…
            </p>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          isAuthenticated={isAuthenticated}
          hasAny={orders.length > 0}
          onClearFilters={() => {
            setFilter("all");
            setSearch("");
          }}
          onNewOrder={() => setActiveSection("print")}
          onSignIn={() => setActiveSection("auth")}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <OrderCard key={o.order_id} order={o} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order }: { order: OrderSummary }) {
  const meta = STATUS_META[order.status] ?? {
    label: order.status,
    tone: "text-slate-300 bg-white/10",
    icon: Clock,
  };
  const StatusIcon = meta.icon;

  return (
    <Card className="glass-card">
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl grid place-items-center shrink-0 ${meta.tone}`}
            >
              <StatusIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-extrabold text-gold-light text-sm">
                  {order.pickup_code}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${meta.tone}`}
                >
                  {meta.label}
                </span>
                {order.payment_status === "unpaid" && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold text-amber-300 bg-amber-500/15">
                    Unpaid
                  </span>
                )}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1 truncate">
                <code>{order.order_id}</code>
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5 flex flex-wrap gap-3">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(order.created_at).toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  {order.item_count} file{order.item_count === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[10px] font-extrabold tracking-widest text-gold">
              TOTAL
            </div>
            <div className="text-base font-extrabold text-gold-light">
              {order.total} INR
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({
  isAuthenticated,
  hasAny,
  onClearFilters,
  onNewOrder,
  onSignIn,
}: {
  isAuthenticated: boolean;
  hasAny: boolean;
  onClearFilters: () => void;
  onNewOrder: () => void;
  onSignIn: () => void;
}) {
  return (
    <Card className="glass-card">
      <CardContent className="p-10 text-center space-y-3">
        <ShoppingCart className="w-10 h-10 mx-auto text-gold/40" />
        <div className="font-bold">
          {hasAny
            ? "No orders match your filters"
            : isAuthenticated
              ? "No orders yet"
              : "No recent guest order"}
        </div>
        <p className="text-sm text-muted-foreground">
          {hasAny
            ? "Try a different filter or search term."
            : isAuthenticated
              ? "Your submitted print orders will show up here."
              : "Only your latest guest order is kept. Sign in to keep a full history across devices."}
        </p>
        <div className="flex flex-wrap gap-2 justify-center pt-2">
          {hasAny ? (
            <Button className="outline-btn" onClick={onClearFilters}>
              Clear filters
            </Button>
          ) : (
            <>
              <Button className="gold-btn" onClick={onNewOrder}>
                Start a print order
              </Button>
              {!isAuthenticated && (
                <Button className="outline-btn" onClick={onSignIn}>
                  <LogIn className="w-4 h-4 mr-1" /> Sign in
                </Button>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
