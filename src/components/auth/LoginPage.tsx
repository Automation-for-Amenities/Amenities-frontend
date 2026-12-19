// src/components/auth/LoginPage.tsx
import { useState } from "react";
import { useStore } from "@/hooks/useStore";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Mail, Lock, User, Phone, ArrowRight, ArrowLeft,
  Printer, Loader2, ShieldCheck, Sparkles,
} from "lucide-react";
import { toast } from "sonner";

type Mode = "signin" | "signup";

export function LoginPage() {
  const { login, refreshAll, setActiveSection, setUser } = useStore();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState<"signin" | "signup" | "guest" | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* ---------- sign in ---------- */
  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setBusy("signin");
    const fd = new FormData(e.currentTarget);
    const identifier = String(fd.get("identifier") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    try {
      await login(identifier, password);
      await refreshAll();
      setActiveSection("dashboard");
      toast.success("Welcome back");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed. Check your credentials.");
    } finally {
      setBusy(null);
    }
  };

  /* ---------- sign up ---------- */
  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setBusy("signup");
    const fd = new FormData(e.currentTarget);
    const full_name = String(fd.get("full_name") ?? "").trim();
    const rollNo = String(fd.get("rollNo") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    try {
      await api.auth.register({ full_name, roll_no:rollNo, password });
      // Log them in immediately after registering
      await login(rollNo, password);
      await refreshAll();
      setActiveSection("dashboard");
      toast.success("Account created");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create account.");
    } finally {
      setBusy(null);
    }
  };

  /* ---------- guest ---------- */
  const handleGuest = async () => {
    setError(null);
    setBusy("guest");
    try {
      // Guests are represented as a lightweight local user with no token.
      setUser({ name: "Guest", isGuest: true });
      setActiveSection("dashboard");
    } catch {
      setError("Could not continue as guest.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-6">
      <div className="w-full max-w-[440px]">
        {/* Brand strip */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl grid place-items-center bg-gold/15 border border-gold/30">
            {/* <Printer className="w-5 h-5 text-gold-light" /> */}
            <img
              src="https://ik.imagekit.io/es6uep56h/Automation%20for%20Amenities%20Logo.png"
              alt="Automation for Amenities Logo"
              className="brand-logo-img"
              onError={() =>
                "this.style.display='none'; this.nextElementSibling.style.display='inline-flex';"
              }
            />
          </div>
          <div>
            <div className="text-[10px] font-extrabold tracking-[0.2em] text-gold">
              CAMPUS AMENITIES
            </div>
            <div className="text-sm font-bold text-white">PrintShop</div>
          </div>
        </div>

        <Card className="glass-card">
          <CardContent className="p-8">
            {/* Heading */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-white">
                {mode === "signin" ? (
                  <>
                    Welcome <span className="text-gold-light">back</span>
                  </>
                ) : (
                  <>
                    Create your <span className="text-gold-light">account</span>
                  </>
                )}
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                {mode === "signin"
                  ? "Sign in to access your saved presets and order history."
                  : "Accounts are optional — guests can print without signing up."}
              </p>
            </div>

            {/* Error banner */}
            {error && (
              <div
                role="alert"
                className="mb-4 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-200 text-xs"
              >
                {error}
              </div>
            )}

            {mode === "signin" ? (
              <form onSubmit={handleSignIn} className="space-y-4" noValidate>
                <Field
                  icon={<Mail className="w-4 h-4" />}
                  label="Roll Number"
                  id="identifier"
                  name="identifier"
                  placeholder="2025100101"
                  autoComplete="username"
                  required
                />
                <Field
                  icon={<Lock className="w-4 h-4" />}
                  label="Password"
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Your password"
                  autoComplete="current-password"
                  required
                />

                <Button
                  type="submit"
                  disabled={busy !== null}
                  className="gold-btn w-full"
                >
                  {busy === "signin" ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Signing in…
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="space-y-3" noValidate>
                <Field
                  icon={<User className="w-4 h-4" />}
                  label="Full name"
                  id="full_name"
                  name="full_name"
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                />
                <Field
                  icon={<Mail className="w-4 h-4" />}
                  label="Roll Number"
                  id="rollNo"
                  name="rollNo"
                  type="text"
                  placeholder="2025100101"
                  autoComplete="rollNo"
                  required
                />
                {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    icon={<Mail className="w-4 h-4" />}
                    label="Email"
                    id="email"
                    name="email"
                    type="email"
                    placeholder="2025100101"
                    autoComplete="email"
                    required
                  />
                  <Field
                    icon={<Phone className="w-4 h-4" />}
                    label="Phone"
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+9198…"
                    autoComplete="tel"
                    required
                  />
                </div> */}
                <Field
                  icon={<Lock className="w-4 h-4" />}
                  label="Password"
                  id="password"
                  name="password"
                  type="password"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <Button
                  type="submit"
                  disabled={busy !== null}
                  className="gold-btn w-full"
                >
                  {busy === "signup" ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating account…
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* Toggle mode */}
            <div className="mt-5 text-center text-xs text-muted-foreground">
              {mode === "signin" ? (
                <>
                  New here?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signup");
                      setError(null);
                    }}
                    className="text-gold-light underline hover:text-gold font-semibold"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signin");
                      setError(null);
                    }}
                    className="text-gold-light underline hover:text-gold font-semibold"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-[10px] tracking-widest text-muted-foreground">
                OR
              </span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Guest path — first-class action */}
            <Button
              type="button"
              variant="outline"
              onClick={handleGuest}
              disabled={busy !== null}
              className="w-full border-gold/30 text-gold-light hover:bg-gold/10 hover:text-gold-light h-11"
            >
              {busy === "guest" ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Continuing…
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Continue as guest
                </>
              )}
            </Button>
            <p className="text-[11px] text-muted-foreground text-center mt-2">
              Print without an account — you'll enter details only at checkout.
            </p>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
          <ShieldCheck className="w-3 h-3 text-gold" />
          Your files auto-delete after the retention period.
        </div>
      </div>
    </div>
  );
}

/* ---------- reusable field ---------- */
function Field({
  icon,
  label,
  id,
  type = "text",
  ...rest
}: {
  icon: React.ReactNode;
  label: string;
  id: string;
  type?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label htmlFor={id} className="text-xs font-semibold text-slate-200 mb-1.5 block">
        {label}
      </Label>
      <div className="flex items-center gap-3 px-3 h-11 rounded-lg bg-white/5 border border-white/10 focus-within:border-gold focus-within:bg-white/[0.07] focus-within:shadow-[0_0_0_3px_rgba(214,173,85,0.1)] transition-all">
        <span className="text-gold/80 shrink-0">{icon}</span>
        <Input
          id={id}
          name={id}
          type={type}
          className="flex-1 border-0 bg-transparent p-0 h-auto text-sm text-white placeholder:text-muted-foreground/70 focus-visible:ring-0 shadow-none"
          {...rest}
        />
      </div>
    </div>
  );
}