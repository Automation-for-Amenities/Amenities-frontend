// src/components/features/StatusPage.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  api,
  ApiError,
  StatusOrderItem,
  StatusResponse,
  PaymentRecordPayload,
} from "@/lib/api";
import { useStore } from "@/hooks/useStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Copy,
  Check,
  RefreshCw,
  CreditCard,
  Hash,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";

/* ---------- status → visual style ---------- */
const STATUS_STYLES: Record<
  string,
  { label: string; tone: string; icon: string }
> = {
  uploaded: {
    label: "Uploaded",
    tone: "bg-white/10 text-slate-300",
    icon: "📤",
  },
  awaiting_payment: {
    label: "Awaiting payment",
    tone: "bg-amber-500/15 text-amber-300",
    icon: "💳",
  },
  paid: {
    label: "Paid",
    tone: "bg-emerald-500/15 text-emerald-300",
    icon: "✅",
  },
  printing: {
    label: "Printing",
    tone: "bg-blue-500/15 text-blue-300",
    icon: "🖨️",
  },
  ready_for_collection: {
    label: "Ready for collection",
    tone: "bg-gold/15 text-gold-light",
    icon: "📦",
  },
  collected: {
    label: "Collected",
    tone: "bg-emerald-500/15 text-emerald-300",
    icon: "🎉",
  },
  expired: { label: "Expired", tone: "bg-red-500/15 text-red-300", icon: "⌛" },
};

export function StatusPage({ statusToken }: { statusToken: string }) {
  const { lastOrder } = useStore();
  const [data, setData] = useState<StatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code: string; message: string } | null>(
    null,
  );
  const [refreshing, setRefreshing] = useState(false);

  /* ---------- fetch G-13 ---------- */
  const fetchStatus = useCallback(
    async (opts: { silent?: boolean } = {}) => {
      if (!opts.silent) setLoading(true);
      else setRefreshing(true);
      setError(null);
      try {
        const res = await api.statusByToken(statusToken);
        setData(res);
      } catch (err) {
        if (err instanceof ApiError) {
          setError({ code: err.code, message: err.message });
        } else {
          setError({ code: "NETWORK", message: "Could not reach the server" });
        }
        setData(null);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusToken],
  );

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  /* ---------- instant-first-paint: use cached lastOrder if the
     token matches (the customer just submitted and hit the link) ---------- */
  const seededFromCache =
    !data && lastOrder && lastOrder.status_token === statusToken
      ? {
          order: {
            ...lastOrder.order,
            items: lastOrder.order.items.map<StatusOrderItem>((it) => ({
              item_id: it.item_id,
              original_filename: it.original_filename,
              page_count: it.page_count,
              line_price: it.line_price,
              copies: it.copies,
              colour_mode: it.colour_mode,
              paper_size: it.paper_size,
              printed: false, // unknown until server responds
            })),
          },
          pickup_code: lastOrder.pickup_code,
          status_url: lastOrder.status_url,
          status_token: lastOrder.status_token,
        }
      : null;

  const view = data ?? seededFromCache;

  /* ---------- render states ---------- */
  if (loading && !view) {
    return (
      <Centered>
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
        <p className="text-sm text-muted-foreground mt-3">
          Loading order status…
        </p>
      </Centered>
    );
  }

  if (error && !view) {
    return (
      <Centered>
        <AlertCircle className="w-10 h-10 text-red-400" />
        <h1 className="text-lg font-bold mt-3">
          {error.code === "NOT_FOUND"
            ? "Order not found"
            : "Could not load status"}
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-md text-center">
          {error.code === "ORDER_EXPIRED" || error.code === "NOT_FOUND"
            ? "This link is no longer valid. Files are deleted after the retention window."
            : error.message}
        </p>
        <Button className="outline-btn mt-4" onClick={() => fetchStatus()}>
          <RefreshCw className="w-4 h-4 mr-1" /> Try again
        </Button>
      </Centered>
    );
  }

  if (!view) return null;

  const { order, pickup_code } = view;
  const style = STATUS_STYLES[order.status] ?? {
    label: order.status,
    tone: "bg-white/10 text-slate-300",
    icon: "•",
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-[1100px] mx-auto">
      {/* header */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <div className="section-eyebrow">ORDER STATUS</div>
          <h1 className="text-2xl md:text-3xl font-bold mt-1">{pickup_code}</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Order <code className="text-gold-light">{order.order_id}</code>
          </p>
        </div>
        <Button
          className="outline-btn"
          onClick={() => fetchStatus({ silent: true })}
          disabled={refreshing}
        >
          {refreshing ? (
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-1" />
          )}
          Refresh
        </Button>
      </div>

      {/* status hero */}
      <Card className="glass-card mb-6">
        <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl grid place-items-center text-2xl ${style.tone}`}
            >
              {style.icon}
            </div>
            <div>
              <div className="text-xs text-muted-foreground">
                CURRENT STATUS
              </div>
              <div
                className={`text-xl font-extrabold mt-1 ${style.tone.replace("bg-", "text-").split(" ")[0]}`}
              >
                {style.label}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Created {new Date(order.created_at).toLocaleString()}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground">TOTAL</div>
            <div className="text-2xl font-extrabold text-gold-light">
              {order.pricing.total} {order.pricing.currency}
            </div>
            <div className="text-xs mt-1">
              {order.payment_status === "paid" ? (
                <span className="text-emerald-300 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Paid
                </span>
              ) : (
                <span className="text-amber-300 inline-flex items-center gap-1">
                  <CreditCard className="w-3 h-3" /> Unpaid
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* payment panel — shown only when unpaid */}
      {order.payment_status === "unpaid" && (
        <PaymentPanel
          statusToken={statusToken}
          amount={order.pricing.total}
          currency={order.pricing.currency}
          onPaid={() => fetchStatus({ silent: true })}
        />
      )}

      {/* files */}
      <Card className="glass-card mb-6">
        <CardContent className="p-6">
          <div className="section-eyebrow mb-3">
            FILES ({order.items.length})
          </div>
          <div className="space-y-2">
            {order.items.map((it) => (
              <div
                key={it.item_id}
                className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10"
              >
                <FileText className="w-4 h-4 text-gold shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm truncate">{it.original_filename}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {it.page_count} pages · {it.copies}× · {it.paper_size} ·{" "}
                    {it.colour_mode === "bw" ? "B&W" : "Colour"}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-gold-light">
                    {it.line_price}
                  </div>
                  {it.printed && (
                    <div className="text-[10px] text-emerald-300">Printed</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* timeline / next steps */}
      <Card className="glass-card mb-6">
        <CardContent className="p-6">
          <div className="section-eyebrow mb-3">NEXT STEPS</div>
          <StepList order={order} />
        </CardContent>
      </Card>

      {/* footer meta */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Calendar className="w-3 h-3 text-gold" />
          Collect before{" "}
          <strong className="text-white">
            {new Date(order.retention_expires_at).toLocaleString()}
          </strong>
        </div>
        <div className="flex items-center gap-2">
          <Hash className="w-3 h-3 text-gold" />
          Pickup code{" "}
          <strong className="text-gold-light font-mono">{pickup_code}</strong>
        </div>
      </div>
    </div>
  );
}

/* ---------- payment panel (G-14) ---------- */
function PaymentPanel({
  statusToken,
  amount,
  currency,
  onPaid,
}: {
  statusToken: string;
  amount: string;
  currency: string;
  onPaid: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState("upi");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);

  const canSubmit = reference.trim().length >= 4;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    try {
      const payload: PaymentRecordPayload = {
        provider,
        reference: reference.trim(),
        amount,
        currency,
      };
      await api.recordPayment(statusToken, payload);
      toast.success("Payment recorded");
      setOpen(false);
      setReference("");
      onPaid();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? `${err.code}: ${err.message}`
          : "Could not record payment",
      );
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <Card className="glass-card mb-6 border-amber-500/30 bg-amber-500/5">
        <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="font-bold text-amber-200">Payment pending</div>
            <p className="text-xs text-muted-foreground mt-1">
              Pay at the counter, or attach an online payment reference to
              update the status now.
            </p>
          </div>
          <Button className="gold-btn" onClick={() => setOpen(true)}>
            <CreditCard className="w-4 h-4 mr-2" /> Record online payment
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card mb-6 border-amber-500/40">
      <CardContent className="p-5 space-y-4">
        <div className="font-bold text-amber-200">Record online payment</div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Provider</Label>
            <select
              className="w-full h-10 rounded-md bg-white/5 border border-white/10 px-2 text-sm"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            >
              <option value="upi">UPI</option>
              <option value="razorpay">Razorpay</option>
              <option value="paytm">Paytm</option>
              <option value="manual">Manual</option>
            </select>
          </div>
          <div>
            <Label className="text-xs">Reference / txn id</Label>
            <Input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. UPI-4523xxxx"
              className="h-10"
            />
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          Amount to pay:{" "}
          <strong className="text-gold-light">
            {amount} {currency}
          </strong>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            className="gold-btn"
            onClick={submit}
            disabled={!canSubmit || busy}
          >
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Recording…
              </>
            ) : (
              <>Record payment</>
            )}
          </Button>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={busy}
          >
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/* ---------- helpers ---------- */
function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      {children}
    </div>
  );
}

function StepList({ order }: { order: StatusResponse["order"] }) {
  const steps = [
    { key: "uploaded", label: "Order received" },
    { key: "awaiting_payment", label: "Payment pending" },
    { key: "paid", label: "Payment confirmed" },
    { key: "printing", label: "Printing in progress" },
    { key: "ready_for_collection", label: "Ready for collection" },
    { key: "collected", label: "Collected" },
  ];
  const idx = steps.findIndex((s) => s.key === order.status);
  const activeIdx =
    order.status === "awaiting_payment" && order.payment_status === "paid"
      ? steps.findIndex((s) => s.key === "paid")
      : idx;

  return (
    <ol className="space-y-2">
      {steps.map((s, i) => {
        const done = i < activeIdx;
        const active = i === activeIdx;
        return (
          <li
            key={s.key}
            className={`flex items-center gap-3 text-sm ${
              done
                ? "text-emerald-300"
                : active
                  ? "text-gold-light font-bold"
                  : "text-muted-foreground"
            }`}
          >
            {done ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : active ? (
              <Clock className="w-4 h-4" />
            ) : (
              <span className="w-4 h-4 rounded-full border border-white/20 inline-block" />
            )}
            {s.label}
          </li>
        );
      })}
    </ol>
  );
}
