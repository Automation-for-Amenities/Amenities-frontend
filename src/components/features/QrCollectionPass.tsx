// src/components/features/QrCollectionPass.tsx
import { useMemo, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useStore } from "@/hooks/useStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  Download,
  Printer,
  QrCode,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "sonner";

export function QrCollectionPass() {
  const { lastOrder, setActiveSection } = useStore();
  const [copied, setCopied] = useState(false);

  const qrValue = useMemo(() => lastOrder?.pickup_code ?? "", [lastOrder]);

  const downloadQr = () => {
    const canvas = document.getElementById(
      "qr-canvas",
    ) as HTMLCanvasElement | null;
    if (!canvas || !lastOrder) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `pickup-${lastOrder.pickup_code}.png`;
    a.click();
  };

  const printPass = () => window.print();

  const copyCode = async () => {
    if (!lastOrder) return;
    await navigator.clipboard.writeText(lastOrder.pickup_code);
    setCopied(true);
    toast.success("Pickup code copied");
    setTimeout(() => setCopied(false), 1500);
  };

  if (!lastOrder) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="section-eyebrow">QUICK COLLECTION</div>
            <h2 className="text-2xl text-white font-bold">QR Collection Pass</h2>
            <p className="text-sm text-muted-foreground">
              Place an order to generate your pass.
            </p>
          </div>
          <Button
            className="outline-btn"
            onClick={() => setActiveSection("dashboard")}
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Dashboard
          </Button>
        </div>

        <Card className="glass-card">
          <CardContent className="p-10 text-center space-y-3">
            <QrCode className="w-12 h-12 mx-auto text-gold/50" />
            <div className="font-bold">No recent order</div>
            <p className="text-sm text-muted-foreground">
              Your pickup code and QR will appear here once you submit an order.
            </p>
            <Button
              className="gold-btn mt-3"
              onClick={() => setActiveSection("print")}
            >
              Go to Print Order
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { order, pickup_code, status_url } = lastOrder;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="section-eyebrow">QUICK COLLECTION</div>
          <h2 className="text-2xl font-bold">QR Collection Pass</h2>
          <p className="text-sm text-muted-foreground">
            Show this at the amenities counter to collect your printout.
          </p>
        </div>
        <Button
          className="outline-btn"
          onClick={() => setActiveSection("dashboard")}
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Dashboard
        </Button>
      </div>

      <Card className="glass-card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-3 border-b border-gold/25 bg-gold/5">
          <span className="text-[10px] font-extrabold tracking-[0.2em] text-gold">
            AMENITIES CENTRE
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-gold/30 text-gold-light">
            DIGITAL PASS
          </span>
        </div>

        <CardContent className="p-8 grid gap-8 md:grid-cols-[280px_1fr]">
          {/* QR block */}
          <div className="flex flex-col items-center gap-4">
            <div className="bg-white p-4 rounded-xl shadow-inner">
              <QRCodeCanvas
                id="qr-canvas"
                value={qrValue}
                size={240}
                level="M"
              />
            </div>

            <div className="text-center">
              <div className="text-[10px] font-extrabold tracking-[0.2em] text-gold">
                UNIQUE COLLECTION CODE
              </div>
              <div className="mt-1 text-2xl font-extrabold tracking-widest text-gold-light font-mono">
                {pickup_code}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Show this code when collecting your printout
              </div>
            </div>

            <div className="flex flex-wrap gap-2 w-full justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={copyCode}
                className="text-gold-light"
              >
                {copied ? (
                  <Check className="w-4 h-4 mr-1" />
                ) : (
                  <Copy className="w-4 h-4 mr-1" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={downloadQr}
                className="text-gold-light"
              >
                <Download className="w-4 h-4 mr-1" /> Save PNG
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={printPass}
                className="text-gold-light"
              >
                <Printer className="w-4 h-4 mr-1" /> Print
              </Button>
            </div>
          </div>

          {/* Meta block */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Meta label="ORDER ID" value={order.order_id} />
              <Meta label="STATUS" value={prettyStatus(order.status)} />
              <Meta
                label="PAYMENT"
                value={order.payment_status === "paid" ? "Paid" : "Unpaid"}
                highlight={order.payment_status === "unpaid"}
              />
              <Meta
                label="TOTAL"
                value={`${order.pricing.total} ${order.pricing.currency}`}
                highlight
              />
              <Meta
                label="CREATED"
                value={new Date(order.created_at).toLocaleString()}
              />
              <Meta
                label="COLLECT BY"
                value={new Date(order.retention_expires_at).toLocaleString()}
              />
            </div>

            {/* Files */}
            <div className="rounded-lg border border-white/10 bg-white/5 p-4">
              <div className="text-[10px] font-extrabold tracking-widest text-gold mb-2">
                FILES ({order.items.length})
              </div>
              <ul className="space-y-1.5 text-xs">
                {order.items.map((it) => (
                  <li key={it.item_id} className="flex justify-between gap-3">
                    <span className="truncate text-slate-300">
                      {it.original_filename}
                    </span>
                    <span className="text-muted-foreground shrink-0">
                      {it.page_count}pg · {it.copies}× · {it.paper_size} ·{" "}
                      {it.colour_mode === "bw" ? "B&W" : "Colour"} ·{" "}
                      {it.line_price}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-xs text-muted-foreground leading-relaxed">
              <strong className="text-gold-light">What happens next?</strong>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Bring this QR (or the collection code) to the counter.</li>
                <li>Operator scans, hands over your printout.</li>
                {order.payment_status === "unpaid" && (
                  <li>
                    Payment is pending — settle at the counter before
                    collection.
                  </li>
                )}
                <li>
                  Files stay in the vault until{" "}
                  {new Date(order.retention_expires_at).toLocaleString()}.
                </li>
              </ul>
            </div>

            {status_url && (
              <a
                href={status_url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-gold underline break-all inline-block"
              >
                Open live status page →
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Meta({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-3">
      <div className="text-[10px] font-extrabold tracking-widest text-gold">
        {label}
      </div>
      <div
        className={
          highlight
            ? "text-base font-extrabold text-gold-light mt-1 break-all"
            : "text-sm font-semibold text-white mt-1 break-all"
        }
      >
        {value}
      </div>
    </div>
  );
}

function prettyStatus(s: string): string {
  return s
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
