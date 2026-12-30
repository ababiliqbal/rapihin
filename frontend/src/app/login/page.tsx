"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";
import { RouteGuard } from "@/components/RouteGuard";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/types/auth";

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const isNewlyRegistered = searchParams.get("registered") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [bannerError, setBannerError] = useState<{
    message: string;
    isWarning: boolean;
  } | null>(null);

  function validateClient(): LoginFieldErrors {
    const errors: LoginFieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = "Email wajib diisi";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Format email tidak valid";
    }
    if (!password) {
      errors.password = "Password wajib diisi";
    }
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setBannerError(null);
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
      router.replace("/dashboard");
    } catch (error) {
      if (error instanceof ApiError) {
        if (Object.keys(error.fieldErrors).length > 0) {
          setFieldErrors({
            email: error.fieldErrors.email,
            password: error.fieldErrors.password,
          });
          const hasUnmappedField = Object.keys(error.fieldErrors).some(
            (key) => key !== "email" && key !== "password",
          );
          if (hasUnmappedField) {
            setBannerError({
              message: error.message,
              isWarning: error.status === 429,
            });
          }
        } else {
          setBannerError({
            message: error.message,
            isWarning: error.status === 429,
          });
        }
      } else {
        setBannerError({
          message: "Terjadi kesalahan saat masuk. Silakan coba lagi.",
          isWarning: false,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthSplitLayout>
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#16241F]">
          Masuk ke Rapihin
        </h1>
        <p className="text-sm text-[#5A6E66]">
          Lanjutkan pengelolaan tugas harianmu dengan tenang.
        </p>
      </div>

      {isNewlyRegistered && !bannerError && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#2C5E4F]/25 bg-[#E3EFE9] px-3.5 py-3 text-sm text-[#2C5E4F]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Akun berhasil dibuat. Silakan masuk dengan email dan password Anda.</span>
        </div>
      )}

      {bannerError && (
        <div
          role="alert"
          className={`mt-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
            bannerError.isWarning
              ? "border-[#B86E00]/30 bg-[#B86E00]/10 text-[#B86E00]"
              : "border-[#C93B3B]/30 bg-[#C93B3B]/10 text-[#C93B3B]"
          }`}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{bannerError.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-sm font-semibold text-[#16241F]"
          >
            Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5A6E66]"
              aria-hidden="true"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              value={email}
              disabled={isSubmitting}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              className={`w-full rounded-xl border bg-[#FFFFFF] py-2.5 pr-3.5 pl-10 text-sm text-[#16241F] placeholder:text-[#5A6E66]/65 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                fieldErrors.email
                  ? "border-[#C93B3B] focus:border-[#C93B3B] focus:ring-2 focus:ring-[#C93B3B]/15"
                  : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p id="login-email-error" className="text-xs font-medium text-[#C93B3B]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block text-sm font-semibold text-[#16241F]"
          >
            Password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5A6E66]"
              aria-hidden="true"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              disabled={isSubmitting}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "login-password-error" : undefined
              }
              className={`w-full rounded-xl border bg-[#FFFFFF] py-2.5 pr-11 pl-10 text-sm text-[#16241F] placeholder:text-[#5A6E66]/65 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                fieldErrors.password
                  ? "border-[#C93B3B] focus:border-[#C93B3B] focus:ring-2 focus:ring-[#C93B3B]/15"
                  : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isSubmitting}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-[#5A6E66] transition-colors hover:bg-[#E3EFE9] hover:text-[#2C5E4F]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p
              id="login-password-error"
              className="text-xs font-medium text-[#C93B3B]"
            >
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2C5E4F] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#224A3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C5E4F] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk</span>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#5A6E66]">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#2C5E4F] transition-colors hover:text-[#224A3E] hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </AuthSplitLayout>
  );
}

export default function LoginPage() {
  return (
    <RouteGuard mode="guest">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F3F7F4]">
            <Loader2 className="h-7 w-7 animate-spin text-[#2C5E4F]" />
          </div>
        }
      >
        <LoginFormContent />
      </Suspense>
    </RouteGuard>
  );
}
