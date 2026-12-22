import { useStore } from "@/hooks/useStore";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Printer,
  Truck,
  Calculator,
  Share2,
  QrCode,
  MessageSquare,
  Moon,
  Sun,
  User,
  LogOut,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import { useEffect } from "react";

const navItems = [
  { id: "print", label: "Print Order", icon: Printer },
  { id: "orders", label: "My Orders", icon: Clock },
  // { id: "live", label: "Live Order", icon: Truck },
  // { id: "estimate", label: "Cost Estimator", icon: Calculator },
  // { id: "campus", label: "Campus Files", icon: Share2 },
  { id: "qr", label: "QR Pass", icon: QrCode },
  { id: "feedback", label: "Feedback", icon: MessageSquare },
];

export function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const {
    activeSection,
    setActiveSection,
    user,
    theme,
    toggleTheme,
    token,
    resetSession,
    setUser,
  } = useStore();
  const go = (id: string) => {
    setActiveSection(id);
    onClose();
  };

  const logout = async () => {
    try {
      if (token) {
        // A-04 — revoke refresh token; non-fatal if the backend isn't wired yet
        await api.auth.logout(""); // pass the refresh_token here in real usage
      }
    } catch {
      /* ignore */
    }
    resetSession();
    onClose();
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed md:sticky top-0 left-0 z-50 w-[280px]",
          // Lock to viewport height + use dynamic viewport unit for mobile
          "h-[100dvh] md:h-screen",
          "flex flex-col",
          "bg-navy/95 backdrop-blur-2xl border-r border-gold/25",
          "transition-transform duration-300 md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* --- Mobile close button (fixed height) --- */}
        <div className="flex items-center justify-between p-4 pb-2 md:hidden shrink-0">
          <span className="text-gold text-sm font-bold">MENU</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-gold"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* --- Brand (fixed height) --- */}
        <div className="px-4 pb-4 shrink-0">
          <button
            onClick={() => go("dashboard")}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-gold/10 border border-gold/25 hover:bg-gold/20 transition"
          >
            <div className="w-10 h-10 grid place-items-center rounded-lg bg-gold/15 border border-gold/25 shrink-0">
              <Printer className="w-5 h-5 text-gold-light" />
            </div>
            <div className="text-left min-w-0">
              <div className="text-sm font-bold text-white truncate">
                Amenities Hub
              </div>
              <div className="text-[11px] text-gold truncate">
                {user?.name || "Guest"}
              </div>
            </div>
          </button>
        </div>

        {/* --- Nav (scrollable middle) --- */}
        <nav className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto px-4 pb-2">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => go(id)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition shrink-0",
                activeSection === id
                  ? "bg-gold/15 text-gold-light"
                  : "text-slate-300 hover:bg-gold/10 hover:text-gold-light",
              )}
            >
              <Icon className="w-4 h-4 text-gold shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </nav>

        {/* --- Footer (pinned, never shrinks) --- */}
        <div className="border-t border-gold/25 p-4 pt-3 space-y-1 shrink-0">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-300 hover:bg-gold/10 hover:text-gold-light transition"
          >
            {theme === "dark" ? (
              <Moon className="w-4 h-4 shrink-0" />
            ) : (
              <Sun className="w-4 h-4 shrink-0" />
            )}
            <span className="truncate">
              {theme === "dark" ? "Dark Mode" : "Light Mode"}
            </span>
          </button>

          {!user && (
            <button
              onClick={() => go("auth")}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-300 hover:bg-gold/10 hover:text-gold-light transition"
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="truncate">Sign in (optional)</span>
            </button>
          )}

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="truncate">Reset session</span>
          </button>
        </div>
      </aside>
    </>
  );
}
