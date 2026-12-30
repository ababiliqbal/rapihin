"use client";

import {
  CheckSquare,
  Folder,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { RapihinLogo } from "@/components/RapihinLogo";
import { User } from "@/types/auth";
import { Category } from "@/types/category";

interface DashboardSidebarProps {
  user: User | null;
  categories: Category[];
  isCategoriesLoading: boolean;
  selectedCategoryId: string | null;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectCategory: (categoryId: string | null) => void;
  onOpenCreateCategory: () => void;
  onOpenEditCategory: (category: Category) => void;
  onOpenDeleteCategory: (category: Category) => void;
  onLogout: () => void;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "U";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardSidebar({
  user,
  categories,
  isCategoriesLoading,
  selectedCategoryId,
  isMobileOpen,
  onCloseMobile,
  onSelectCategory,
  onOpenCreateCategory,
  onOpenEditCategory,
  onOpenDeleteCategory,
  onLogout,
}: Readonly<DashboardSidebarProps>) {
  const displayName = user?.name ?? "";
  const displayEmail = user?.email ?? "";
  const initials = getInitials(displayName);

  function handleSelect(categoryId: string | null): void {
    onSelectCategory(categoryId);
    onCloseMobile();
  }

  const sidebarBody = (
    <div className="flex h-full w-64 flex-col bg-[#2C5E4F] text-white sm:w-60">
      {/* Header Logo */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <RapihinLogo variant="light" size="sm" />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup navigasi"
          className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigasi & Kategori */}
      <nav
        aria-label="Navigasi ruang kerja"
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleSelect(null)}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
              selectedCategoryId === null
                ? "bg-white/18 text-white shadow-xs"
                : "text-[#E3EFE9]/85 hover:bg-white/10 hover:text-white"
            }`}
          >
            <CheckSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Semua Tugas</span>
          </button>
        </div>

        {/* Bagian Kategori Dinamis */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-2">
            <span className="text-[11px] font-semibold tracking-wider text-[#E3EFE9]/75 uppercase">
              Kategori
            </span>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenCreateCategory();
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Kategori</span>
            </button>
          </div>

          {isCategoriesLoading ? (
            <div className="space-y-2 px-2 pt-1" aria-label="Memuat kategori">
              <div className="h-8 animate-pulse rounded-lg bg-white/10" />
              <div className="h-8 animate-pulse rounded-lg bg-white/10" />
              <div className="h-8 animate-pulse rounded-lg bg-white/10" />
            </div>
          ) : categories.length === 0 ? (
            <p className="px-2.5 py-2 text-xs leading-relaxed text-[#E3EFE9]/65">
              Belum ada kategori. Klik &ldquo;+ Kategori&rdquo; untuk membuat.
            </p>
          ) : (
            <ul className="space-y-1">
              {categories.map((category) => {
                const isActive = selectedCategoryId === category.id;
                return (
                  <li key={category.id} className="group relative">
                    <div
                      className={`flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 transition-colors ${
                        isActive
                          ? "bg-white/18 text-white"
                          : "text-[#E3EFE9]/85 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelect(category.id)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left text-sm font-medium"
                      >
                        <Folder
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? "text-white" : "text-[#E3EFE9]/75"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{category.name}</span>
                      </button>

                      <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCloseMobile();
                            onOpenEditCategory(category);
                          }}
                          aria-label={`Ubah kategori ${category.name}`}
                          title="Ubah nama"
                          className="rounded-lg p-1 text-[#E3EFE9]/80 transition-colors hover:bg-white/15 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCloseMobile();
                            onOpenDeleteCategory(category);
                          }}
                          aria-label={`Hapus kategori ${category.name}`}
                          title="Hapus kategori"
                          className="rounded-lg p-1 text-[#E3EFE9]/80 transition-colors hover:bg-[#C93B3B]/80 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </nav>

      {/* Profil User + Logout */}
      <div className="border-t border-white/10 p-3.5">
        <div className="flex items-center gap-3 rounded-xl bg-white/10 p-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E3EFE9] text-xs font-bold text-[#2C5E4F]"
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {displayName}
            </p>
            <p className="truncate text-xs text-[#E3EFE9]/80">{displayEmail}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex">
        {sidebarBody}
      </aside>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
        >
          <div
            className="fixed inset-0 bg-[#16241F]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 flex h-full shadow-xl">
            {sidebarBody}
          </div>
        </div>
      )}
    </>
  );
}
