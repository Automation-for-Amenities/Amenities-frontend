// src/components/features/FilePreview.tsx
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/hooks/useStore";
import { api, ApiError, DraftItem } from "@/lib/api";
import { Loader2, FileText, Download } from "lucide-react";

/* pdfjs-dist — install with:  npm i pdfjs-dist
   The worker is bundled by Vite if you import the `?url` variant. */
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?worker&url";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

type Props = {
  item: DraftItem;
  orientation: "auto" | "portrait" | "landscape";
  pageToShow?: number; // defaults to 1
};

export function FilePreview({ item, orientation, pageToShow = 1 }: Props) {
  const { draftId, draftToken } = useStore();
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [kind, setKind] = useState<"pdf" | "image" | "other" | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  /* ---- 1. Fetch bytes once per item ---- */
  useEffect(() => {
    if (!draftId || !draftToken) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .draftFile(draftId, draftToken, item.item_id)
      .then((blob) => {
        if (cancelled) return;
        const name = item.original_filename.toLowerCase();
        const nextUrl = URL.createObjectURL(blob);
        setBlobUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        if (name.endsWith(".pdf") || blob.type === "application/pdf") {
          setKind("pdf");
        } else if (blob.type.startsWith("image/")) {
          setKind("image");
        } else {
          setKind("other");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Preview unavailable");
        setKind("other");
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [draftId, draftToken, item.item_id, item.original_filename]);

  /* ---- 2. Render PDF page whenever orientation changes ---- */
  useEffect(() => {
    if (kind !== "pdf" || !blobUrl || !canvasRef.current) return;
    let cancelled = false;

    (async () => {
      try {
        // Load or reuse the document
        if (!pdfDocRef.current) {
          pdfDocRef.current = await pdfjsLib.getDocument({ url: blobUrl }).promise;
        }
        const pdf = pdfDocRef.current;
        const page = await pdf.getPage(Math.min(pageToShow, pdf.numPages));
        if (cancelled || !canvasRef.current) return;

        // Base viewport at scale 1, then decide display scale
        const base = page.getViewport({ scale: 1, rotation: 0 });
        const isLandscapePage = base.width > base.height;

        // Apply rotation: PDF is drawn at "natural" orientation;
        // we rotate the *canvas* if the user picked a different orientation.
        const desiredLandscape =
          orientation === "landscape" ||
          (orientation === "auto" && isLandscapePage);
        const rotation = desiredLandscape ? 90 : 0;
        const viewport = page.getViewport({ scale: 1, rotation });

        // Fit into ~400 px wide preview card
        const scale = 400 / viewport.width;
        const finalViewport = page.getViewport({ scale, rotation });

        const canvas = canvasRef.current;
        canvas.width = finalViewport.width;
        canvas.height = finalViewport.height;
        const ctx = canvas.getContext("2d")!;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        await page.render({
          canvas,
          canvasContext: ctx,
          viewport: finalViewport,
        }).promise;
      } catch {
        if (!cancelled) setError("Could not render PDF");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [kind, blobUrl, orientation, pageToShow]);

  /* ---- 3. Cleanup blob + pdf on unmount ---- */
  useEffect(
    () => () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      void pdfDocRef.current?.cleanup();
    },
    [blobUrl],
  );

  /* ---- 4. Render ---- */
  const shell =
    "rounded-lg border border-white/10 bg-white/5 flex items-center justify-center overflow-hidden";

  if (loading) {
    return (
      <div className={`${shell} h-[220px]`}>
        <Loader2 className="w-6 h-6 text-gold animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${shell} h-[220px] flex-col gap-2 text-center px-4`}>
        <FileText className="w-8 h-8 text-gold/60" />
        <div className="text-xs text-muted-foreground">{error}</div>
      </div>
    );
  }

  if (kind === "image" && blobUrl) {
    return (
      <div className={shell}>
        <img
          src={blobUrl}
          alt={item.original_filename}
          className="max-h-[260px] w-auto"
          style={{
            transform:
              orientation === "landscape" ? "rotate(90deg)" : undefined,
          }}
        />
      </div>
    );
  }

  if (kind === "pdf") {
    return (
      <div className={shell}>
        <canvas ref={canvasRef} className="max-w-full h-auto" />
      </div>
    );
  }

  // DOC / DOCX / PPTX / unknown
  return (
    <div className={`${shell} h-[220px] flex-col gap-3 text-center px-4`}>
      <FileText className="w-10 h-10 text-gold/60" />
      <div className="text-sm font-semibold text-white truncate max-w-[80%]">
        {item.original_filename}
      </div>
      <div className="text-xs text-muted-foreground">
        {item.page_count} page{item.page_count === 1 ? "" : "s"} · preview not
        available
      </div>
      {blobUrl && (
        <a
          href={blobUrl}
          download={item.original_filename}
          className="text-xs text-gold underline flex items-center gap-1"
        >
          <Download className="w-3 h-3" /> Download to view
        </a>
      )}
    </div>
  );
}
