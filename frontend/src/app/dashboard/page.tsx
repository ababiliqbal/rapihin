"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckSquare,
  FolderKanban,
  LogOut,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { RapihinLogo } from "@/components/RapihinLogo";
import { RouteGuard } from "@/components/RouteGuard";
import { useAuth } from "@/context/AuthContext";

const emptySubscribe = () => () => {};

function getFormattedToday(): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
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

function getFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  return first || "Pengguna";
}

function DashboardShellContent() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const formattedDate = useSyncExternalStore(
    emptySubscribe,
    getFormattedToday,
    () => "",
  );

  function handleLogout(): void {
    logout();
    router.replace("/login");
  }

  const displayName = user?.name ?? "";
  const displayEmail = user?.email ?? "";
  const initials = getInitials(displayName);
  const firstName = getFirstName(displayName);

  const sidebarContent = (
    <div className="flex h-full w-60 flex-col bg-[#2C5E4F] text-white">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <RapihinLogo variant="light" size="sm" />
        <button
          type="button"
          onClick={() => setIsMobileSidebarOpen(false)}
          aria-label="Tutup navigasi"
          className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Menu Navigasi */}
      <nav aria-label="Menu dashboard" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div className="space-y-1">
          <div className="flex items-center gap-3 rounded-xl bg-white/15 px-3.5 py-2.5 text-sm font-semibold text-white">
            <CheckSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Semua Tugas</span>
          </div>
        </div>

        {/* Bagian Kategori — Placeholder untuk Tahap 4B */}
        <div className="space-y-2.5 px-2">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#E3EFE9]/70 uppercase">
            <span>Kategori</span>
            <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div className="rounded-xl border border-dashed border-white/20 bg-white/5 px-3 py-3 text-xs leading-relaxed text-[#E3EFE9]/80">
            Manajemen & filter kategori akan tersedia pada Tahap 4B.
          </div>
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
          onClick={handleLogout}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F3F7F4] text-[#16241F]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div
            className="fixed inset-0 bg-[#16241F]/40 backdrop-blur-[1px]"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-50 flex h-full shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Area Utama */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        {/* Mobile Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#DCE6DF] bg-[#FFFFFF] px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            aria-label="Buka menu navigasi"
            className="rounded-xl border border-[#DCE6DF] p-2 text-[#16241F] transition-colors hover:bg-[#E3EFE9] hover:text-[#2C5E4F]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <RapihinLogo variant="dark" size="sm" />
          <div className="w-9" aria-hidden="true" />
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 sm:px-8 lg:py-10">
          {/* Header Sapaan & Tanggal Hari Ini */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#16241F] sm:text-3xl">
                Halo, {firstName}
              </h1>
              <p className="mt-1 text-sm text-[#5A6E66]">
                Sesi akun Anda aktif dan terverifikasi.
              </p>
            </div>

            {formattedDate && (
              <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#5A6E66]">
                <Calendar className="h-3.5 w-3.5 text-[#2C5E4F]" aria-hidden="true" />
                <span>{formattedDate}</span>
              </div>
            )}
          </div>

          {/* Card Placeholder Ruang Kerja */}
          <section
            aria-label="Status ruang kerja"
            className="mt-8 rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] p-7 shadow-xs sm:p-9"
          >
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E3EFE9] text-[#2C5E4F]">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-[#16241F]">
                  Ruang Kerja Tugas Siap Dilanjutkan
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-[#5A6E66]">
                  Autentikasi, proteksi rute, dan kerangka dashboard telah
                  aktif. Fitur CRUD tugas, manajemen kategori, pencarian,
                  filter, sorting, serta riwayat aktivitas siap dibangun pada
                  tahap berikutnya (Tahap 4B).
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RouteGuard mode="private">
      <DashboardShellContent />
    </RouteGuard>
  );
}
