// src/components/features/SubmitOrderDialog.tsx
import { useEffect, useState } from "react";
import { useStore } from "@/hooks/useStore";
import { PaymentMethod, SubmitDraftPayload } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { ShoppingCart, Loader2, User, Phone, KeyRound } from "lucide-react";

const PIN_RE = /^\d{4,6}$/;
const PHONE_RE = /^\+?[1-9]\d{6,14}$/;

export function SubmitOrderDialog() {
  const { items, pricing, user, submitDraft , setActiveSection} = useStore();

  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const [payment, setPayment] = useState<PaymentMethod>("counter");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");

  /* Open handler — prefill exactly once per open, only if empty. */
  const handleOpenChange = (next: boolean) => {
    if (busy) return;
    if (next) {
      // fill only what the user hasn't already typed
      setFullName((prev) => prev || user?.name || "");
      setPhone((prev) => prev || user?.phone || "");
    }
    setOpen(next);
  };

  const pinValid = PIN_RE.test(pin.trim());
  const phoneValid = PHONE_RE.test(phone.trim());
  const nameValid = fullName.trim().length >= 2;
  const canSubmit = items.length > 0 && nameValid && phoneValid && pinValid;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    try {
      const payload: SubmitDraftPayload = {
        contact: {
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
        payment_method: payment, // "counter" | "online"
        recovery_pin: pin.trim(), // 4–6 digits
      };

      const res = await submitDraft(payload);

      setOpen(false);
      setPin("");
      toast.success("Order placed", {
        description: `Pickup code: ${res.pickup_code}`,
        duration: 8000,
      });

      setActiveSection("qr");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit order",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button
          className="gold-btn"
          disabled={items.length === 0}
          title={items.length === 0 ? "Add a file first" : "Submit order"}
        >
          <ShoppingCart className="w-4 h-4 mr-2" /> Place order
          {pricing && ` • ${pricing.total} ${pricing.currency}`}
        </Button>
      </DialogTrigger>

      <DialogContent
        className={[
          "max-w-md",
          // glass surface — matches .glass-card elsewhere
          "bg-[rgba(17,27,47,0.92)]",
          "backdrop-blur-2xl",
          "border border-gold/30",
          "shadow-2xl shadow-black/60",
          "text-white",
          // kill the default solid background ring shadcn adds
          "[&>button]:text-gold-light [&>button:hover]:text-gold",
        ].join(" ")}
      >
        <DialogHeader>
          <DialogTitle>Confirm your order</DialogTitle>
          <DialogDescription>
            Tell us who's collecting this printout. You'll use your phone + PIN
            to recover the order later if you lose the pickup code.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order summary */}
          <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {items.length} file{items.length === 1 ? "" : "s"}
              </span>
              <span className="font-bold text-gold-light">
                {pricing?.total ?? "—"} {pricing?.currency ?? ""}
              </span>
            </div>
          </div>

          {/* Full name */}
          <div>
            <Label htmlFor="guest-name" className="text-xs">
              Full name
            </Label>
            <div className="flex items-center gap-2 mt-1 px-3 h-10 rounded-md bg-white/5 border border-white/10 focus-within:border-gold">
              <User className="w-4 h-4 text-gold" />
              <Input
                id="guest-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ravi Kumar"
                className="border-0 bg-transparent h-auto p-0 focus-visible:ring-0 text-sm"
                required
                autoComplete="name"
              />
            </div>
            {fullName && !nameValid && (
              <p className="text-[11px] text-red-300 mt-1">
                At least 2 characters.
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <Label htmlFor="guest-phone" className="text-xs">
              Phone
            </Label>
            <div className="flex items-center gap-2 mt-1 px-3 h-10 rounded-md bg-white/5 border border-white/10 focus-within:border-gold">
              <Phone className="w-4 h-4 text-gold" />
              <Input
                id="guest-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+919876543210"
                className="border-0 bg-transparent h-auto p-0 focus-visible:ring-0 text-sm"
                required
                autoComplete="tel"
              />
            </div>
            {phone && !phoneValid && (
              <p className="text-[11px] text-red-300 mt-1">
                Enter a valid phone number (e.g. +919876543210).
              </p>
            )}
          </div>

          {/* Recovery PIN */}
          <div>
            <Label htmlFor="guest-pin" className="text-xs">
              Recovery PIN (4–6 digits)
            </Label>
            <div className="flex items-center gap-2 mt-1 px-3 h-10 rounded-md bg-white/5 border border-white/10 focus-within:border-gold">
              <KeyRound className="w-4 h-4 text-gold" />
              <Input
                id="guest-pin"
                inputMode="numeric"
                pattern="\d*"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder="4821"
                className="border-0 bg-transparent h-auto p-0 focus-visible:ring-0 text-sm tracking-widest"
                required
              />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              You'll need this PIN with your phone to recover the order (G-15).
            </p>
          </div>

          {/* Payment method */}
          <div>
            <Label className="text-xs">Payment method</Label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {(["counter", "online"] as const).map((m) => (
                <Button
                  key={m}
                  type="button"
                  onClick={() => setPayment(m)}
                  className={`px-3 py-2 rounded-md border text-sm font-semibold transition ${
                    payment === m
                      ? "border-gold bg-gold/10 text-gold-light"
                      : "border-white/15 text-slate-300 hover:bg-white/5"
                  }`}
                  disabled = {m=== "online"} // online payment is not yet implemented
                >
                  {m === "counter" ? "Pay at counter" : "Pay online"}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || busy}
            className="gold-btn"
          >
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Placing…
              </>
            ) : (
              <>Confirm &amp; place order</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
