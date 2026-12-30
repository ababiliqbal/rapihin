"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface RouteGuardProps {
  mode: "private" | "guest";
  children: React.ReactNode;
}

export function RouteGuard({ mode, children }: Readonly<RouteGuardProps>) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  const shouldRedirectToLogin = !isLoading && mode === "private" && !isAuthenticated;
  const shouldRedirectToDashboard = !isLoading && mode === "guest" && isAuthenticated;

  useEffect(() => {
    if (shouldRedirectToLogin) {
      router.replace("/login");
    } else if (shouldRedirectToDashboard) {
      router.replace("/dashboard");
    }
  }, [shouldRedirectToLogin, shouldRedirectToDashboard, router]);

  if (isLoading || shouldRedirectToLogin || shouldRedirectToDashboard) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F3F7F4] px-4">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#DCE6DF] bg-[#FFFFFF] px-8 py-6 shadow-xs">
          <Loader2
            className="h-7 w-7 animate-spin text-[#2C5E4F]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[#5A6E66]">
            Memeriksa sesi Anda...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
