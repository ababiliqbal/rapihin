"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RapihinLogo } from "@/components/RapihinLogo";
import { useAuth } from "@/context/AuthContext";

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const showDashboardCta = !isLoading && isAuthenticated;

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F7F4] text-[#16241F]">
      {/* Navbar */}
      <header className="w-full border-b border-[#DCE6DF]/80 bg-[#F3F7F4]/90 backdrop-blur-xs">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2C5E4F]"
          >
            <RapihinLogo variant="dark" />
          </Link>

          <nav aria-label="Navigasi utama" className="flex items-center gap-2.5 sm:gap-3">
            {showDashboardCta ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2C5E4F] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#224A3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C5E4F]"
              >
                <span>Buka Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-semibold text-[#16241F] transition-colors hover:bg-[#E3EFE9] hover:text-[#2C5E4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C5E4F]"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center rounded-xl bg-[#2C5E4F] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#224A3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C5E4F]"
                >
                  Mulai Gratis
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero 2 Kolom — Ringkas 1 Layar Penuh */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-10 sm:px-8 lg:py-12">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri */}
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DCE6DF] bg-[#E3EFE9] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#2C5E4F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2C5E4F]" aria-hidden="true" />
              Manajemen Tugas Personal
            </span>

            <h1 className="text-4xl leading-[1.15] font-extrabold tracking-tight text-[#16241F] sm:text-5xl">
              Kelola Tugasmu Lebih Baik dengan{" "}
              <span className="text-[#2C5E4F]">Rapihin</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#5A6E66] sm:text-lg">
              Kerjaan banyak, tapi bingung harus mulai dari mana? Rapihin solusinya. 
              Cukup dengan satu aplikasi, kamu bisa mengatur prioritas, mengelompokkannya, dan memantau progresnya.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={showDashboardCta ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2C5E4F] px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#224A3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C5E4F] sm:text-base"
              >
                <span>{showDashboardCta ? "Buka Dashboard" : "Mulai Sekarang"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              {!showDashboardCta && (
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-xl border border-[#DCE6DF] bg-[#FFFFFF] px-5 py-3.5 text-sm font-semibold text-[#16241F] transition-colors hover:border-[#2C5E4F]/40 hover:bg-[#E3EFE9]/50 sm:text-base"
                >
                  Sudah punya akun
                </Link>
              )}
            </div>
          </div>

          {/* Kolom Kanan — Ilustrasi Shape Organik Abstrak Pure SVG + Gradasi Pine */}
          <div className="flex items-center justify-center lg:col-span-6">
            <div className="relative flex aspect-square w-full max-w-[460px] items-center justify-center">
              {/* Soft ambient radial CSS gradient */}
              <div
                className="pointer-events-none absolute inset-6 rounded-full opacity-60 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle at 35% 35%, #5E9E89 0%, #CDE3D9 52%, transparent 75%)",
                }}
                aria-hidden="true"
              />

              <svg
                viewBox="0 0 480 480"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative z-10 h-full w-full drop-shadow-sm"
                role="img"
                aria-label="Ilustrasi organik abstrak bernuansa hijau pinus Rapihin"
              >
                <defs>
                  <linearGradient
                    id="pineOrganicMain"
                    x1="60"
                    y1="50"
                    x2="420"
                    y2="430"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#2C5E4F" />
                    <stop offset="55%" stopColor="#5E9E89" />
                    <stop offset="100%" stopColor="#CDE3D9" />
                  </linearGradient>

                  <linearGradient
                    id="pineOrganicSecondary"
                    x1="390"
                    y1="80"
                    x2="120"
                    y2="410"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#5E9E89" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#2C5E4F" stopOpacity="0.95" />
                  </linearGradient>

                  <linearGradient
                    id="pineRibbon"
                    x1="80"
                    y1="320"
                    x2="410"
                    y2="140"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#CDE3D9" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.85" />
                  </linearGradient>
                </defs>

                {/* Subtle outer orbital ring */}
                <circle
                  cx="240"
                  cy="240"
                  r="204"
                  stroke="#2C5E4F"
                  strokeOpacity="0.14"
                  strokeWidth="1.5"
                  strokeDasharray="8 8"
                />

                {/* Back organic pine blob */}
                <path
                  d="M256 44C334 38 408 88 430 162C452 236 420 336 356 388C292 440 192 444 126 394C60 344 34 252 56 176C78 100 178 50 256 44Z"
                  fill="url(#pineOrganicMain)"
                  fillOpacity="0.28"
                />

                {/* Primary sculpted organic shape */}
                <path
                  d="M242 74C312 64 388 114 402 184C416 254 374 342 308 380C242 418 148 404 106 346C64 288 74 196 118 136C162 76 172 84 242 74Z"
                  fill="url(#pineOrganicMain)"
                />

                {/* Layered overlapping organic leaf/wave form */}
                <path
                  d="M148 358C194 310 218 240 278 194C330 154 386 156 410 196C424 268 384 348 316 386C252 422 186 404 148 358Z"
                  fill="url(#pineOrganicSecondary)"
                  fillOpacity="0.72"
                />

                {/* Translucent floating geometry representing calm order */}
                <rect
                  x="130"
                  y="148"
                  width="220"
                  height="184"
                  rx="28"
                  fill="#FFFFFF"
                  fillOpacity="0.92"
                />
                <rect
                  x="130"
                  y="148"
                  width="220"
                  height="184"
                  rx="28"
                  stroke="#DCE6DF"
                  strokeWidth="1.5"
                />

                {/* Abstract minimal rows inside the floating card */}
                <rect x="158" y="182" width="22" height="22" rx="7" fill="#2C5E4F" />
                <path
                  d="M164.5 193L168 196.5L174.5 189.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="192" y="185" width="128" height="8" rx="4" fill="#16241F" fillOpacity="0.82" />
                <rect x="192" y="199" width="84" height="6" rx="3" fill="#5A6E66" fillOpacity="0.38" />

                <rect x="158" y="229" width="22" height="22" rx="7" fill="#5E9E89" />
                <path
                  d="M164.5 240L168 243.5L174.5 236.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="192" y="232" width="110" height="8" rx="4" fill="#16241F" fillOpacity="0.65" />
                <rect x="192" y="246" width="68" height="6" rx="3" fill="#5A6E66" fillOpacity="0.35" />

                <rect
                  x="158"
                  y="276"
                  width="22"
                  height="22"
                  rx="7"
                  fill="#E3EFE9"
                  stroke="#5E9E89"
                  strokeWidth="1.5"
                />
                <rect x="192" y="279" width="96" height="8" rx="4" fill="#2C5E4F" fillOpacity="0.38" />
                <rect x="192" y="293" width="56" height="6" rx="3" fill="#5A6E66" fillOpacity="0.28" />

                {/* Accent organic pebbles */}
                <circle cx="378" cy="126" r="24" fill="url(#pineRibbon)" />
                <circle cx="106" cy="348" r="16" fill="#CDE3D9" />
                <circle cx="132" cy="112" r="9" fill="#2C5E4F" fillOpacity="0.85" />
              </svg>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
