"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Clock,
  Flag,
  Folder,
  History,
  Loader2,
  Pencil,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import {
  formatDueDate,
  formatLogTimestamp,
  isTaskOverdue,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/components/dashboard/taskFormatters";
import { taskApi } from "@/lib/taskApi";
import { ApiError } from "@/types/auth";
import { Task, TaskDetail, TaskStatus } from "@/types/task";

interface TaskDetailDrawerProps {
  taskId: string | null;
  refreshVersion: number;
  isUpdatingStatus: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, nextStatus: TaskStatus) => Promise<void>;
}

const STATUS_OPTIONS: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

export function TaskDetailDrawer({
  taskId,
  refreshVersion,
  isUpdatingStatus,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}: Readonly<TaskDetailDrawerProps>) {
  const [manualRetryCount, setManualRetryCount] = useState(0);
  const [fetchState, setFetchState] = useState<{
    key: string;
    data: TaskDetail | null;
    error: string | null;
  }>({ key: "", data: null, error: null });

  const requestKey = taskId
    ? `${taskId}:${refreshVersion}:${manualRetryCount}`
    : "";

  useEffect(() => {
    if (!taskId) {
      return;
    }
    const controller = new AbortController();
    const currentKey = `${taskId}:${refreshVersion}:${manualRetryCount}`;

    taskApi
      .getDetail(taskId, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setFetchState({ key: currentKey, data: response.data, error: null });
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (!controller.signal.aborted) {
          const message =
            error instanceof ApiError
              ? error.message
              : "Gagal memuat detail tugas.";
          setFetchState((prev) => ({
            key: currentKey,
            data: prev.data?.id === taskId ? prev.data : null,
            error: message,
          }));
        }
      });

    return () => {
      controller.abort();
    };
  }, [taskId, refreshVersion, manualRetryCount]);

  useEffect(() => {
    if (!taskId) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [taskId, onClose]);

  if (!taskId) {
    return null;
  }

  const activeDetail =
    fetchState.data && fetchState.data.id === taskId ? fetchState.data : null;
  const isLoading = fetchState.key !== requestKey;
  const errorMessage = fetchState.key === requestKey ? fetchState.error : null;
  const overdue = activeDetail
    ? isTaskOverdue(activeDetail.due_date, activeDetail.status)
    : false;

  const priorityBadgeClass =
    activeDetail?.priority === "HIGH"
      ? "bg-[#C93B3B]/10 text-[#C93B3B]"
      : activeDetail?.priority === "MEDIUM"
        ? "bg-[#B86E00]/10 text-[#B86E00]"
        : "bg-[#F3F7F4] text-[#5A6E66]";

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Detail tugas dan riwayat aktivitas"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#16241F]/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="relative z-50 flex h-full w-full max-w-[440px] flex-col border-l border-[#DCE6DF] bg-[#FFFFFF] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DCE6DF] px-5 py-4">
          <h2 className="text-base font-bold text-[#16241F]">Detail Tugas</h2>
          <div className="flex items-center gap-1">
            {activeDetail && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(activeDetail)}
                  title="Edit tugas"
                  aria-label="Edit tugas"
                  className="rounded-lg p-2 text-[#5A6E66] transition-colors hover:bg-[#E3EFE9] hover:text-[#2C5E4F]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(activeDetail)}
                  title="Hapus tugas"
                  aria-label="Hapus tugas"
                  className="rounded-lg p-2 text-[#5A6E66] transition-colors hover:bg-[#C93B3B]/10 hover:text-[#C93B3B]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel detail"
              className="rounded-lg p-2 text-[#5A6E66] transition-colors hover:bg-[#F3F7F4] hover:text-[#16241F]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {isLoading && !activeDetail ? (
            <div className="space-y-4" aria-label="Memuat detail tugas">
              <div className="h-7 w-3/4 animate-pulse rounded-lg bg-[#F3F7F4]" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-[#F3F7F4]" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-[#F3F7F4]" />
              <div className="space-y-3 pt-4">
                <div className="h-4 w-1/3 animate-pulse rounded bg-[#F3F7F4]" />
                <div className="h-12 w-full animate-pulse rounded-xl bg-[#F3F7F4]" />
                <div className="h-12 w-full animate-pulse rounded-xl bg-[#F3F7F4]" />
              </div>
            </div>
          ) : errorMessage && !activeDetail ? (
            <div className="rounded-2xl border border-[#C93B3B]/30 bg-[#C93B3B]/10 p-4 text-sm text-[#C93B3B]">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="space-y-3">
                  <p className="font-medium">{errorMessage}</p>
                  <button
                    type="button"
                    onClick={() => setManualRetryCount((c) => c + 1)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#C93B3B] shadow-xs hover:bg-[#F3F7F4]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Coba Lagi</span>
                  </button>
                </div>
              </div>
            </div>
          ) : activeDetail ? (
            <div className="space-y-6">
              {/* Judul & Kontrol Status */}
              <div className="space-y-3">
                <h3
                  className={`text-lg font-bold leading-snug break-words ${
                    activeDetail.status === "DONE"
                      ? "text-[#5A6E66] line-through"
                      : "text-[#16241F]"
                  }`}
                >
                  {activeDetail.title}
                </h3>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#5A6E66]">
                      Ubah Status Cepat
                    </span>
                    {isUpdatingStatus && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2C5E4F]">
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        <span>Menyimpan...</span>
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F3F7F4] p-1">
                    {STATUS_OPTIONS.map((option) => {
                      const isActive = activeDetail.status === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={isUpdatingStatus || isActive}
                          onClick={() => {
                            void onStatusChange(activeDetail, option);
                          }}
                          className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-all disabled:cursor-default ${
                            isActive
                              ? "bg-[#2C5E4F] text-white shadow-xs"
                              : "text-[#5A6E66] hover:bg-[#FFFFFF] hover:text-[#16241F] disabled:opacity-60"
                          }`}
                        >
                          {STATUS_LABELS[option]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Atribut Tugas */}
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DCE6DF] bg-[#F3F7F4]/60 p-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#5A6E66]">Kategori</span>
                  {activeDetail.category ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3EFE9] px-2.5 py-0.5 text-xs font-semibold text-[#2C5E4F]">
                      <Folder className="h-3 w-3" aria-hidden="true" />
                      <span>{activeDetail.category.name}</span>
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-[#5A6E66]">
                      Tanpa Kategori
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#5A6E66]">Prioritas</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${priorityBadgeClass}`}
                  >
                    <Flag className="h-3 w-3" aria-hidden="true" />
                    <span>{PRIORITY_LABELS[activeDetail.priority]}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#5A6E66]">
                    Tenggat Waktu
                  </span>
                  {activeDetail.due_date ? (
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        overdue ? "text-[#C93B3B]" : "text-[#16241F]"
                      }`}
                    >
                      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{formatDueDate(activeDetail.due_date)}</span>
                      {overdue && (
                        <span className="rounded bg-[#C93B3B]/10 px-1.5 py-0.5 text-[10px] font-bold">
                          Terlambat
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-[#5A6E66]">
                      Tidak diatur
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#DCE6DF]/80 pt-2.5">
                  <span className="text-xs font-medium text-[#5A6E66]">Dibuat</span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#5A6E66]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{formatLogTimestamp(activeDetail.created_at)}</span>
                  </span>
                </div>
              </div>

              {/* Deskripsi Lengkap */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold tracking-wider text-[#5A6E66] uppercase">
                  Deskripsi
                </h4>
                <div className="rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] p-4">
                  {activeDetail.description ? (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-[#16241F]">
                      {activeDetail.description}
                    </p>
                  ) : (
                    <p className="text-sm italic text-[#5A6E66]/80">
                      Tidak ada deskripsi tambahan.
                    </p>
                  )}
                </div>
              </div>

              {/* Timeline Riwayat Aktivitas */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#5A6E66] uppercase">
                    <History className="h-3.5 w-3.5 text-[#2C5E4F]" aria-hidden="true" />
                    <span>Riwayat Aktivitas</span>
                  </h4>
                  <span className="text-xs font-medium text-[#5A6E66]">
                    {activeDetail.logs.length} catatan
                  </span>
                </div>

                {activeDetail.logs.length === 0 ? (
                  <p className="rounded-xl border border-[#DCE6DF] bg-[#F3F7F4]/50 p-3.5 text-xs text-[#5A6E66]">
                    Belum ada riwayat aktivitas.
                  </p>
                ) : (
                  <ol className="relative ml-2 space-y-4 border-l-2 border-[#DCE6DF] pl-5">
                    {activeDetail.logs.map((log, index) => {
                      const isCreated = log.action === "CREATED";
                      return (
                        <li key={log.id} className="relative">
                          <span
                            className={`absolute top-1.5 -left-[27px] h-3 w-3 rounded-full border-2 border-[#FFFFFF] ${
                              index === 0 ? "bg-[#2C5E4F]" : "bg-[#5A6E66]/60"
                            }`}
                            aria-hidden="true"
                          />
                          <div className="rounded-xl border border-[#DCE6DF] bg-[#F3F7F4]/55 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#16241F]">
                                {isCreated ? "Tugas Dibuat" : "Status Diubah"}
                              </span>
                              <time className="text-[11px] font-medium text-[#5A6E66]">
                                {formatLogTimestamp(log.created_at)}
                              </time>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                              {isCreated ? (
                                <span className="rounded-md bg-[#E3EFE9] px-2 py-0.5 text-[#2C5E4F]">
                                  {STATUS_LABELS[log.new_status]}
                                </span>
                              ) : (
                                <>
                                  {log.old_status && (
                                    <span className="rounded-md bg-[#FFFFFF] px-2 py-0.5 text-[#5A6E66] ring-1 ring-[#DCE6DF]">
                                      {STATUS_LABELS[log.old_status]}
                                    </span>
                                  )}
                                  <ArrowRight
                                    className="h-3 w-3 text-[#5A6E66]"
                                    aria-hidden="true"
                                  />
                                  <span className="rounded-md bg-[#E3EFE9] px-2 py-0.5 text-[#2C5E4F]">
                                    {STATUS_LABELS[log.new_status]}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
