"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Download,
  BookOpen,
  FileWarning,
  Layers,
} from "lucide-react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { PRESENTATION_INFO, SLIDE_CHAPTERS } from "@/data/presentationData";

interface SlideViewerTabProps {
  currentSlide: number;
  onSlideChange: (slide: number) => void;
}

export default function SlideViewerTab({
  currentSlide,
  onSlideChange,
}: SlideViewerTabProps) {
  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState<number>(
    PRESENTATION_INFO.totalSlides
  );
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(true);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Load PDF document once
  useEffect(() => {
    let isCancelled = false;

    async function loadPdf() {
      setIsLoadingPdf(true);
      setPdfError(null);
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjs.getDocument({
          url: PRESENTATION_INFO.pdfPath,
        });
        const doc = await loadingTask.promise;

        if (!isCancelled) {
          setPdfDoc(doc);
          setTotalPages(doc.numPages);
          setIsLoadingPdf(false);
        }
      } catch (err) {
        console.warn("PDF tidak dapat dimuat:", err);
        if (!isCancelled) {
          setPdfError(
            "File /ISBD_2.pdf belum ditemukan di folder public/. Letakkan file ISBD_2.pdf ke dalam folder public/ untuk menampilkan slide secara interaktif."
          );
          setIsLoadingPdf(false);
        }
      }
    }

    loadPdf();
    return () => {
      isCancelled = true;
    };
  }, []);

  // Render current page onto canvas
  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current || !viewerContainerRef.current) return;

    const safePage = Math.min(Math.max(1, currentSlide), pdfDoc.numPages);

    try {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      const page = await pdfDoc.getPage(safePage);
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      if (!context) return;

      const containerWidth = viewerContainerRef.current.clientWidth - 24;
      const unscaledViewport = page.getViewport({ scale: 1 });
      const targetWidth = Math.max(containerWidth, 300);
      const scale = targetWidth / unscaledViewport.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const viewport = page.getViewport({ scale: scale * dpr });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
      canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;

      const task = page.render({
        canvasContext: context,
        canvas,
        viewport,
      });
      renderTaskRef.current = task;
      await task.promise;
    } catch (err) {
      if (
        err &&
        typeof err === "object" &&
        "name" in err &&
        err.name === "RenderingCancelledException"
      ) {
        return;
      }
      console.error("Error rendering PDF page:", err);
    }
  }, [pdfDoc, currentSlide]);

  useEffect(() => {
    renderPage();
  }, [renderPage]);

  // Re-render on window resize or fullscreen change
  useEffect(() => {
    const handleResize = () => {
      renderPage();
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      setTimeout(() => renderPage(), 100);
    };

    window.addEventListener("resize", handleResize);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [renderPage]);

  const safeSlide = Math.min(Math.max(1, currentSlide), totalPages);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        onSlideChange(Math.max(1, safeSlide - 1));
      } else if (e.key === "ArrowRight") {
        onSlideChange(Math.min(totalPages, safeSlide + 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [safeSlide, totalPages, onSlideChange]);

  const toggleFullscreen = async () => {
    if (!viewerContainerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await viewerContainerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Fullscreen gagal:", err);
    }
  };

  const activeChapter =
    SLIDE_CHAPTERS.find(
      (ch) => safeSlide >= ch.startSlide && safeSlide <= ch.endSlide
    ) || SLIDE_CHAPTERS[0];

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 animate-fade-in">
      {/* Left/Main Column: PDF Slide Viewer */}
      <div className="lg:col-span-8 space-y-4">
        <div
          ref={viewerContainerRef}
          className={`flex flex-col rounded-2xl border border-slate-700/60 bg-[#1E293B] p-3 sm:p-4 ${
            isFullscreen ? "h-screen justify-between bg-[#0F172A]" : ""
          }`}
        >
          {/* Top Bar Controls */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 pb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 border border-sky-500/30 px-2.5 py-1 text-xs font-semibold text-sky-300">
                <Layers className="h-3.5 w-3.5" />
                Slide {safeSlide} dari {totalPages}
              </span>
              <span className="hidden text-xs text-slate-400 sm:inline">
                • {activeChapter.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white cursor-pointer"
                title={isFullscreen ? "Keluar Fullscreen" : "Mode Fullscreen"}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">
                  {isFullscreen ? "Keluar" : "Fullscreen"}
                </span>
              </button>

              <a
                href={PRESENTATION_INFO.pdfPath}
                download="ISBD_2.pdf"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/20 border border-indigo-500/40 px-3 py-1.5 text-xs font-medium text-indigo-300 transition hover:bg-indigo-500/30"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Materi (PDF)</span>
              </a>
            </div>
          </div>

          {/* Canvas Area / Fallback */}
          <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl bg-[#0F172A] p-2 sm:min-h-[420px]">
            {isLoadingPdf ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
                <p className="text-xs text-slate-400 sm:text-sm">
                  Memuat slide presentasi ISBD_2.pdf...
                </p>
              </div>
            ) : pdfError ? (
              <div className="max-w-lg space-y-4 p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
                  <FileWarning className="h-6 w-6" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-white">
                    Pratinjau PDF Belum Tersedia
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {pdfError}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-700/70 bg-[#1E293B] p-4 text-left">
                  <p className="text-xs font-semibold text-sky-400">
                    Ringkasan Bab Aktif (Slide {activeChapter.startSlide}–
                    {activeChapter.endSlide}):
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {activeChapter.title}
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-300">
                    {activeChapter.highlights.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                className="mx-auto max-h-[75vh] rounded-lg shadow-xl"
              />
            )}
          </div>

          {/* Bottom Navigation Controls */}
          <div className="mt-3 flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={safeSlide <= 1}
              onClick={() => onSlideChange(Math.max(1, safeSlide - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-500/50 hover:text-sky-300 disabled:opacity-40 sm:text-sm cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Slide Sebelumnya</span>
            </button>

            <div className="hidden items-center gap-1.5 sm:flex">
              <span className="text-xs text-slate-400">Lompat ke slide:</span>
              <input
                type="number"
                min={1}
                max={totalPages}
                value={safeSlide}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) {
                    onSlideChange(Math.min(Math.max(1, val), totalPages));
                  }
                }}
                className="w-16 rounded-lg border border-slate-700 bg-[#0F172A] px-2 py-1 text-center font-mono text-xs text-white outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="button"
              disabled={safeSlide >= totalPages}
              onClick={() =>
                onSlideChange(Math.min(totalPages, safeSlide + 1))
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-sky-500/15 transition hover:from-sky-400 hover:to-indigo-400 disabled:opacity-40 sm:text-sm cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Slide Selanjutnya</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Active Chapter Summary Card */}
        <div className="rounded-2xl border border-slate-700/60 bg-[#1E293B] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
            <BookOpen className="h-4 w-4" />
            <span>
              Ringkasan Bab (Slide {activeChapter.startSlide}–
              {activeChapter.endSlide})
            </span>
          </div>
          <h3 className="mt-1.5 text-base font-bold text-white sm:text-lg">
            {activeChapter.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
            {activeChapter.summary}
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {activeChapter.highlights.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-xl border border-slate-700/50 bg-[#0F172A]/60 px-3 py-2 text-xs text-slate-200"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right/Bottom Column: Daftar Isi & Lompat Cepat Bab */}
      <aside className="lg:col-span-4">
        <div className="sticky top-36 rounded-2xl border border-slate-700/60 bg-[#1E293B] p-4 sm:p-5">
          <h2 className="text-sm font-bold text-white sm:text-base">
            Daftar Isi &amp; Lompat Cepat Bab
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Klik bab di bawah untuk langsung membuka slide terkait.
          </p>

          <div className="mt-4 space-y-2.5">
            {SLIDE_CHAPTERS.map((chapter) => {
              const isCurrent =
                safeSlide >= chapter.startSlide &&
                safeSlide <= chapter.endSlide;

              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onSlideChange(chapter.startSlide)}
                  className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    isCurrent
                      ? "border-sky-500/50 bg-sky-500/10 shadow-sm"
                      : "border-slate-700/60 bg-[#0F172A]/60 hover:border-slate-600 hover:bg-[#0F172A]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        isCurrent
                          ? "bg-sky-500/20 text-sky-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      Slide {chapter.startSlide}–{chapter.endSlide}
                    </span>
                    {isCurrent && (
                      <span className="text-[11px] font-medium text-sky-400">
                        Sedang dibuka
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1.5 text-xs font-semibold leading-snug sm:text-sm ${
                      isCurrent ? "text-white" : "text-slate-200"
                    }`}
                  >
                    {chapter.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </section>
  );
}
