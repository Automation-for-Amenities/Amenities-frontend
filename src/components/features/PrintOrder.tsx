import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/hooks/useStore";
import { api, ApiError, DraftItem, Preset, PrintSettings } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Check, Copy, Save, ShoppingCart, Star, X } from "lucide-react";
import { FilePreview } from "./FilePreview";
import { SubmitOrderDialog } from "./SubmitOrderDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const emptySettings: PrintSettings = {
  paper_size: "A4",
  colour_mode: "bw",
  sides: "double_long_edge",
  copies: 1,
  orientation: "auto",
  page_range: "all",
  pages_per_sheet: 1,
  finishing: "none",
};

// const quickPresets: Preset[] = [
//     {
//       name: "Standard",
//       settings: emptySettings,
//       preset_id: "1"
//     },
//     {
//       name: "One-sided",
//       settings: {
//         ...emptySettings,
//         sides: "single",
//       },
//       preset_id: "2"
//     },
//     {
//       name: "Double-sided",
//       settings: {
//         ...emptySettings,
//         sides: "double_long_edge",
//       },
//       preset_id: "3"
//     },
//     {
//       name: "2-up handout",
//       settings: {
//         ...emptySettings,
//         sides: "double_long_edge",
//         pages_per_sheet: 2,
//       },
//       preset_id: "4"
//     },
//     {
//       name: "4-up handout",
//       settings: {
//         ...emptySettings,
//         sides: "double_long_edge",
//         pages_per_sheet: 4,
//       },
//       preset_id: "5"
//     },
//     {
//       name: "Colour",
//       settings: {
//         ...emptySettings,
//         colour_mode: "colour",
//         sides: "single",
//       },
//       preset_id: "6"
//     },
//     {
//       name: "Stapled booklet",
//       settings: {
//         ...emptySettings,
//         sides: "double_long_edge",
//         finishing: "staple",
//       },
//       preset_id: "7"
//     },
//   ];



function SettingsEditor({
  value,
  onChange,
}: {
  value: PrintSettings;
  onChange: (s: PrintSettings) => void;
}) {
  const set = <K extends keyof PrintSettings>(k: K, v: PrintSettings[K]) =>
    onChange({ ...value, [k]: v });

  const selectClass = "w-full h-9 bg-white/5 border-white/10 text-sm";
  const contentClass = "bg-gray-900 border-white/10 text-white";
  const itemClass = "focus:bg-white/10 focus:text-white";

  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <Label className="text-[11px]">Paper</Label>
        <Select
          value={value.paper_size}
          onValueChange={(v) => set("paper_size", v as string)}
        >
          <SelectTrigger className={selectClass}>
            <SelectValue placeholder="Select paper size" />
          </SelectTrigger>
          <SelectContent className={contentClass}>
            {["A4", "A3", "A5"].map((s) => (
              <SelectItem key={s} value={s} className={itemClass}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-[11px]">Colour</Label>
        <Select
          value={value.colour_mode}
          onValueChange={(v) =>
            set("colour_mode", v as PrintSettings["colour_mode"])
          }
        >
          <SelectTrigger className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={contentClass}>
            <SelectItem value="bw" className={itemClass}>
              Black &amp; White
            </SelectItem>
            <SelectItem value="colour" className={itemClass}>
              Colour
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-[11px]">Sides</Label>
        <Select
          value={value.sides}
          onValueChange={(v) => set("sides", v as PrintSettings["sides"])}
        >
          <SelectTrigger className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={contentClass}>
            <SelectItem value="single" className={itemClass}>
              Single
            </SelectItem>
            <SelectItem value="double_long_edge" className={itemClass}>
              Double (long edge)
            </SelectItem>
            <SelectItem value="double_short_edge" className={itemClass}>
              Double (short edge)
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-[11px]">Copies</Label>
        <Input
          type="number"
          min={1}
          max={100}
          value={value.copies}
          onChange={(e) =>
            set("copies", Math.max(1, Number(e.target.value) || 1))
          }
          className="h-9"
        />
      </div>

      <div>
        <Label className="text-[11px]">Orientation</Label>
        <Select
          value={value.orientation}
          onValueChange={(v) =>
            set("orientation", v as PrintSettings["orientation"])
          }
        >
          <SelectTrigger className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={contentClass}>
            <SelectItem value="auto" className={itemClass}>
              Auto
            </SelectItem>
            <SelectItem value="portrait" className={itemClass}>
              Portrait
            </SelectItem>
            <SelectItem value="landscape" className={itemClass}>
              Landscape
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-[11px]">Pages</Label>
        <Input
          value={value.page_range}
          onChange={(e) => set("page_range", e.target.value || "all")}
          placeholder="all or 1-3,5"
          className="h-9"
        />
      </div>

      <div>
        <Label className="text-[11px]">Per sheet</Label>
        <Select
          value={String(value.pages_per_sheet)}
          onValueChange={(v) => set("pages_per_sheet", Number(v))}
        >
          <SelectTrigger className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={contentClass}>
            {[1, 2, 4].map((n) => (
              <SelectItem key={n} value={String(n)} className={itemClass}>
                {n}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-[11px]">Finishing</Label>
        <Select
          value={value.finishing}
          onValueChange={(v) => set("finishing", v as string)}
        >
          <SelectTrigger className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={contentClass}>
            <SelectItem value="none" className={itemClass}>
              None
            </SelectItem>
            <SelectItem value="staple" className={itemClass}>
              Staple
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}



function ItemRow({ item }: { item: DraftItem }) {
  const {
    draftId,
    draftToken,
    refreshDraft,
    token,
    presets,
    applySettingsToAll,
  } = useStore();

  const [draft, setDraft] = useState<PrintSettings>(item.settings);
  
  const [busy, setBusy] = useState<"save" | "all" | "preset" | null>(null);
  const [confirmedSnapshot, setConfirmedSnapshot] = useState<{
    line_price: string;
    total: string;
    delta: string;
  } | null>(null);

  useEffect(() => {
    setDraft(item.settings);
  }, [item.settings, item.item_id]);

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(item.settings),
    [draft, item.settings],
  );

  const confirmOne = async () => {
    if (!draftId || !draftToken) return;
    setBusy("save");
    try {
      const before = Number(item.line_price);
      const res = await api.setItemSettings(
        draftId,
        draftToken,
        item.item_id,
        draft,
      );
      const after = Number(res.item.line_price);
      setConfirmedSnapshot({
        line_price: res.item.line_price,
        total: res.pricing.total,
        delta: (after - before).toFixed(2),
      });
      await refreshDraft();
      toast.success("Settings confirmed");
    } catch (err) {
      toast.error(
        err instanceof ApiError ? `${err.code}: ${err.message}` : "Save failed",
      );
    } finally {
      setBusy(null);
    }
  };

  const applyToAll = async () => {
    if (!draftId || !draftToken) return;
    setBusy("all");
    try {
      if (dirty) {
        await api.setItemSettings(draftId, draftToken, item.item_id, draft);
      }
      await applySettingsToAll(item.item_id);
    } catch (err) {
      if (err instanceof ApiError) {
        toast.error(`${err.code}: ${err.message}`);
      }
    } finally {
      setBusy(null);
    }
  };

  const applyPreset = async (presetId: string) => {
    if (!presetId || !draftId || !draftToken) return;
    setBusy("preset");
    try {
      await api.applyPreset(draftId, presetId, [item.item_id]);
      await refreshDraft();
      toast.success("Preset applied");
    } catch (err) {
      toast.error(
        err instanceof ApiError ? `${err.code}: ${err.message}` : "Preset apply failed",
      );
    } finally {
      setBusy(null);
    }
  };

  function firstPageOf(range: string): number {
    if (!range || range === "all") return 1;
    const first = range.split(",")[0].trim();
    const n = parseInt(first.split("-")[0], 10);
    return Number.isFinite(n) && n > 0 ? n : 1;
  }

  return (
    <Card className="glass-card">
      <CardContent className="p-5">
        {/* header — filename + line price */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <div className="font-bold text-sm truncate">
              {item.original_filename}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {item.page_count} pages ({item.page_count_source}) ·{" "}
              {item.overridden ? "overridden" : "using defaults"}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] section-eyebrow">LINE PRICE</div>
            <div className="text-lg font-extrabold text-gold-light">
              {item.line_price}
            </div>
          </div>
        </div>

        {/* NEW: two-column layout with live preview */}
        <div className="grid grid-cols-1 md:grid-cols-[420px,1fr] gap-4">
          <div className="space-y-2">
            <div className="text-[10px] section-eyebrow">PREVIEW</div>
            <FilePreview
              item={item}
              orientation={draft.orientation}
              pageToShow={firstPageOf(draft.page_range)}
            />
            <div className="text-[11px] text-muted-foreground text-center">
              {draft.orientation === "auto"
                ? "Auto orientation"
                : draft.orientation}{" "}
              · {draft.paper_size} ·{" "}
              {draft.colour_mode === "bw" ? "B&W" : "Colour"}
            </div>
          </div>

          <div className="space-y-4">
            <SettingsEditor value={draft} onChange={setDraft} />

            <div>
              <Label className="text-[11px]">Quick presets</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {/* {presets != undefined && presets?.map((preset) => (
                  <Button
                    key={preset.name}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => setDraft(preset.settings)}
                  >
                    {preset.name}
                  </Button>
                ))} */}
              </div>
            </div>

            {token && presets.length > 0 && (
              <div>
                <Label className="text-[11px] flex items-center gap-1">
                  <Star className="w-3 h-3 text-gold" /> Apply a saved preset
                </Label>
                <select
                  className="w-full h-9 rounded-md bg-white/5 border border-white/10 px-2 text-sm"
                  defaultValue=""
                  onChange={(e) => applyPreset(e.target.value)}
                >
                  <option value="" disabled>
                    Select preset…
                  </option>
                  {presets?.map((p) => (
                    <option key={p.preset_id} value={p.preset_id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                onClick={confirmOne}
                disabled={!dirty || busy !== null}
                className="gold-btn"
              >
                <Check className="w-4 h-4 mr-1" />
                {busy === "save" ? "Confirming…" : "Confirm settings"}
              </Button>
              <Button
                onClick={applyToAll}
                disabled={busy !== null}
                className="outline-btn"
              >
                <Copy className="w-4 h-4 mr-1" />
                {busy === "all" ? "Applying…" : "Apply to all files"}
              </Button>
            </div>

            {confirmedSnapshot && (
              <div className="text-xs p-2 rounded-md border border-gold/25 bg-gold/5 flex flex-wrap gap-3">
                <span>
                  Line:{" "}
                  <strong className="text-gold-light">
                    {confirmedSnapshot.line_price}
                  </strong>
                </span>
                <span>
                  Order total:{" "}
                  <strong className="text-gold-light">
                    {confirmedSnapshot.total}
                  </strong>
                </span>
                {Number(confirmedSnapshot.delta) !== 0 && (
                  <span
                    className={
                      Number(confirmedSnapshot.delta) > 0
                        ? "text-red-300"
                        : "text-emerald-300"
                    }
                  >
                    {Number(confirmedSnapshot.delta) > 0 ? "+" : "−"}
                    {Math.abs(Number(confirmedSnapshot.delta)).toFixed(2)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function PrintOrder() {
  const {
    isAuthenticated,
    items,
    pricing,
    defaultSettings,
    draftId,
    token,
    presets,
    loadPresets,
    setActiveSection,
    refreshDraft,
    submitDraft,
  } = useStore();

  useEffect(() => {
    // logged-in → show preset selector
    if (token) loadPresets().catch(() => {});
    // ensure latest server state when entering the view
    refreshDraft().catch(() => {});
  }, [token, loadPresets, refreshDraft]);

  const handleSubmit = async () => {
     try{
        const res = await submitDraft({});
        toast.success("Order placed", {
          description: `Pickup code: ${res.pickup_code}`,
          duration: 10000,
        });
        setActiveSection("qr");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Could not submit order",
        );
      } finally {
      }
    };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="section-eyebrow">PRINTING SERVICE</div>
          <h2 className="text-2xl text-white font-bold">
            Print Order &amp; Layout
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {pricing && (
            <div className="text-right">
              <div className="text-[10px] section-eyebrow">ORDER TOTAL</div>
              <div className="text-xl font-extrabold text-gold-light">
                {pricing.total} {pricing.currency}
              </div>
            </div>
          )}
          <Button
            className="outline-btn"
            onClick={() => setActiveSection("dashboard")}
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Dashboard
          </Button>
        </div>
      </div>
      {items.length === 0 && (
        <div className="glass-card p-8 text-center text-muted-foreground">
          <X className="w-8 h-8 mx-auto mb-3 opacity-50" />
          No files in this draft. Upload from the Dashboard first.
        </div>
      )}
      <div className="space-y-4">
        {items.map((it) => (
          <ItemRow key={it.item_id} item={it} />
        ))}
      </div>
      {/* Global "Apply defaults to all" + preset apply-to-all */}
      {items.length > 0 && (
        <div className="glass-card p-5 flex flex-wrap items-center gap-3">
          {defaultSettings && (
            <Button
              className="outline-btn"
              onClick={async () => {
                if (!draftId || !useStoreDraftToken()) return;
                // Note: token read via context in real usage
              }}
            >
              <Save className="w-4 h-4 mr-1" /> Reset all to defaults
            </Button>
          )}
          {items.length > 0 && token && presets.length > 0 && (
            <div className="glass-card flex flex-wrap items-center gap-3">
              <PresetApplyAll presets={presets} />
            </div>
          )}
        </div>
      )}
      {isAuthenticated ?
      <Button
        className="gold-btn disabled:cursor-not-allowed disabled:opacity-50"
        disabled={items.length === 0}
        title={items.length === 0 ? "Add a file first" : "Submit order"}
        onClick={()=>{
          handleSubmit();
        }}
      >
        <ShoppingCart className="w-4 h-4 mr-2" /> Place order
        {pricing && ` • ${pricing.total} ${pricing.currency}`}
      </Button>
      : <><SubmitOrderDialog /></>}
    </div>
  );
}

/* Small helper — apply preset to ALL items (H-09 with apply_to=all) */
function PresetApplyAll({
  presets,
}: {
  presets: Preset[];
}) {
  const { draftId,items, token, refreshDraft } = useStore();
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <select
        className="h-9 rounded-md border border-white/10 px-2 text-sm"
        defaultValue=""
        onChange={async (e) => {
          const presetId = e.target.value;
          if (!presetId || !draftId || !token) return;
          setBusy(true);
          try {
            const res = await api.applyPreset(draftId, presetId, items.map((i) => i.item_id));
            await refreshDraft();
            toast.success("Preset applied to all files", {
              description: `Total ${res.pricing.total} ${res.pricing.currency}`,
            });
          } catch (err) {
            toast.error(
              err instanceof ApiError ? err.message : "Preset apply failed",
            );
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
        disabled={busy}
      >
        <option value="" disabled>
          Apply preset to ALL files…
        </option>
        {presets?.map((p) => (
          <option key={p.preset_id} value={p.preset_id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}

// placeholder to keep the empty guard readable — not actually used
function useStoreDraftToken() {
  return true;
}
