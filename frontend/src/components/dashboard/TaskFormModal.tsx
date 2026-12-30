"use client";

import { FormEvent, useEffect, useState } from "react";
import { AlertCircle, ClipboardList, Loader2, X } from "lucide-react";
import { utcIsoToLocalDateTimeInput } from "@/lib/taskApi";
import { ApiError } from "@/types/auth";
import { Category } from "@/types/category";
import { Task, TaskFormPayload, TaskPriority, TaskStatus } from "@/types/task";

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  categories: Category[];
  defaultCategoryId: string | null;
  onSubmit: (payload: TaskFormPayload) => Promise<void>;
  onClose: () => void;
}

interface TaskFieldErrors {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  due_date?: string;
  category_id?: string;
}

export function TaskFormModal({
  isOpen,
  editingTask,
  categories,
  defaultCategoryId,
  onSubmit,
  onClose,
}: Readonly<TaskFormModalProps>) {
  const isEdit = editingTask !== null;

  const [title, setTitle] = useState(editingTask?.title ?? "");
  const [description, setDescription] = useState(editingTask?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(editingTask?.status ?? "TODO");
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? "MEDIUM",
  );
  const [dueDate, setDueDate] = useState(
    utcIsoToLocalDateTimeInput(editingTask?.due_date),
  );
  const [categoryId, setCategoryId] = useState<string>(
    isEdit ? (editingTask.category_id ?? "") : (defaultCategoryId ?? ""),
  );

  const [fieldErrors, setFieldErrors] = useState<TaskFieldErrors>({});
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setFieldErrors({});
    setBannerError(null);

    const cleanedTitle = title.trim();
    const localErrors: TaskFieldErrors = {};
    if (!cleanedTitle) {
      localErrors.title = "Judul tugas wajib diisi";
    } else if (cleanedTitle.length > 255) {
      localErrors.title = "Judul tugas maksimal 255 karakter";
    }
    if (description.trim().length > 5000) {
      localErrors.description = "Deskripsi maksimal 5000 karakter";
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      // Strict serialization: "" diubah menjadi null secara eksplisit
      await onSubmit({
        title: cleanedTitle,
        description: description.trim() === "" ? null : description.trim(),
        status,
        priority,
        due_date: dueDate.trim() === "" ? null : dueDate.trim(),
        category_id: categoryId === "" ? null : categoryId,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (Object.keys(error.fieldErrors).length > 0) {
          setFieldErrors({
            title: error.fieldErrors.title,
            description: error.fieldErrors.description,
            status: error.fieldErrors.status,
            priority: error.fieldErrors.priority,
            due_date: error.fieldErrors.due_date,
            category_id: error.fieldErrors.category_id,
          });
          const knownKeys = new Set([
            "title",
            "description",
            "status",
            "priority",
            "due_date",
            "category_id",
          ]);
          const hasUnknown = Object.keys(error.fieldErrors).some(
            (key) => !knownKeys.has(key),
          );
          if (hasUnknown) {
            setBannerError(error.message);
          }
        } else {
          setBannerError(error.message);
        }
      } else {
        setBannerError("Gagal menyimpan tugas. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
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

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E3EFE9] text-[#2C5E4F]">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="task-modal-title"
                className="text-base font-bold text-[#16241F]"
              >
                {isEdit ? "Edit Tugas" : "Buat Tugas Baru"}
              </h2>
              <p className="text-xs text-[#5A6E66]">
                {isEdit
                  ? "Perbarui rincian, status, atau tenggat tugas Anda."
                  : "Catat detail tugas agar mudah dipantau progresnya."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Tutup modal tugas"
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
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{bannerError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {/* Judul */}
          <div className="space-y-1.5">
            <label
              htmlFor="task-title"
              className="block text-sm font-semibold text-[#16241F]"
            >
              Judul Tugas <span className="text-[#C93B3B]">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              autoFocus
              maxLength={255}
              placeholder="Contoh: Selesaikan laporan mingguan"
              value={title}
              disabled={isSubmitting}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.title)}
              className={`w-full rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#16241F] placeholder:text-[#5A6E66]/65 focus:outline-none disabled:opacity-60 ${
                fieldErrors.title
                  ? "border-[#C93B3B] focus:border-[#C93B3B] focus:ring-2 focus:ring-[#C93B3B]/15"
                  : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
              }`}
            />
            {fieldErrors.title && (
              <p className="text-xs font-medium text-[#C93B3B]">
                {fieldErrors.title}
              </p>
            )}
          </div>

          {/* Deskripsi */}
          <div className="space-y-1.5">
            <label
              htmlFor="task-description"
              className="block text-sm font-semibold text-[#16241F]"
            >
              Deskripsi{" "}
              <span className="text-xs font-normal text-[#5A6E66]">(Opsional)</span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              maxLength={5000}
              placeholder="Tambahkan catatan atau langkah pengerjaan..."
              value={description}
              disabled={isSubmitting}
              onChange={(e) => {
                setDescription(e.target.value);
                if (fieldErrors.description) {
                  setFieldErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.description)}
              className={`w-full resize-y rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#16241F] placeholder:text-[#5A6E66]/65 focus:outline-none disabled:opacity-60 ${
                fieldErrors.description
                  ? "border-[#C93B3B] focus:border-[#C93B3B] focus:ring-2 focus:ring-[#C93B3B]/15"
                  : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
              }`}
            />
            {fieldErrors.description && (
              <p className="text-xs font-medium text-[#C93B3B]">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* Status & Prioritas */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="task-status"
                className="block text-sm font-semibold text-[#16241F]"
              >
                Status
              </label>
              <select
                id="task-status"
                value={status}
                disabled={isSubmitting}
                onChange={(e) => {
                  setStatus(e.target.value as TaskStatus);
                  if (fieldErrors.status) {
                    setFieldErrors((prev) => ({ ...prev, status: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.status)}
                className={`w-full rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#16241F] focus:outline-none disabled:opacity-60 ${
                  fieldErrors.status
                    ? "border-[#C93B3B]"
                    : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
                }`}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Selesai</option>
              </select>
              {fieldErrors.status && (
                <p className="text-xs font-medium text-[#C93B3B]">
                  {fieldErrors.status}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="task-priority"
                className="block text-sm font-semibold text-[#16241F]"
              >
                Prioritas
              </label>
              <select
                id="task-priority"
                value={priority}
                disabled={isSubmitting}
                onChange={(e) => {
                  setPriority(e.target.value as TaskPriority);
                  if (fieldErrors.priority) {
                    setFieldErrors((prev) => ({ ...prev, priority: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.priority)}
                className={`w-full rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#16241F] focus:outline-none disabled:opacity-60 ${
                  fieldErrors.priority
                    ? "border-[#C93B3B]"
                    : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
                }`}
              >
                <option value="HIGH">Tinggi (HIGH)</option>
                <option value="MEDIUM">Sedang (MEDIUM)</option>
                <option value="LOW">Rendah (LOW)</option>
              </select>
              {fieldErrors.priority && (
                <p className="text-xs font-medium text-[#C93B3B]">
                  {fieldErrors.priority}
                </p>
              )}
            </div>
          </div>

          {/* Kategori & Tenggat Waktu */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="task-category"
                className="block text-sm font-semibold text-[#16241F]"
              >
                Kategori
              </label>
              <select
                id="task-category"
                value={categoryId}
                disabled={isSubmitting}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  if (fieldErrors.category_id) {
                    setFieldErrors((prev) => ({ ...prev, category_id: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.category_id)}
                className={`w-full rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#16241F] focus:outline-none disabled:opacity-60 ${
                  fieldErrors.category_id
                    ? "border-[#C93B3B]"
                    : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
                }`}
              >
                <option value="">Tanpa Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {fieldErrors.category_id && (
                <p className="text-xs font-medium text-[#C93B3B]">
                  {fieldErrors.category_id}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="task-due-date"
                  className="block text-sm font-semibold text-[#16241F]"
                >
                  Tenggat Waktu
                </label>
                {dueDate && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setDueDate("")}
                    className="text-xs font-medium text-[#5A6E66] hover:text-[#C93B3B]"
                  >
                    Kosongkan
                  </button>
                )}
              </div>
              <input
                id="task-due-date"
                type="datetime-local"
                value={dueDate}
                disabled={isSubmitting}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (fieldErrors.due_date) {
                    setFieldErrors((prev) => ({ ...prev, due_date: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.due_date)}
                className={`w-full rounded-xl border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#16241F] focus:outline-none disabled:opacity-60 ${
                  fieldErrors.due_date
                    ? "border-[#C93B3B]"
                    : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
                }`}
              />
              {fieldErrors.due_date && (
                <p className="text-xs font-medium text-[#C93B3B]">
                  {fieldErrors.due_date}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE6DF] pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#16241F] transition-colors hover:bg-[#F3F7F4] disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2C5E4F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#224A3E] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {isSubmitting
                  ? "Menyimpan..."
                  : isEdit
                    ? "Simpan Perubahan"
                    : "Simpan Tugas"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
