"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { AlertTriangle, CheckCircle2, Info, Trash2, XCircle } from "lucide-react";

export type DialogVariant = "danger" | "primary" | "info" | "error" | "success";

interface DialogOptions {
  title: string;
  message?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
}

interface DialogState extends DialogOptions {
  kind: "confirm" | "notify";
}

interface DialogApi {
  /** Modal konfirmasi (Batal / Ya). Resolve true jika dikonfirmasi. */
  confirm: (opts: DialogOptions) => Promise<boolean>;
  /** Modal pemberitahuan / validasi (satu tombol OK). */
  notify: (opts: DialogOptions) => Promise<void>;
}

const DialogContext = createContext<DialogApi | null>(null);

const ICON_STYLE: Record<DialogVariant, string> = {
  danger: "bg-red-50 text-red-600",
  primary: "bg-amber-50 text-[#D49700]",
  info: "bg-blue-50 text-blue-600",
  error: "bg-red-50 text-red-600",
  success: "bg-emerald-50 text-emerald-600",
};

const BUTTON_STYLE: Record<DialogVariant, string> = {
  danger: "bg-red-600 hover:bg-red-700 text-white",
  primary: "bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B]",
  info: "bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B]",
  error: "bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B]",
  success: "bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B]",
};

function VariantIcon({ variant }: { variant: DialogVariant }) {
  const cls = "h-5 w-5";
  if (variant === "danger") return <Trash2 className={cls} />;
  if (variant === "error") return <XCircle className={cls} />;
  if (variant === "success") return <CheckCircle2 className={cls} />;
  if (variant === "info") return <Info className={cls} />;
  return <AlertTriangle className={cls} />;
}

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const open = useCallback((state: DialogState) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setDialog(state);
    });
  }, []);

  const confirm = useCallback(
    (opts: DialogOptions) => open({ variant: "primary", ...opts, kind: "confirm" }),
    [open]
  );

  const notify = useCallback(
    async (opts: DialogOptions) => {
      await open({ variant: "error", ...opts, kind: "notify" });
    },
    [open]
  );

  const close = (result: boolean) => {
    resolverRef.current?.(result);
    resolverRef.current = null;
    setDialog(null);
  };

  const variant = dialog?.variant ?? "primary";

  return (
    <DialogContext.Provider value={{ confirm, notify }}>
      {children}
      {dialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => close(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${ICON_STYLE[variant]}`}
              >
                <VariantIcon variant={variant} />
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900">{dialog.title}</h3>
                {dialog.message && (
                  <div className="mt-1 text-sm leading-relaxed text-slate-600">
                    {dialog.message}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              {dialog.kind === "confirm" && (
                <button
                  type="button"
                  onClick={() => close(false)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {dialog.cancelText || "Batal"}
                </button>
              )}
              <button
                type="button"
                autoFocus
                onClick={() => close(true)}
                className={`h-9 rounded-lg px-4 text-xs font-semibold ${BUTTON_STYLE[variant]}`}
              >
                {dialog.confirmText || (dialog.kind === "confirm" ? "Ya, Lanjutkan" : "OK, Mengerti")}
              </button>
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error("useDialog must be used within a DialogProvider");
  return ctx;
}
