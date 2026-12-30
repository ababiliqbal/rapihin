"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User as UserIcon,
} from "lucide-react";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";
import { RouteGuard } from "@/components/RouteGuard";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/types/auth";

interface RegisterFieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [bannerError, setBannerError] = useState<{
    message: string;
    isWarning: boolean;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  function validateClient(): RegisterFieldErrors {
    const errors: RegisterFieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.name = "Nama wajib diisi";
    } else if (trimmedName.length < 2) {
      errors.name = "Nama minimal 2 karakter";
    } else if (trimmedName.length > 100) {
      errors.name = "Nama maksimal 100 karakter";
    }

    if (!trimmedEmail) {
      errors.email = "Email wajib diisi";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Format email tidak valid";
    }

    if (!password) {
      errors.password = "Password wajib diisi";
    } else if (password.length < 8) {
      errors.password = "Password minimal 8 karakter";
    } else if (password.length > 128) {
      errors.password = "Password maksimal 128 karakter";
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting || successMessage) {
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
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      setSuccessMessage("Akun berhasil dibuat! Mengarahkan ke halaman masuk...");
      redirectTimerRef.current = setTimeout(() => {
        router.replace("/login?registered=1");
      }, 900);
    } catch (error) {
      if (error instanceof ApiError) {
        if (Object.keys(error.fieldErrors).length > 0) {
          setFieldErrors({
            name: error.fieldErrors.name,
            email: error.fieldErrors.email,
            password: error.fieldErrors.password,
          });
          const hasUnmappedField = Object.keys(error.fieldErrors).some(
            (key) => key !== "name" && key !== "email" && key !== "password",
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
          message: "Terjadi kesalahan saat mendaftar. Silakan coba lagi.",
          isWarning: false,
        });
      }
      setIsSubmitting(false);
    }
  }

  const isLocked = isSubmitting || Boolean(successMessage);

  return (
    <RouteGuard mode="guest">
      <AuthSplitLayout>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-[#16241F]">
            Buat Akun Rapihin
          </h1>
          <p className="text-sm text-[#5A6E66]">
            Mulai atur tugas dan aktivitas personalmu dalam hitungan detik.
          </p>
        </div>

        {successMessage && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#2C5E4F]/25 bg-[#E3EFE9] px-3.5 py-3 text-sm text-[#2C5E4F]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMessage}</span>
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
          {/* Nama */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-name"
              className="block text-sm font-semibold text-[#16241F]"
            >
              Nama Lengkap
            </label>
            <div className="relative">
              <UserIcon
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5A6E66]"
                aria-hidden="true"
              />
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Budi Santoso"
                value={name}
                disabled={isLocked}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
                className={`w-full rounded-xl border bg-[#FFFFFF] py-2.5 pr-3.5 pl-10 text-sm text-[#16241F] placeholder:text-[#5A6E66]/65 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                  fieldErrors.name
                    ? "border-[#C93B3B] focus:border-[#C93B3B] focus:ring-2 focus:ring-[#C93B3B]/15"
                    : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
                }`}
              />
            </div>
            {fieldErrors.name && (
              <p
                id="register-name-error"
                className="text-xs font-medium text-[#C93B3B]"
              >
                {fieldErrors.name}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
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
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                value={email}
                disabled={isLocked}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "register-email-error" : undefined
                }
                className={`w-full rounded-xl border bg-[#FFFFFF] py-2.5 pr-3.5 pl-10 text-sm text-[#16241F] placeholder:text-[#5A6E66]/65 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                  fieldErrors.email
                    ? "border-[#C93B3B] focus:border-[#C93B3B] focus:ring-2 focus:ring-[#C93B3B]/15"
                    : "border-[#DCE6DF] focus:border-[#2C5E4F] focus:ring-2 focus:ring-[#2C5E4F]/15"
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p
                id="register-email-error"
                className="text-xs font-medium text-[#C93B3B]"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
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
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Minimal 8 karakter"
                value={password}
                disabled={isLocked}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password
                    ? "register-password-error"
                    : "register-password-hint"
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
                disabled={isLocked}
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
            {fieldErrors.password ? (
              <p
                id="register-password-error"
                className="text-xs font-medium text-[#C93B3B]"
              >
                {fieldErrors.password}
              </p>
            ) : (
              <p id="register-password-hint" className="text-xs text-[#5A6E66]">
                Gunakan minimal 8 karakter untuk keamanan akun Anda.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLocked}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2C5E4F] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#224A3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C5E4F] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mendaftarkan...</span>
              </>
            ) : (
              <span>Daftar</span>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5A6E66]">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#2C5E4F] transition-colors hover:text-[#224A3E] hover:underline"
          >
            Masuk
          </Link>
        </p>
      </AuthSplitLayout>
    </RouteGuard>
  );
}
