"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { AuthLoadingScreen } from "@/components/auth/auth-loading-screen";
import { AUTH_ROUTES } from "@/lib/constants";
import { useAuth } from "@/providers/auth-provider";

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitialized, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && !isLoading && isAuthenticated) {
      router.replace(AUTH_ROUTES.dashboard);
    }
  }, [isAuthenticated, isInitialized, isLoading, router]);

  if (!isInitialized || isLoading || isAuthenticated) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
