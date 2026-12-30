"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Plus,
  RefreshCw,
  RotateCcw,
  SearchX,
} from "lucide-react";
import { TaskCard } from "@/components/dashboard/TaskCard";
import { PaginationMeta, Task, TaskStatus } from "@/types/task";

interface TaskListSectionProps {
  tasks: Task[];
  meta: PaginationMeta;
  isLoading: boolean;
  errorMessage: string | null;
  hasActiveFilters: boolean;
  updatingStatusTaskId: string | null;
  onRetry: () => void;
  onResetFilters: () => void;
  onOpenCreateTask: () => void;
  onSelectTask: (task: Task) => void;
  onQuickStatusToggle: (task: Task, nextStatus: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onPageChange: (nextPage: number) => void;
}

export function TaskListSection({
  tasks,
  meta,
  isLoading,
  errorMessage,
  hasActiveFilters,
  updatingStatusTaskId,
  onRetry,
  onResetFilters,
  onOpenCreateTask,
  onSelectTask,
  onQuickStatusToggle,
  onEditTask,
  onDeleteTask,
  onPageChange,
}: Readonly<TaskListSectionProps>) {
  if (errorMessage) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#C93B3B]/30 bg-[#FFFFFF] p-6 shadow-xs sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C93B3B]/10 text-[#C93B3B]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#16241F]">
              Gagal Memuat Daftar Tugas
            </h3>
            <p className="mt-0.5 text-sm text-[#5A6E66]">{errorMessage}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2C5E4F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#224A3E]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3" aria-label="Memuat daftar tugas">
        {[1, 2, 3, 4].map((skeleton) => (
          <div
            key={skeleton}
            className="flex items-start gap-3.5 rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] p-4"
          >
            <div className="mt-0.5 h-6 w-6 shrink-0 animate-pulse rounded-full bg-[#E3EFE9]" />
            <div className="flex-1 space-y-2.5">
              <div className="h-4 w-2/3 animate-pulse rounded-md bg-[#F3F7F4]" />
              <div className="flex items-center gap-2">
                <div className="h-5 w-16 animate-pulse rounded-full bg-[#F3F7F4]" />
                <div className="h-5 w-24 animate-pulse rounded-full bg-[#E3EFE9]/70" />
                <div className="h-4 w-28 animate-pulse rounded bg-[#F3F7F4]" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-7 w-16 animate-pulse rounded-lg bg-[#F3F7F4]" />
              <div className="h-7 w-7 animate-pulse rounded-lg bg-[#F3F7F4]" />
              <div className="h-7 w-7 animate-pulse rounded-lg bg-[#F3F7F4]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] px-6 py-14 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E3EFE9] text-[#2C5E4F]">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#16241F]">
            Tidak ada tugas yang cocok
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-[#5A6E66]">
            Tidak ditemukan tugas untuk kombinasi pencarian atau filter yang
            sedang aktif.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#16241F] transition-colors hover:border-[#2C5E4F]/40 hover:bg-[#E3EFE9]/60 hover:text-[#2C5E4F]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Filter</span>
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] px-6 py-14 text-center shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E3EFE9] text-[#2C5E4F]">
          <ClipboardList className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-bold text-[#16241F]">
          Belum ada tugas di sini
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-[#5A6E66]">
          Mulai catat tugas pertamamu agar aktivitas harian lebih terarah dan
          mudah dipantau.
        </p>
        <button
          type="button"
          onClick={onOpenCreateTask}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2C5E4F] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#224A3E]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Buat Tugas Baru</span>
        </button>
      </div>
    );
  }

  const totalPages = Math.max(1, meta.total_pages);
  const canPrev = meta.page > 1;
  const canNext = meta.page < meta.total_pages;

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isUpdatingStatus={updatingStatusTaskId === task.id}
            onSelect={onSelectTask}
            onQuickStatusToggle={onQuickStatusToggle}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
          />
        ))}
      </div>

      {/* Pagination Bar */}
      <nav
        aria-label="Navigasi halaman tugas"
        className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] px-4 py-3 text-sm sm:flex-row"
      >
        <p className="text-xs font-medium text-[#5A6E66] sm:text-sm">
          Halaman <span className="font-bold text-[#16241F]">{meta.page}</span>{" "}
          dari <span className="font-bold text-[#16241F]">{totalPages}</span>{" "}
          &bull; Total{" "}
          <span className="font-bold text-[#16241F]">{meta.total_items}</span>{" "}
          tugas
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => onPageChange(meta.page - 1)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#16241F] transition-colors hover:bg-[#F3F7F4] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => onPageChange(meta.page + 1)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#16241F] transition-colors hover:bg-[#F3F7F4] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            <span>Berikutnya</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </div>
  );
}
