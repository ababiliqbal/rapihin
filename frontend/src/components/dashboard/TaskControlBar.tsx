"use client";

import { ArrowUpDown, Flag, Search, X } from "lucide-react";
import { SortOrder, TaskPriority, TaskSortBy, TaskStatus } from "@/types/task";

export type SortPreset = "due_date_asc" | "priority_desc" | "created_at_desc";

export function parseSortPreset(preset: SortPreset): {
  sort_by: TaskSortBy;
  order: SortOrder;
} {
  switch (preset) {
    case "due_date_asc":
      return { sort_by: "due_date", order: "asc" };
    case "priority_desc":
      return { sort_by: "priority", order: "desc" };
    case "created_at_desc":
    default:
      return { sort_by: "created_at", order: "desc" };
  }
}

interface TaskControlBarProps {
  statusFilter: TaskStatus | null;
  searchQuery: string;
  priorityFilter: TaskPriority | null;
  sortPreset: SortPreset;
  onStatusChange: (status: TaskStatus | null) => void;
  onSearchChange: (value: string) => void;
  onPriorityChange: (priority: TaskPriority | null) => void;
  onSortChange: (preset: SortPreset) => void;
}

const STATUS_TABS: Array<{ value: TaskStatus | null; label: string }> = [
  { value: null, label: "Semua" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Selesai" },
];

export function TaskControlBar({
  statusFilter,
  searchQuery,
  priorityFilter,
  sortPreset,
  onStatusChange,
  onSearchChange,
  onPriorityChange,
  onSortChange,
}: Readonly<TaskControlBarProps>) {
  return (
    <section
      aria-label="Filter dan pencarian tugas"
      className="space-y-3 rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] p-4 shadow-xs"
    >
      {/* Baris 1: Segmented Pill Tabs Status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter status tugas"
          className="inline-flex w-full flex-wrap rounded-xl bg-[#F3F7F4] p-1 sm:w-auto"
        >
          {STATUS_TABS.map((tab) => {
            const isSelected = statusFilter === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onStatusChange(tab.value)}
                className={`flex-1 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all sm:flex-none sm:text-sm ${
                  isSelected
                    ? "bg-[#2C5E4F] text-white shadow-xs"
                    : "text-[#5A6E66] hover:text-[#16241F]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Baris 2: Search + Filter Prioritas + Urutkan */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
        {/* Search Input */}
        <div className="relative md:col-span-6">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5A6E66]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari judul tugas..."
            aria-label="Cari judul tugas"
            className="w-full rounded-xl border border-[#DCE6DF] bg-[#F3F7F4]/60 py-2.5 pr-9 pl-10 text-sm text-[#16241F] placeholder:text-[#5A6E66]/70 transition-colors focus:border-[#2C5E4F] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#2C5E4F]/15 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-[#5A6E66] transition-colors hover:bg-[#E3EFE9] hover:text-[#2C5E4F]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filter Prioritas */}
        <div className="relative md:col-span-3">
          <Flag
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5A6E66]"
            aria-hidden="true"
          />
          <select
            aria-label="Filter prioritas"
            value={priorityFilter ?? ""}
            onChange={(e) => {
              const val = e.target.value;
              onPriorityChange(val ? (val as TaskPriority) : null);
            }}
            className="w-full appearance-none rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] py-2.5 pr-8 pl-9 text-sm font-medium text-[#16241F] transition-colors focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15 focus:outline-none"
          >
            <option value="">Semua Prioritas</option>
            <option value="HIGH">Prioritas Tinggi (HIGH)</option>
            <option value="MEDIUM">Prioritas Sedang (MEDIUM)</option>
            <option value="LOW">Prioritas Rendah (LOW)</option>
          </select>
        </div>

        {/* Urutkan */}
        <div className="relative md:col-span-3">
          <ArrowUpDown
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5A6E66]"
            aria-hidden="true"
          />
          <select
            aria-label="Urutkan tugas"
            value={sortPreset}
            onChange={(e) => onSortChange(e.target.value as SortPreset)}
            className="w-full appearance-none rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] py-2.5 pr-8 pl-9 text-sm font-medium text-[#16241F] transition-colors focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15 focus:outline-none"
          >
            <option value="created_at_desc">Urutkan: Terbaru</option>
            <option value="due_date_asc">Urutkan: Tenggat Terdekat</option>
            <option value="priority_desc">Urutkan: Prioritas Tertinggi</option>
          </select>
        </div>
      </div>
    </section>
  );
}
