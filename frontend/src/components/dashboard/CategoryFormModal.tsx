"use client";

import { FormEvent, useEffect, useState } from "react";
import { AlertCircle, Loader2, Tag, X } from "lucide-react";
import { ApiError } from "@/types/auth";
import { Category } from "@/types/category";

interface CategoryFormModalProps {
  isOpen: boolean;
  editingCategory: Category | null;
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
}

export function CategoryFormModal({
  isOpen,
  editingCategory,
  onSubmit,
  onClose,
}: Readonly<CategoryFormModalProps>) {
  const [name, setName] = useState(editingCategory?.name ?? "");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setFieldError(null);
    setBannerError(null);

    const cleaned = name.trim();
    if (!cleaned) {
      setFieldError("Nama kategori wajib diisi");
      return;
    }
    if (cleaned.length > 100) {
      setFieldError("Nama kategori maksimal 100 karakter");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(cleaned);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.name) {
          setFieldError(error.fieldErrors.name);
        } else if (error.status === 409) {
          setFieldError(error.message || "Nama kategori sudah digunakan");
        } else {
          setBannerError(error.message);
        }
      } else {
        setBannerError("Gagal menyimpan kategori. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const isEdit = editingCategory !== null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#16241F]/45 backdrop-blur-[1px]"
        onClick={() => {
          if (!isSubmitting) {
            onClose();
          }
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E3EFE9] text-[#2C5E4F]">
              <Tag className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="category-modal-title"
                className="text-base font-bold text-[#16241F]"
              >
                {isEdit ? "Ubah Nama Kategori" : "Tambah Kategori Baru"}
              </h2>
              <p className="text-xs text-[#5A6E66]">
                {isEdit
                  ? "Perbarui nama kategori yang dipilih."
                  : "Kelompokkan tugas berdasarkan konteks aktivitas."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Tutup modal kategori"
            className="rounded-lg p-1.5 text-[#5A6E66] transition-colors hover:bg-[#F3F7F4] hover:text-[#16241F] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {bannerError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#C93B3B]/30 bg-[#C93B3B]/10 px-3.5 py-2.5 text-xs font-medium text-[#C93B3B]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{bannerError}</span>
          </div>
        )}

        <form onSubmit={handleFormSubmit} noValidate className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="category-name-input"
              className="block text-sm font-semibold text-[#16241F]"
            >
              Nama Kategori
            </label>
            <input
              id="category-name-input"
              type="text"
              autoFocus
              maxLength={100}
              placeholder="Contoh: Kuliah, Pekerjaan, Pribadi"
              value={name}
              disabled={isSubmitting}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldError) {
                  setFieldError(null);
                }
              }}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? "category-name-error" : undefined}
              className={`w-full rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#16241F] placeholder:text-[#5A6E66]/65 transition-colors focus:outline-none disabled:opacity-60 ${
                fieldError
                  ? "border-[#C93B3B] focus:border-[#C93B3B] focus:ring-2 focus:ring-[#C93B3B]/15"
                  : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
              }`}
            />
            {fieldError && (
              <p
                id="category-name-error"
                className="text-xs font-medium text-[#C93B3B]"
              >
                {fieldError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#16241F] transition-colors hover:bg-[#F3F7F4] disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2C5E4F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#224A3E] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {isSubmitting
                  ? "Menyimpan..."
                  : isEdit
                    ? "Simpan Perubahan"
                    : "Tambah Kategori"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
