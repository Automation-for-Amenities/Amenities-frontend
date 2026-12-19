// src/components/features/DashboardHome.tsx
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/hooks/useStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  CloudUpload,
  FolderOpen,
  Printer,
  Truck,
  Calculator,
  QrCode,
  Share2,
  Clock,
  Trash2,
  User,
  Loader2,
  FileText,
} from "lucide-react";

const quickCards = [
  {
    id: "print",
    title: "Print Order & Layout",
    desc: "Preview pages, set options, confirm per-file pricing.",
    icon: Printer,
  },
  {
    id: "live",
    title: "Live Order Tracking",
    desc: "Track with your pickup code or status link.",
    icon: Truck,
  },
  {
    id: "estimate",
    title: "Cost Estimator",
    desc: "Live server-computed totals.",
    icon: Calculator,
  },
  {
    id: "qr",
    title: "QR Collection Pass",
    desc: "Digital pickup pass.",
    icon: QrCode,
  },
  {
    id: "campus",
    title: "Campus File Sharing",
    desc: "Share notes with classmates.",
    icon: Share2,
  },
  {
    id: "recent",
    title: "Recent Activity",
    desc: "Your recent actions.",
    icon: Clock,
  },
];

export function DashboardHome() {
  const {
    items,
    pricing,
    uploading,
    ensureDraft,
    uploadFile,
    removeItem,
    setActiveSection,
    user,
  
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<
    { id: string; name: string; error?: string }[]
  >([]);
  const bootRef = useRef(false);

  useEffect(() => {
    if (bootRef.current) return;
    bootRef.current = true;
    ensureDraft().catch(() => {});
  }, [ensureDraft]);

  const onPick = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const picked = Array.from(files);
    const rows = picked.map((f) => ({ id: crypto.randomUUID(), name: f.name }));
    setPending((p) => [...p, ...rows]);

    for (let i = 0; i < picked.length; i++) {
      const file = picked[i];
      const row = rows[i];
      try {
        await uploadFile(file);
        setPending((p) => p.filter((r) => r.id !== row.id));
      } catch (err) {
        setPending((p) =>
          p.map((r) =>
            r.id === row.id
              ? { ...r, error: err instanceof Error ? err.message : "Failed" }
              : r,
          ),
        );
      }
    }

    if (fileInputRef.current){ 
      fileInputRef.current.value = "";
      setActiveSection("print");
    }
  };

  return (
    <div className="space-y-6">
      {/* Student banner */}
      <Card className="glass-card">
        <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl grid place-items-center bg-gold/15 border border-gold/25">
              <User className="w-6 h-6 text-gold-light" />
            </div>
            <div>
              <div className="section-eyebrow">LOGGED IN USER</div>
              <h3 className="text-lg font-bold mt-1">
                {user?.name ?? "Guest"}
              </h3>
              {/* <div className="text-xs text-muted-foreground mt-1">
                Draft: <code>{draftId ?? "creating…"}</code>
              </div> */}
            </div>
          </div>
          <Button
            className="gold-btn"
            onClick={() => setActiveSection("print")}
          >
            <Printer className="w-4 h-4 mr-2" /> Open Print Order
          </Button>
        </CardContent>
      </Card>

      {/* Vault upload (explorer input) */}
      <Card className="glass-card">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="section-eyebrow">TEMPORARY FILE VAULT</div>
              <h2 className="text-xl font-bold mt-2">
                Upload Document to Vault
              </h2>
            </div>
            <span className="text-xs px-3 py-1.5 rounded-full border border-gold/25 text-gold-light">
              {items.length} file{items.length === 1 ? "" : "s"}
              {pricing && ` • ${pricing.total} ${pricing.currency}`}
            </span>
          </div>

          <label className="block border-2 border-dashed border-gold/30 rounded-xl p-8 text-center cursor-pointer hover:border-gold/60 hover:bg-gold/5 transition">
            <CloudUpload className="w-10 h-10 mx-auto text-gold mb-3" />
            <div className="font-bold text-sm text-white">
              {uploading ? "Uploading…" : "Click to choose files"}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              or drag and drop documents here
            </div>
            <input
              id="vaultFileInput"
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => onPick(e.target.files)}
              disabled={uploading}
            />
          </label>

          {/* In-flight uploads */}
          {pending.length > 0 && (
            <div className="space-y-2">
              {pending.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10"
                >
                  <FileText className="w-4 h-4 text-gold shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">{r.name}</div>
                    {r.error ? (
                      <div className="text-[11px] text-red-300">{r.error}</div>
                    ) : (
                      <div className="text-[11px] text-muted-foreground">
                        Uploading &amp; converting…
                      </div>
                    )}
                  </div>
                  {!r.error && (
                    <Loader2 className="w-4 h-4 text-gold animate-spin" />
                  )}
                  {r.error && (
                    <button
                      onClick={() =>
                        setPending((p) => p.filter((x) => x.id !== r.id))
                      }
                      className="text-[11px] text-gold underline"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Completed items */}
          <div className="space-y-2">
            {items.length === 0 && pending.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                No files uploaded yet.
              </div>
            ) : (
              items.map((it) => (
                <div
                  key={it.item_id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10"
                >
                  <FolderOpen className="w-4 h-4 text-gold shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">
                      {it.original_filename}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {it.page_count} pages • {it.settings.paper_size} •{" "}
                      {it.settings.colour_mode} • {it.settings.copies}× • line{" "}
                      {it.line_price}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(it.item_id)}
                    disabled={uploading}
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick cards */}
      {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickCards.map(({ id, title, desc, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className="glass-card p-6 text-left hover:border-gold/60 hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 rounded-xl grid place-items-center bg-gold/15 border border-gold/25 mb-4 group-hover:bg-gold/25 transition">
              <Icon className="w-5 h-5 text-gold-light" />
            </div>
            <h3 className="font-bold text-white mb-1">{title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {desc}
            </p>
          </button>
        ))}
      </div> */}
    </div>
  );
}
