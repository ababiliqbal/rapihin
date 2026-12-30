"use client";

import Link from "next/link";
import { RapihinLogo } from "@/components/RapihinLogo";

interface AuthSplitLayoutProps {
  children: React.ReactNode;
}

export function AuthSplitLayout({ children }: Readonly<AuthSplitLayoutProps>) {
  return (
    <div className="flex min-h-screen bg-[#F3F7F4]">
      {/* Panel Kiri — Brand Pine Green (~45%) */}
      <aside className="relative hidden w-[45%] flex-col justify-between overflow-hidden bg-[#2C5E4F] p-12 text-white lg:flex">
        {/* Motif Geometris SVG Halus */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 600 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="510" cy="110" r="190" stroke="#E3EFE9" strokeWidth="1.5" />
          <circle cx="510" cy="110" r="125" stroke="#E3EFE9" strokeWidth="1" strokeDasharray="6 6" />
          <rect
            x="-40"
            y="470"
            width="280"
            height="280"
            rx="48"
            transform="rotate(14 -40 470)"
            fill="#FFFFFF"
            fillOpacity="0.08"
          />
          <rect
            x="340"
            y="540"
            width="210"
            height="210"
            rx="36"
            transform="rotate(-12 340 540)"
            stroke="#E3EFE9"
            strokeWidth="1.2"
          />
          <g fill="#E3EFE9" fillOpacity="0.35">
            <circle cx="96" cy="240" r="3" />
            <circle cx="120" cy="240" r="3" />
            <circle cx="144" cy="240" r="3" />
            <circle cx="96" cy="264" r="3" />
            <circle cx="120" cy="264" r="3" />
            <circle cx="144" cy="264" r="3" />
            <circle cx="96" cy="288" r="3" />
            <circle cx="120" cy="288" r="3" />
            <circle cx="144" cy="288" r="3" />
          </g>
        </svg>

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <RapihinLogo variant="light" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium tracking-wide text-[#E3EFE9]">
            Manajemen Tugas Personal
          </span>
          <blockquote className="text-3xl leading-snug font-bold tracking-tight text-white">
            &ldquo;Semua hal besar dimulai dari langkah yang kecil.&rdquo;
          </blockquote>
          <p className="text-sm leading-relaxed text-[#E3EFE9]/85">
            Fokus pada prioritas harian, lacak progres setiap tugas, dan jaga
            ritme produktivitasmu tetap teratur.
          </p>
        </div>

        <p className="relative z-10 text-xs text-[#E3EFE9]/70">
          Rapihin &mdash; Ruang kerja tugas personal.
        </p>
      </aside>

      {/* Panel Kanan — Kartu Form Putih */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="mb-7 lg:hidden">
          <Link href="/" aria-label="Kembali ke beranda Rapihin">
            <RapihinLogo variant="dark" />
          </Link>
        </div>

        <div className="w-full max-w-md rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] p-7 shadow-xs sm:p-9">
          {children}
        </div>
      </main>
    </div>
  );
}
