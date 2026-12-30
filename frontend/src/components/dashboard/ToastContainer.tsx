"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

export interface ToastItem {
  id: string;
  message: string;
  variant: "success" | "error" | "warning";
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({
  toasts,
  onDismiss,
}: Readonly<ToastContainerProps>) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-auto sm:max-w-md"
    >
      {toasts.map((toast) => {
        const styles =
          toast.variant === "success"
            ? "border-[#2C5E4F]/30 bg-[#FFFFFF] text-[#16241F]"
            : toast.variant === "warning"
              ? "border-[#B86E00]/35 bg-[#FFFFFF] text-[#16241F]"
              : "border-[#C93B3B]/35 bg-[#FFFFFF] text-[#16241F]";

        const iconColor =
          toast.variant === "success"
            ? "text-[#2C5E4F]"
            : toast.variant === "warning"
              ? "text-[#B86E00]"
              : "text-[#C93B3B]";

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-md ${styles}`}
          >
            {toast.variant === "success" ? (
              <CheckCircle2
                className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`}
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`}
                aria-hidden="true"
              />
            )}
            <p className="min-w-0 flex-1 break-words text-sm leading-snug font-medium">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="shrink-0 rounded-lg p-1 text-[#5A6E66] transition-colors hover:bg-[#F3F7F4] hover:text-[#16241F]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
