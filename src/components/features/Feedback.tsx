// src/components/features/Feedback.tsx
import { useState } from "react";
import { useStore } from "@/hooks/useStore";
import type { FeedbackCategory } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  MessageSquare,
  Send,
  Loader2,
  ShieldCheck,
  Star,
  CheckCircle2,
} from "lucide-react";

const CATEGORIES: FeedbackCategory[] = [
  "Printing Service",
  "Temporary Vault",
  "QR Collection Pass",
  "Campus File Sharing",
  "Other",
];

export function Feedback() {
  const { submitFeedback, feedbackBusy, setActiveSection } = useStore();

  const [category, setCategory] =
    useState<FeedbackCategory>("Printing Service");
  const [rating, setRating] = useState<number>(5);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  const canSubmit = message.trim().length >= 3 && !feedbackBusy;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      await submitFeedback({
        category,
        rating,
        message: message.trim(),
      });
      setMessage("");
      setRating(5);
      setCategory("Printing Service");
      setDone(true);
      setTimeout(() => setDone(false), 4000);
    } catch {
      /* toast handled inside the store */
    }
  };

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="section-eyebrow">YOUR VOICE</div>
          <h2 className="text-2xl font-bold">Feedback &amp; Suggestions</h2>
          <p className="text-sm text-muted-foreground">
            Help us improve printing speed, quality, and campus amenities.
          </p>
        </div>
        <Button
          className="outline-btn"
          onClick={() => setActiveSection("dashboard")}
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Dashboard
        </Button>
      </div>

      {/* Anonymity banner */}
      <div className="rounded-lg border border-gold/30 bg-gold/5 px-4 py-3 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-gold shrink-0 mt-0.5" />
        <div className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-gold-light">
            Your feedback is anonymous.
          </strong>{" "}
          We do not attach your name, email, phone, account, order details, or
          IP address to this submission. Only the category, rating, and message
          below are stored.
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        {/* form */}
        <Card className="glass-card">
          <CardContent className="p-6">
            <form onSubmit={submit} className="space-y-5">
              {/* Category */}
              <div>
                <Label className="text-xs">Category</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        category === c
                          ? "border-gold bg-gold/15 text-gold-light"
                          : "border-white/15 text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <Label className="text-xs">Rating</Label>
                <div className="flex items-center gap-2 mt-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`${n} star${n === 1 ? "" : "s"}`}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 transition ${
                          n <= rating ? "fill-gold text-gold" : "text-white/20"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {rating} / 5
                  </span>
                </div>
              </div>

              {/* Message */}
              <div>
                <Label htmlFor="feedback-message" className="text-xs">
                  Message
                </Label>
                <textarea
                  id="feedback-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder="Tell us what went well or what could be better…"
                  className="w-full mt-2 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white placeholder:text-muted-foreground/70 focus:outline-none focus:border-gold focus:shadow-[0_0_0_3px_rgba(214,173,85,0.1)] transition resize-y"
                  required
                />
                <div className="text-[11px] text-muted-foreground mt-1">
                  {message.trim().length} characters · please don't include
                  personal info
                </div>
              </div>

              {/* Submit */}
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  disabled={!canSubmit}
                  className="gold-btn"
                >
                  {feedbackBusy ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit feedback
                    </>
                  )}
                </Button>

                {done && (
                  <span className="text-xs text-emerald-300 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Thanks — your feedback was received.
                  </span>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Info panel */}
        <Card className="glass-card h-fit">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-gold" />
              <div className="font-bold text-sm">How it's used</div>
            </div>
            <ul className="text-xs text-muted-foreground space-y-2 leading-relaxed">
              <li>• Feedback is reviewed weekly by the amenities team.</li>
              <li>• Ratings help us prioritise printer maintenance.</li>
              <li>• Categories route issues to the right staff.</li>
              <li>
                • Because it's anonymous, we{" "}
                <strong>cannot reply to you</strong> about a specific issue —
                use the counter if you need a response.
              </li>
            </ul>

            <div className="h-px bg-white/10" />

            <div className="text-xs text-muted-foreground">
              <strong className="text-gold-light">Not stored:</strong> your
              name, contact, account, order ID, IP address, browser fingerprint,
              or any identifier that could link this feedback back to you.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
