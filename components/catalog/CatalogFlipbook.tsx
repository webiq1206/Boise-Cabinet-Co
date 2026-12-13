"use client";

/**
 * CatalogFlipbook - a premium, embedded digital-magazine viewer for the full
 * Boise Cabinet Co catalog PDF. Renders the live PDF with PDF.js (crisp at any
 * zoom, real page text search) and offers two reading modes:
 *   • Flip  - a two-page spread (single page on mobile) with a real page-turn
 *             animation and swipe (react-pageflip).
 *   • Scroll - a continuous vertical scroll of every page, with pinch-zoom.
 * Plus: page thumbnails, zoom controls, jump-to-page, in-catalog text search,
 * fullscreen, keyboard nav, and a PDF download fallback. Fully responsive and
 * touch-optimized.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  LayoutGrid,
  BookOpen,
  ScrollText,
  Search,
  Download,
  X,
  Loader2,
} from "lucide-react";

// PDF.js types are loaded dynamically (client-only), so we keep these loose.
type PdfDoc = any;

interface CatalogFlipbookProps {
  /** Path to the catalog PDF, served from /public. */
  pdfUrl: string;
  /** Download button target (usually the same PDF). */
  downloadUrl?: string;
}

const PAGE_RATIO = 612 / 792; // US Letter width/height ≈ 0.773 (portrait)
const MAX_ZOOM = 3;
const MIN_ZOOM = 1;

/* ------------------------------------------------------------------ */
/* PDF document loader hook                                            */
/* ------------------------------------------------------------------ */
function usePdfDocument(url: string) {
  const [pdf, setPdf] = useState<PdfDoc | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    let doc: PdfDoc | null = null;
    setStatus("loading");
    (async () => {
      try {
        // Use the pdf.js LEGACY build: the modern build requires very recent
        // browser features (e.g. Promise.withResolvers, iOS/Safari 17.4+) and
        // throws on older iPhones/Safari, leaving visitors with no catalog.
        // The legacy build ships the needed polyfills and supports much older
        // Safari/Chrome/Firefox. The worker in /public is the matching legacy
        // worker (copied from pdfjs-dist/legacy/build by build.sh on deploy).
        const pdfjs: any = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const task = pdfjs.getDocument({ url, cMapPacked: true });
        doc = await task.promise;
        if (cancelled) {
          doc.destroy();
          return;
        }
        setPdf(doc);
        setNumPages(doc.numPages);
        setStatus("ready");
      } catch (err) {
        console.error("Catalog PDF failed to load", err);
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
      if (doc) {
        try {
          doc.destroy();
        } catch {
          /* noop */
        }
      }
    };
  }, [url]);

  return { pdf, numPages, status };
}

/* ------------------------------------------------------------------ */
/* Single rendered PDF page (canvas)                                   */
/* ------------------------------------------------------------------ */
function PdfPageCanvas({
  pdf,
  pageNumber,
  renderWidth,
  active,
  className,
}: {
  pdf: PdfDoc;
  pageNumber: number;
  renderWidth: number; // device-pixel width to rasterize at (crispness)
  /**
   * Canvas-memory virtualization control.
   * - boolean: parent decides when this page holds a live canvas (flip mode -
   *   IntersectionObserver is useless there because react-pageflip stacks all
   *   pages in the same spot). When it flips to false the canvas is freed.
   * - undefined: visibility is tracked with an IntersectionObserver (scroll
   *   mode / thumbnails); canvases far outside the viewport are freed too.
   * iOS Safari has a hard total-canvas-memory budget and silently blanks
   * canvases when it is exceeded, so far-away pages MUST release memory.
   */
  active?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [ioVisible, setIoVisible] = useState(false);
  const renderedWidthRef = useRef(0);
  const shouldRender = active !== undefined ? active : ioVisible;

  useEffect(() => {
    if (active !== undefined) return; // parent-controlled; no observer needed
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setIoVisible(e.isIntersecting);
      },
      { rootMargin: "1200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [active]);

  useEffect(() => {
    if (!pdf) return;
    if (!shouldRender) {
      // Free the canvas memory (setting 0x0 releases the backing store) so the
      // total stays under mobile Safari's canvas budget; re-renders on return.
      const canvas = canvasRef.current;
      if (canvas && (canvas.width > 0 || canvas.height > 0)) {
        canvas.width = 0;
        canvas.height = 0;
      }
      renderedWidthRef.current = 0;
      return;
    }
    // Skip re-render if we already rendered at an equal-or-higher resolution.
    if (renderedWidthRef.current >= renderWidth) return;
    let cancelled = false;
    let renderTask: any = null;
    (async () => {
      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const scale = renderWidth / base.width;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) return;
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        renderTask = page.render({ canvasContext: ctx, viewport });
        await renderTask.promise;
        if (!cancelled) renderedWidthRef.current = renderWidth;
      } catch (err: any) {
        if (err?.name !== "RenderingCancelledException") {
          // eslint-disable-next-line no-console
          console.debug("page render skipped", pageNumber, err?.name);
        }
      }
    })();
    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          /* noop */
        }
      }
    };
  }, [shouldRender, pdf, pageNumber, renderWidth]);

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ aspectRatio: `${PAGE_RATIO}`, background: "#fff" }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: "100%", height: "100%", display: "block" }}
        aria-label={`Catalog page ${pageNumber}`}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main viewer                                                         */
/* ------------------------------------------------------------------ */
export function CatalogFlipbook({ pdfUrl, downloadUrl }: CatalogFlipbookProps) {
  const { pdf, numPages, status } = usePdfDocument(pdfUrl);

  const [mode, setMode] = useState<"flip" | "scroll">("scroll");
  const [page, setPage] = useState(1); // 1-indexed current page
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [thumbsOpen, setThumbsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchMsg, setSearchMsg] = useState<string | null>(null);
  const [FlipBook, setFlipBook] = useState<any>(null);
  const [flipBookFailed, setFlipBookFailed] = useState(false);
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 });
  const [isPortrait, setIsPortrait] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const flipRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const pinchRef = useRef<{ startDist: number; startZoom: number } | null>(null);

  // Load react-pageflip client-side only (avoids SSR "document" access). If it
  // fails to load (old browser, network hiccup), fall back to scroll mode
  // instead of blocking the whole viewer.
  useEffect(() => {
    if(mode!=='flip'||FlipBook)return;
    let alive = true;
    import("react-pageflip")
      .then((m) => {
        if (alive) setFlipBook(() => m.default);
      })
      .catch(() => {
        if (alive) {
          setFlipBookFailed(true);
          setMode("scroll");
        }
      });
    return () => {
      alive = false;
    };
  }, [mode,FlipBook]);

  // Track container size for responsive flip sizing.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setContainerSize({ w: rect.width, h: rect.height });
      setIsPortrait(rect.width < 720);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fullscreen change listener.
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Base page shape for react-pageflip (stretch mode fits this to the stage and
  // auto-switches to a single page on narrow screens). Cap the page height to the
  // stage so a wide desktop spread never overflows vertically.
  const flipMax = useMemo(() => {
    const h = containerSize.h || 640;
    const maxHeight = Math.max(360, Math.floor(h - 24));
    const maxWidth = Math.max(280, Math.floor(maxHeight * PAGE_RATIO));
    return { maxWidth, maxHeight };
  }, [containerSize.h]);

  // Device-pixel render width: generous on desktop so pages stay crisp at any
  // stretch size and under zoom, but capped on small screens - a phone page
  // displays at <=~420 CSS px, so rasterizing at 1500+ px only burns Safari's
  // limited canvas-memory budget without any visible gain.
  const flipRenderWidth = useMemo(() => {
    if (typeof window === "undefined") return 1140;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const small = window.innerWidth < 640;
    const cssWidth = small ? Math.min(520, window.innerWidth) : 760;
    return Math.min(small ? 1100 : 1600, Math.round(cssWidth * dpr));
  }, []);

  const scrollRenderWidth = useMemo(() => {
    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1.5;
    const base = Math.min(900, containerSize.w || 800);
    return Math.min(2000, Math.round(base * dpr * Math.max(1, zoom)));
  }, [containerSize.w, zoom]);

  /* ---- navigation helpers ---- */
  const goToPage = useCallback(
    (target: number) => {
      const clamped = Math.max(1, Math.min(numPages || 1, Math.trunc(target)));
      setPage(clamped);
      if (mode === "flip" && flipRef.current) {
        try {
          flipRef.current.pageFlip().turnToPage(clamped - 1);
        } catch {
          /* noop */
        }
      } else if (mode === "scroll") {
        pageRefs.current[clamped]?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [numPages, mode],
  );

  const nextPage = useCallback(() => {
    if (mode === "flip" && flipRef.current) {
      try {
        flipRef.current.pageFlip().flipNext();
        return;
      } catch {
        /* noop */
      }
    }
    goToPage(page + (mode === "flip" && !isPortrait ? 2 : 1));
  }, [mode, page, isPortrait, goToPage]);

  const prevPage = useCallback(() => {
    if (mode === "flip" && flipRef.current) {
      try {
        flipRef.current.pageFlip().flipPrev();
        return;
      } catch {
        /* noop */
      }
    }
    goToPage(page - (mode === "flip" && !isPortrait ? 2 : 1));
  }, [mode, page, isPortrait, goToPage]);

  // Keyboard navigation.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (searchOpen || (e.target instanceof HTMLElement && e.target.matches('input,textarea,select,[contenteditable=true]'))) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        nextPage();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prevPage();
      } else if (e.key === "Escape" && thumbsOpen) {
        setThumbsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nextPage, prevPage, searchOpen, thumbsOpen]);

  // A threshold notification can describe only the next partially visible
  // sheet. Measure the page at the reading edge instead, including on resize.
  useEffect(() => {
    if (mode !== "scroll" || !numPages) return;
    const root = scrollRef.current;
    if (!root) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const edge = root.getBoundingClientRect().top + 24;
      let lo = 1, hi = numPages;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        const sheet = pageRefs.current[mid];
        if (!sheet) return;
        if (sheet.getBoundingClientRect().bottom <= edge) lo = mid + 1;
        else hi = mid;
      }
      // On a tall phone the last sheet cannot always reach the top.
      const end = root.scrollTop > 0 && root.scrollTop + root.clientHeight >= root.scrollHeight - 1;
      setPage(end ? numPages : lo);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    root.addEventListener("scroll", schedule, { passive: true });
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    schedule();
    return () => {
      root.removeEventListener("scroll", schedule);
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [mode, numPages, zoom]);

  /* ---- zoom ---- */
  const clampZoom = (z: number) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(z.toFixed(2))));
  // Absolute set (used by pinch-to-zoom).
  const setZoomClamped = useCallback((z: number) => setZoom(clampZoom(z)), []);
  // Relative steps use a functional update so rapid successive clicks accumulate
  // correctly even within a single React batch.
  const zoomIn = useCallback(() => setZoom((z) => clampZoom(z + 0.25)), []);
  const zoomOut = useCallback(() => setZoom((z) => clampZoom(z - 0.25)), []);
  const resetZoom = useCallback(() => setZoom(1), []);

  // Pinch-to-zoom (touch) on the stage.
  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        const [a, b] = [e.touches[0], e.touches[1]];
        const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        pinchRef.current = { startDist: dist, startZoom: zoom };
      }
    },
    [zoom],
  );
  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        const [a, b] = [e.touches[0], e.touches[1]];
        const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        const ratio = dist / pinchRef.current.startDist;
        setZoomClamped(pinchRef.current.startZoom * ratio);
      }
    },
    [setZoomClamped],
  );
  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length < 2) pinchRef.current = null;
  }, []);

  /* ---- fullscreen ---- */
  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current?.parentElement ?? containerRef.current;
    if (!document.fullscreenElement) {
      el?.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  }, []);

  /* ---- search ---- */
  const runSearch = useCallback(
    async (term: string) => {
      if (!pdf || !term.trim()) {
        setSearchMsg(null);
        return;
      }
      const needle = term.trim().toLowerCase();
      setSearchMsg("Searching…");
      const start = page; // search forward from current page, wrapping
      for (let offset = 0; offset < numPages; offset++) {
        const p = ((start - 1 + offset) % numPages) + 1;
        try {
          const pageObj = await pdf.getPage(p);
          const text = await pageObj.getTextContent();
          const joined = text.items
            .map((it: any) => ("str" in it ? it.str : ""))
            .join(" ")
            .toLowerCase();
          if (joined.includes(needle)) {
            setSearchMsg(`Found on page ${p}`);
            goToPage(p);
            return;
          }
        } catch {
          /* noop */
        }
      }
      setSearchMsg(`No matches for “${term.trim()}”`);
    },
    [pdf, numPages, page, goToPage],
  );

  /* ---- render states ---- */
  // Error takes priority over loading so a failed PDF init always reaches the
  // native fallback, even while the flip library is still (or never) loading.
  if (status === "error" || (status === "ready" && !pdf)) {
    // Graceful degradation: if pdf.js can't initialize in this browser, fall
    // back to the browser's native PDF rendering in an iframe (works in all
    // desktop browsers and shows at least the document on mobile), with the
    // download link alongside - never a dead-end error box.
    return (
      <div className="overflow-hidden rounded-sm border border-border bg-card">
        <iframe
          src={`${pdfUrl}#view=FitH`}
          title="Boise Cabinet Co catalog (PDF)"
          className="block h-[70vh] min-h-[420px] w-full border-0 bg-white"
          data-testid="catalog-pdf-fallback"
        />
        <div className="flex flex-col items-center gap-3 border-t border-border p-4 text-center">
          <p className="text-sm text-muted-foreground">
            Your browser is showing the catalog with its built-in PDF viewer. For the full
            experience, you can also download the catalog.
          </p>
          {downloadUrl && (
            <a
              href={downloadUrl}
              download
              className="inline-flex items-center gap-2 rounded-sm bg-primary px-4 py-2 text-sm text-inverse-foreground"
              data-testid="link-download-catalog-fallback"
            >
              <Download className="h-4 w-4" /> Download the catalog (PDF)
            </a>
          )}
        </div>
      </div>
    );
  }

  // Still loading the PDF, or waiting on the flip library for flip mode. If the
  // flip library failed, mode has been switched to "scroll" and we render the
  // viewer without it.
  if (status === "loading" || (mode === "flip" && !FlipBook)) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-sm border border-border bg-card">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
        <p className="text-sm text-muted-foreground">Loading the catalog…</p>
      </div>
    );
  }

  const pageNumbers = Array.from({ length: numPages }, (_, i) => i + 1);

  return (
    <div data-family-bar-yield="" className="catalog-viewer overflow-hidden rounded-sm border border-border bg-catalog-canvas">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-catalog-chrome px-2 py-2 text-inverse-foreground sm:gap-2 sm:px-3">
        {/* View mode toggle */}
        <div className="flex overflow-hidden rounded-sm border border-white/15">
          {!flipBookFailed && (
            <button
              type="button"
              onClick={() => setMode("flip")}
              aria-pressed={mode === "flip"}
              className={`tap-target flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs transition-colors ${
                mode === "flip" ? "bg-accent text-white" : "text-inverse-muted hover:bg-white/5"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" /> <span className="sr-only sm:not-sr-only">Flip</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode("scroll")}
            aria-pressed={mode === "scroll"}
            className={`tap-target flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs transition-colors ${
              mode === "scroll" ? "bg-accent text-white" : "text-inverse-muted hover:bg-white/5"
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" /> <span className="sr-only sm:not-sr-only">Scroll</span>
          </button>
        </div>

        {/* Page nav */}
        <div className="flex items-center gap-1">
          <IconBtn label="Previous page" onClick={prevPage}>
            <ChevronLeft className="h-4 w-4" />
          </IconBtn>
          <div className="flex items-center gap-1 text-xs text-inverse-muted">
            <input
              type="number"
              min={1}
              max={numPages}
              value={page}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v) goToPage(v);
              }}
              className="tap-target w-11 rounded-sm border border-white/15 bg-transparent px-1.5 py-1 text-center text-inverse-foreground [appearance:textfield] focus:border-accent focus:outline-none"
              aria-label="Go to page"
              data-clarity-mask="True" />
            <span className="whitespace-nowrap">/ {numPages}</span>
          </div>
          <IconBtn label="Next page" onClick={nextPage}>
            <ChevronRight className="h-4 w-4" />
          </IconBtn>
        </div>

        <div className="mx-auto" />

        {/* Zoom */}
        <div className="flex items-center gap-1">
          <IconBtn label="Zoom out" onClick={zoomOut} disabled={zoom <= MIN_ZOOM}>
            <ZoomOut className="h-4 w-4" />
          </IconBtn>
          <button
            type="button"
            onClick={resetZoom}
            className="tap-target inline-flex items-center justify-center min-w-[3rem] rounded-sm px-1.5 py-1 text-xs text-inverse-muted hover:bg-white/5"
            aria-label={`${Math.round(zoom * 100)}% zoom - reset to 100%`}
          >
            {Math.round(zoom * 100)}%
          </button>
          <IconBtn label="Zoom in" onClick={zoomIn} disabled={zoom >= MAX_ZOOM}>
            <ZoomIn className="h-4 w-4" />
          </IconBtn>
        </div>

        {/* Tools */}
        <IconBtn
          label="Page thumbnails"
          onClick={() => setThumbsOpen((v) => !v)}
          active={thumbsOpen}
        >
          <LayoutGrid className="h-4 w-4" />
        </IconBtn>
        <IconBtn label="Search the catalog" onClick={() => setSearchOpen((v) => !v)} active={searchOpen}>
          <Search className="h-4 w-4" />
        </IconBtn>
        <IconBtn label={isFullscreen ? "Exit fullscreen" : "Fullscreen"} onClick={toggleFullscreen}>
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </IconBtn>
        {downloadUrl && (
          <a
            href={downloadUrl}
            download
            className="tap-target flex h-8 items-center gap-1.5 rounded-sm px-2 text-xs text-inverse-muted hover:bg-white/5"
            aria-label="Download catalog PDF"
          >
            <Download className="h-4 w-4" /> <span className="hidden md:inline">PDF</span>
          </a>
        )}
      </div>

      {/* Search bar */}
      {searchOpen && (
        <form aria-label="Search catalog" onSubmit={(event) => { event.preventDefault(); void runSearch(searchTerm); }} className="flex items-center gap-2 border-b border-white/10 bg-catalog-rail px-3 py-2" data-clarity-mask="True">
          <Search className="h-4 w-4 shrink-0 text-inverse-muted" />
          <input
            autoFocus
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search catalog text"
            placeholder="Search the catalog (e.g. shaker, walnut, hardware)…"
            className="tap-target min-w-0 flex-1 rounded-sm border border-white/15 bg-transparent px-2 py-1.5 text-sm text-inverse-foreground placeholder:text-inverse-muted/60 focus:border-accent focus:outline-none"
            data-clarity-mask="True" />
          <button
            type="submit"
            className="min-h-11 shrink-0 rounded-sm bg-accent px-3 py-1.5 text-xs text-accent-foreground"
          >
            Find
          </button>
          {searchMsg && <span className="hidden text-xs text-inverse-muted sm:inline">{searchMsg}</span>}
          <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="flex h-11 w-11 shrink-0 items-center justify-center">
            <X className="h-4 w-4 text-inverse-muted" />
          </button>
        </form>
      )}
      {searchOpen && searchMsg && (
        <div className="border-b border-white/10 bg-catalog-rail px-3 py-1 text-xs text-inverse-muted sm:hidden">
          {searchMsg}
        </div>
      )}

      <div className="relative flex" style={{ height: isFullscreen ? "calc(100vh - 52px)" : "min(78vh, 900px)" }}>
        {/* Thumbnail rail */}
        {thumbsOpen && (
          <div className="w-24 shrink-0 overflow-y-auto border-r border-white/10 bg-catalog-rail p-2 sm:w-28">
            <div className="flex flex-col gap-2">
              {pageNumbers.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    goToPage(n);
                  }}
                  className={`overflow-hidden rounded-sm border transition-colors ${
                    n === page ? "border-accent" : "border-white/10 hover:border-white/30"
                  }`}
                  aria-label={`Go to page ${n}`}
                  aria-current={n === page}
                >
                  <PdfPageCanvas pdf={pdf} pageNumber={n} renderWidth={150} />
                  <div className="bg-[#383837]/40 py-0.5 text-center text-[12px] text-inverse-muted">{n}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Stage */}
        <div
          ref={containerRef}
          className="relative min-w-0 flex-1 overflow-hidden"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* FLIP MODE */}
          {mode === "flip" && (
            <div className="h-full w-full overflow-auto">
              <div
                className="flex min-h-full w-full items-center justify-center p-2"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "center center",
                  transition: pinchRef.current ? "none" : "transform 0.15s ease",
                }}
              >
                <FlipBook
                  ref={flipRef}
                  width={520}
                  height={Math.round(520 / PAGE_RATIO)}
                  size="stretch"
                  minWidth={260}
                  maxWidth={flipMax.maxWidth}
                  minHeight={340}
                  maxHeight={flipMax.maxHeight}
                  drawShadow
                  maxShadowOpacity={0.4}
                  showCover={false}
                  mobileScrollSupport={false}
                  usePortrait
                  flippingTime={650}
                  startPage={page - 1}
                  autoSize
                  className="catalog-flipbook"
                  onFlip={(e: any) => setPage((e?.data ?? 0) + 1)}
                >
                  {pageNumbers.map((n) => (
                    <div key={n} className="bg-white shadow-sm" style={{ overflow: "hidden" }}>
                      <PdfPageCanvas
                        pdf={pdf}
                        pageNumber={n}
                        renderWidth={flipRenderWidth}
                        active={Math.abs(n - page) <= 4}
                      />
                    </div>
                  ))}
                </FlipBook>
              </div>
            </div>
          )}

          {/* SCROLL MODE */}
          {mode === "scroll" && (
            <div ref={scrollRef} className="h-full w-full overflow-auto bg-catalog-canvas px-2 py-4">
              <div className="mx-auto flex flex-col items-center gap-4">
                {pageNumbers.map((n) => (
                  <div
                    key={n}
                    data-page={n}
                    ref={(el) => {
                      pageRefs.current[n] = el;
                    }}
                    className="w-full bg-white shadow-lg"
                    style={{ maxWidth: `${Math.min(900, 520 * zoom)}px` }}
                  >
                    <PdfPageCanvas pdf={pdf} pageNumber={n} renderWidth={scrollRenderWidth} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar icon button                                                 */
/* ------------------------------------------------------------------ */
function IconBtn({
  children,
  label,
  onClick,
  disabled,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`tap-target flex h-8 w-8 items-center justify-center rounded-sm transition-colors disabled:opacity-30 ${
        active ? "bg-accent text-white" : "text-inverse-muted hover:bg-white/5 hover:text-inverse-foreground"
      }`}
    >
      {children}
    </button>
  );
}
