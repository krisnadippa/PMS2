"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { FileText, Printer, X } from "lucide-react";

interface PdfPreviewOptions {
  title: string;
  subtitle?: string;
  html: string;
}

interface PdfPreviewApi {
  openPdfPreview: (opts: PdfPreviewOptions) => void;
}

const PdfPreviewContext = createContext<PdfPreviewApi | null>(null);

export function PdfPreviewProvider({ children }: { children: React.ReactNode }) {
  const [preview, setPreview] = useState<PdfPreviewOptions | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const openPdfPreview = useCallback((opts: PdfPreviewOptions) => {
    setPreview(opts);
  }, []);

  const handlePrint = () => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.focus();
    win.print();
  };

  return (
    <PdfPreviewContext.Provider value={{ openPdfPreview }}>
      {children}
      {preview && (
        <div
          className="fixed inset-0 z-[95] flex flex-col bg-slate-900/70 p-3 sm:p-6"
          onClick={() => setPreview(null)}
        >
          <div
            className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[#D49700]">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-slate-900">
                    {preview.title}
                  </h3>
                  <p className="truncate text-[11px] text-slate-500">
                    {preview.subtitle || "Pratinjau Dokumen A4 — Klik Cetak / Simpan PDF untuk mengunduh"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#E0A312]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Cetak / Simpan PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                  aria-label="Tutup pratinjau"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* A4 Preview Canvas */}
            <div className="flex-1 overflow-auto bg-slate-200/80 p-4 sm:p-6">
              <div className="mx-auto min-h-full max-w-[820px] overflow-hidden rounded-lg border border-slate-300 bg-white">
                <iframe
                  ref={iframeRef}
                  title={preview.title}
                  srcDoc={preview.html}
                  className="h-[75vh] w-full border-0 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </PdfPreviewContext.Provider>
  );
}

export function usePdfPreview() {
  const ctx = useContext(PdfPreviewContext);
  if (!ctx) throw new Error("usePdfPreview must be used within a PdfPreviewProvider");
  return ctx;
}
