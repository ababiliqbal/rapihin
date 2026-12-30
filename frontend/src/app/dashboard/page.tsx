"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { Calendar, Menu, Plus } from "lucide-react";
import { RapihinLogo } from "@/components/RapihinLogo";
import { RouteGuard } from "@/components/RouteGuard";
import { CategoryFormModal } from "@/components/dashboard/CategoryFormModal";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
  parseSortPreset,
  SortPreset,
  TaskControlBar,
} from "@/components/dashboard/TaskControlBar";
import { TaskDetailDrawer } from "@/components/dashboard/TaskDetailDrawer";
import { TaskFormModal } from "@/components/dashboard/TaskFormModal";
import { TaskListSection } from "@/components/dashboard/TaskListSection";
import {
  ToastContainer,
  ToastItem,
} from "@/components/dashboard/ToastContainer";
import { useAuth } from "@/context/AuthContext";
import { useDebounce } from "@/hooks/useDebounce";
import { categoryApi } from "@/lib/categoryApi";
import { taskApi } from "@/lib/taskApi";
import { ApiError } from "@/types/auth";
import { Category } from "@/types/category";
import {
  PaginationMeta,
  Task,
  TaskFormPayload,
  TaskPriority,
  TaskStatus,
} from "@/types/task";

const PAGE_LIMIT = 10;

const emptySubscribe = () => () => {};

function getFormattedToday(): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function DashboardWorkspace() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const formattedDate = useSyncExternalStore(
    emptySubscribe,
    getFormattedToday,
    () => "",
  );

  // Mobile sidebar state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, variant: ToastItem["variant"] = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, message, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3800);
    },
    [],
  );

  // Categories state
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );

  // Category modal & delete dialog state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );
  const [isDeletingCategory, setIsDeletingCategory] = useState(false);
  const [deleteCategoryError, setDeleteCategoryError] = useState<string | null>(
    null,
  );

  // Tasks query state
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 350);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | null>(
    null,
  );
  const [sortPreset, setSortPreset] = useState<SortPreset>("created_at_desc");
  const [page, setPage] = useState(1);
  const [tasksRefreshKey, setTasksRefreshKey] = useState(0);

  // Tasks data state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total_items: 0,
    total_pages: 0,
  });
  const [isTasksLoading, setIsTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState<string | null>(null);
  const [updatingStatusTaskId, setUpdatingStatusTaskId] = useState<
    string | null
  >(null);

  // Task create/edit modal state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Task delete confirm dialog state
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [isDeletingTask, setIsDeletingTask] = useState(false);
  const [deleteTaskError, setDeleteTaskError] = useState<string | null>(null);

  // Task detail drawer state
  const [drawerTaskId, setDrawerTaskId] = useState<string | null>(null);
  const [drawerRefreshVersion, setDrawerRefreshVersion] = useState(0);

  // Fetch categories on mount
  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function fetchCategories(): Promise<void> {
      try {
        const res = await categoryApi.list(controller.signal);
        if (isActive) {
          setCategories(res.data);
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (isActive) {
          const msg =
            error instanceof ApiError
              ? error.message
              : "Gagal memuat daftar kategori.";
          pushToast(msg, "error");
        }
      } finally {
        if (isActive) {
          setIsCategoriesLoading(false);
        }
      }
    }

    void fetchCategories();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [pushToast]);

  // Fetch tasks whenever query params or refresh key change (with AbortController)
  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;
    const { sort_by, order } = parseSortPreset(sortPreset);

    async function fetchTasks(): Promise<void> {
      setIsTasksLoading(true);
      setTasksError(null);
      try {
        const res = await taskApi.list(
          {
            search: debouncedSearch || undefined,
            status: statusFilter,
            priority: priorityFilter,
            category_id: selectedCategoryId,
            sort_by,
            order,
            page,
            limit: PAGE_LIMIT,
          },
          controller.signal,
        );
        if (isActive) {
          setTasks(res.data);
          setMeta(res.meta);
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (isActive) {
          const msg =
            error instanceof ApiError
              ? error.message
              : "Gagal memuat daftar tugas. Silakan coba lagi.";
          setTasksError(msg);
        }
      } finally {
        if (isActive && !controller.signal.aborted) {
          setIsTasksLoading(false);
        }
      }
    }

    void fetchTasks();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [
    debouncedSearch,
    statusFilter,
    priorityFilter,
    selectedCategoryId,
    sortPreset,
    page,
    tasksRefreshKey,
  ]);

  const activeCategory = useMemo(
    () => categories.find((cat) => cat.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId],
  );

  const hasActiveFilters = Boolean(
    searchInput.trim() || statusFilter !== null || priorityFilter !== null,
  );

  // Filter / Search / Sort handlers (ALWAYS reset page to 1)
  function handleSelectCategory(categoryId: string | null): void {
    setSelectedCategoryId(categoryId);
    setPage(1);
  }

  function handleStatusFilterChange(nextStatus: TaskStatus | null): void {
    setStatusFilter(nextStatus);
    setPage(1);
  }

  function handleSearchChange(value: string): void {
    setSearchInput(value);
    setPage(1);
  }

  function handlePriorityFilterChange(nextPriority: TaskPriority | null): void {
    setPriorityFilter(nextPriority);
    setPage(1);
  }

  function handleSortChange(nextSort: SortPreset): void {
    setSortPreset(nextSort);
    setPage(1);
  }

  function handleResetFilters(): void {
    setSearchInput("");
    setStatusFilter(null);
    setPriorityFilter(null);
    setSortPreset("created_at_desc");
    setPage(1);
  }

  function handleLogout(): void {
    logout();
    router.replace("/login");
  }

  // Category CRUD handlers
  async function handleCategoryFormSubmit(name: string): Promise<void> {
    if (editingCategory) {
      const res = await categoryApi.update(editingCategory.id, { name });
      setCategories((prev) =>
        prev
          .map((cat) => (cat.id === editingCategory.id ? res.data : cat))
          .sort((a, b) => a.name.localeCompare(b.name, "id")),
      );
      setIsCategoryModalOpen(false);
      setEditingCategory(null);
      setTasksRefreshKey((k) => k + 1);
      setDrawerRefreshVersion((v) => v + 1);
      pushToast("Nama kategori berhasil diperbarui.");
    } else {
      const res = await categoryApi.create({ name });
      setCategories((prev) =>
        [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name, "id")),
      );
      setIsCategoryModalOpen(false);
      pushToast("Kategori baru berhasil ditambahkan.");
    }
  }

  async function handleConfirmDeleteCategory(): Promise<void> {
    if (!deletingCategory || isDeletingCategory) {
      return;
    }
    setIsDeletingCategory(true);
    setDeleteCategoryError(null);
    try {
      await categoryApi.remove(deletingCategory.id);
      const removedId = deletingCategory.id;
      setCategories((prev) => prev.filter((cat) => cat.id !== removedId));
      setDeletingCategory(null);

      if (selectedCategoryId === removedId) {
        setSelectedCategoryId(null);
        setPage(1);
      }
      setTasksRefreshKey((k) => k + 1);
      setDrawerRefreshVersion((v) => v + 1);
      pushToast("Kategori dihapus. Tugas terkait dipindahkan ke Tanpa Kategori.");
    } catch (error) {
      const msg =
        error instanceof ApiError
          ? error.message
          : "Gagal menghapus kategori.";
      setDeleteCategoryError(msg);
    } finally {
      setIsDeletingCategory(false);
    }
  }

  // Task CRUD handlers
  async function handleTaskFormSubmit(payload: TaskFormPayload): Promise<void> {
    if (editingTask) {
      const res = await taskApi.update(editingTask.id, payload);
      setTasks((prev) =>
        prev.map((item) => (item.id === editingTask.id ? res.data : item)),
      );
      setIsTaskModalOpen(false);
      const updatedId = editingTask.id;
      setEditingTask(null);
      setTasksRefreshKey((k) => k + 1);
      if (drawerTaskId === updatedId) {
        setDrawerRefreshVersion((v) => v + 1);
      }
      pushToast("Tugas berhasil diperbarui.");
    } else {
      await taskApi.create(payload);
      setIsTaskModalOpen(false);
      setPage(1);
      setTasksRefreshKey((k) => k + 1);
      pushToast("Tugas baru berhasil dibuat.");
    }
  }

  async function handleQuickStatusChange(
    task: Task,
    nextStatus: TaskStatus,
  ): Promise<void> {
    if (updatingStatusTaskId === task.id) {
      return;
    }
    setUpdatingStatusTaskId(task.id);
    try {
      const res = await taskApi.update(task.id, { status: nextStatus });
      const updatedTask = res.data;

      // Perbarui kartu secara langsung di daftar utama
      setTasks((prev) =>
        prev.map((item) => (item.id === updatedTask.id ? updatedTask : item)),
      );

      // Sinkronkan timeline di drawer jika sedang terbuka untuk tugas ini
      if (drawerTaskId === updatedTask.id) {
        setDrawerRefreshVersion((v) => v + 1);
      }

      // Jika filter status aktif dan tugas tidak lagi cocok dengan tab status aktif
      if (statusFilter !== null && updatedTask.status !== statusFilter) {
        if (tasks.length === 1 && page > 1) {
          setPage((prev) => Math.max(1, prev - 1));
        } else {
          setTasksRefreshKey((k) => k + 1);
        }
      }

      pushToast("Status tugas berhasil diperbarui.");
    } catch (error) {
      const msg =
        error instanceof ApiError
          ? error.message
          : "Gagal memperbarui status tugas.";
      pushToast(msg, "error");
    } finally {
      setUpdatingStatusTaskId(null);
    }
  }

  async function handleConfirmDeleteTask(): Promise<void> {
    if (!deletingTask || isDeletingTask) {
      return;
    }
    setIsDeletingTask(true);
    setDeleteTaskError(null);
    try {
      await taskApi.remove(deletingTask.id);
      const deletedId = deletingTask.id;
      setDeletingTask(null);

      if (drawerTaskId === deletedId) {
        setDrawerTaskId(null);
      }

      // Jika menghapus tugas terakhir di halaman > 1, mundur ke page - 1
      if (tasks.length === 1 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1));
      } else {
        setTasksRefreshKey((k) => k + 1);
      }

      pushToast("Tugas berhasil dihapus permanen.");
    } catch (error) {
      const msg =
        error instanceof ApiError ? error.message : "Gagal menghapus tugas.";
      setDeleteTaskError(msg);
    } finally {
      setIsDeletingTask(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[#F3F7F4] text-[#16241F]">
      {/* Sidebar Manajemen Kategori */}
      <DashboardSidebar
        user={user}
        categories={categories}
        isCategoriesLoading={isCategoriesLoading}
        selectedCategoryId={selectedCategoryId}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectCategory={handleSelectCategory}
        onOpenCreateCategory={() => {
          setEditingCategory(null);
          setIsCategoryModalOpen(true);
        }}
        onOpenEditCategory={(cat) => {
          setEditingCategory(cat);
          setIsCategoryModalOpen(true);
        }}
        onOpenDeleteCategory={(cat) => {
          setDeleteCategoryError(null);
          setDeletingCategory(cat);
        }}
        onLogout={handleLogout}
      />

      {/* Area Utama */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        {/* Header Mobile */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#DCE6DF] bg-[#FFFFFF] px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            aria-label="Buka menu navigasi"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE6DF] text-[#16241F] transition-colors hover:bg-[#E3EFE9] hover:text-[#2C5E4F]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <RapihinLogo variant="dark" size="sm" />
          <div className="h-10 w-10 shrink-0" aria-hidden="true" />
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6 sm:px-8 lg:py-8">
          {/* Header Konteks Aktif + Tanggal + CTA + Tugas Baru */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-2xl font-bold tracking-tight text-[#16241F] sm:text-3xl">
                {activeCategory ? activeCategory.name : "Semua Tugas"}
              </h1>
              {formattedDate && (
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6E66] sm:text-sm">
                  <Calendar
                    className="h-3.5 w-3.5 shrink-0 text-[#2C5E4F]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{formattedDate}</span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setIsTaskModalOpen(true);
              }}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2C5E4F] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#224A3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C5E4F] sm:w-auto"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tugas Baru</span>
            </button>
          </div>

          {/* Control Bar */}
          <TaskControlBar
            statusFilter={statusFilter}
            searchQuery={searchInput}
            priorityFilter={priorityFilter}
            sortPreset={sortPreset}
            onStatusChange={handleStatusFilterChange}
            onSearchChange={handleSearchChange}
            onPriorityChange={handlePriorityFilterChange}
            onSortChange={handleSortChange}
          />

          {/* Daftar Kartu Tugas + Pagination + Empty/Loading/Error States */}
          <TaskListSection
            tasks={tasks}
            meta={meta}
            isLoading={isTasksLoading}
            errorMessage={tasksError}
            hasActiveFilters={hasActiveFilters}
            updatingStatusTaskId={updatingStatusTaskId}
            onRetry={() => setTasksRefreshKey((k) => k + 1)}
            onResetFilters={handleResetFilters}
            onOpenCreateTask={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
            onSelectTask={(task) => setDrawerTaskId(task.id)}
            onQuickStatusToggle={(task, nextStatus) => {
              void handleQuickStatusChange(task, nextStatus);
            }}
            onEditTask={(task) => {
              setEditingTask(task);
              setIsTaskModalOpen(true);
            }}
            onDeleteTask={(task) => {
              setDeleteTaskError(null);
              setDeletingTask(task);
            }}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </main>
      </div>

      {/* Modal Tambah / Edit Kategori */}
      {isCategoryModalOpen && (
        <CategoryFormModal
          key={editingCategory?.id ?? "create-category"}
          isOpen={isCategoryModalOpen}
          editingCategory={editingCategory}
          onSubmit={handleCategoryFormSubmit}
          onClose={() => {
            setIsCategoryModalOpen(false);
            setEditingCategory(null);
          }}
        />
      )}

      {/* Dialog Konfirmasi Hapus Kategori */}
      <ConfirmDialog
        isOpen={deletingCategory !== null}
        title={`Hapus kategori "${deletingCategory?.name ?? ""}"?`}
        description="Kategori ini akan dihapus secara permanen. Tugas yang berada di dalam kategori ini tidak akan ikut terhapus dan otomatis berpindah menjadi Tanpa Kategori."
        confirmLabel="Hapus Kategori"
        isLoading={isDeletingCategory}
        errorMessage={deleteCategoryError}
        onConfirm={() => {
          void handleConfirmDeleteCategory();
        }}
        onClose={() => {
          setDeletingCategory(null);
          setDeleteCategoryError(null);
        }}
      />

      {/* Modal Buat / Edit Tugas */}
      {isTaskModalOpen && (
        <TaskFormModal
          key={editingTask?.id ?? `create-task-${selectedCategoryId ?? "all"}`}
          isOpen={isTaskModalOpen}
          editingTask={editingTask}
          categories={categories}
          defaultCategoryId={selectedCategoryId}
          onSubmit={handleTaskFormSubmit}
          onClose={() => {
            setIsTaskModalOpen(false);
            setEditingTask(null);
          }}
        />
      )}

      {/* Dialog Konfirmasi Hapus Tugas */}
      <ConfirmDialog
        isOpen={deletingTask !== null}
        title={`Hapus tugas "${deletingTask?.title ?? ""}"?`}
        description="Tugas beserta seluruh riwayat aktivitasnya akan dihapus secara permanen dan tidak dapat dikembalikan."
        confirmLabel="Hapus Tugas"
        isLoading={isDeletingTask}
        errorMessage={deleteTaskError}
        onConfirm={() => {
          void handleConfirmDeleteTask();
        }}
        onClose={() => {
          setDeletingTask(null);
          setDeleteTaskError(null);
        }}
      />

      {/* Slide-Over Drawer Detail Tugas + Timeline Activity Logs */}
      <TaskDetailDrawer
        taskId={drawerTaskId}
        refreshVersion={drawerRefreshVersion}
        isUpdatingStatus={
          drawerTaskId !== null && updatingStatusTaskId === drawerTaskId
        }
        onClose={() => setDrawerTaskId(null)}
        onEdit={(task) => {
          setEditingTask(task);
          setIsTaskModalOpen(true);
        }}
        onDelete={(task) => {
          setDeleteTaskError(null);
          setDeletingTask(task);
        }}
        onStatusChange={handleQuickStatusChange}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RouteGuard mode="private">
      <DashboardWorkspace />
    </RouteGuard>
  );
}
