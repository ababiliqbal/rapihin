"use client";

import {
  CalendarClock,
  Check,
  Clock,
  Flag,
  Folder,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  formatDueDate,
  isTaskOverdue,
  NEXT_STATUS_CYCLE,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/components/dashboard/taskFormatters";
import { Task, TaskStatus } from "@/types/task";

interface TaskCardProps {
  task: Task;
  isUpdatingStatus: boolean;
  onSelect: (task: Task) => void;
  onQuickStatusToggle: (task: Task, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({
  task,
  isUpdatingStatus,
  onSelect,
  onQuickStatusToggle,
  onEdit,
  onDelete,
}: Readonly<TaskCardProps>) {
  const isDone = task.status === "DONE";
  const isInProgress = task.status === "IN_PROGRESS";
  const overdue = isTaskOverdue(task.due_date, task.status);
  const nextStatus = NEXT_STATUS_CYCLE[task.status];

  const priorityColorClass =
    task.priority === "HIGH"
      ? "text-[#C93B3B]"
      : task.priority === "MEDIUM"
        ? "text-[#B86E00]"
        : "text-[#5A6E66]";

  const priorityBgClass =
    task.priority === "HIGH"
      ? "bg-[#C93B3B]/10 text-[#C93B3B]"
      : task.priority === "MEDIUM"
        ? "bg-[#B86E00]/10 text-[#B86E00]"
        : "bg-[#F3F7F4] text-[#5A6E66]";

  const statusBadgeClass = isDone
    ? "bg-[#E3EFE9] text-[#2C5E4F]"
    : isInProgress
      ? "bg-[#B86E00]/10 text-[#B86E00]"
      : "bg-[#F3F7F4] text-[#5A6E66]";

  return (
    <article
      onClick={() => onSelect(task)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(task);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Lihat detail tugas ${task.title}`}
      className="group flex items-start gap-3.5 rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] p-4 transition-all hover:border-[#2C5E4F]/45 hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C5E4F]"
    >
      {/* Kiri: Tombol Ubah Status Cepat */}
      <button
        type="button"
        disabled={isUpdatingStatus}
        onClick={(e) => {
          e.stopPropagation();
          onQuickStatusToggle(task, nextStatus);
        }}
        title={`Ubah status ke ${STATUS_LABELS[nextStatus]}`}
        aria-label={`Ubah status ${task.title} ke ${STATUS_LABELS[nextStatus]}`}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors disabled:cursor-wait ${
          isDone
            ? "border-[#2C5E4F] bg-[#2C5E4F] text-white hover:bg-[#224A3E]"
            : isInProgress
              ? "border-[#B86E00] bg-[#B86E00]/10 text-[#B86E00] hover:bg-[#B86E00]/20"
              : "border-[#DCE6DF] bg-[#FFFFFF] text-transparent hover:border-[#2C5E4F]"
        }`}
      >
        {isUpdatingStatus ? (
          <Loader2
            className={`h-3.5 w-3.5 animate-spin ${isDone ? "text-white" : "text-[#2C5E4F]"}`}
            aria-hidden="true"
          />
        ) : isDone ? (
          <Check className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />
        ) : isInProgress ? (
          <Clock className="h-3 w-3" aria-hidden="true" />
        ) : (
          <Check className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-35 text-[#2C5E4F]" aria-hidden="true" />
        )}
      </button>

      {/* Tengah: Judul, Chip Kategori, Status, Tenggat */}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            className={`text-sm font-semibold leading-snug break-words sm:text-[15px] ${
              isDone ? "text-[#5A6E66] line-through" : "text-[#16241F]"
            }`}
          >
            {task.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold ${statusBadgeClass}`}
          >
            {STATUS_LABELS[task.status]}
          </span>

          {task.category && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E3EFE9] px-2.5 py-0.5 font-medium text-[#2C5E4F]">
              <Folder className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="max-w-[140px] truncate">{task.category.name}</span>
            </span>
          )}

          {task.due_date && (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                overdue ? "text-[#C93B3B]" : "text-[#5A6E66]"
              }`}
            >
              <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{formatDueDate(task.due_date)}</span>
              {overdue && (
                <span className="rounded bg-[#C93B3B]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#C93B3B]">
                  Terlambat
                </span>
              )}
            </span>
          )}
        </div>
      </div>

      {/* Kanan: Bendera Prioritas + Aksi Edit & Hapus */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <span
          title={`Prioritas ${PRIORITY_LABELS[task.priority]}`}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${priorityBgClass}`}
        >
          <Flag
            className={`h-3.5 w-3.5 ${priorityColorClass}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">{PRIORITY_LABELS[task.priority]}</span>
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(task);
          }}
          title="Edit tugas"
          aria-label={`Edit tugas ${task.title}`}
          className="rounded-lg p-1.5 text-[#5A6E66] transition-colors hover:bg-[#E3EFE9] hover:text-[#2C5E4F]"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task);
          }}
          title="Hapus tugas"
          aria-label={`Hapus tugas ${task.title}`}
          className="rounded-lg p-1.5 text-[#5A6E66] transition-colors hover:bg-[#C93B3B]/10 hover:text-[#C93B3B]"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
