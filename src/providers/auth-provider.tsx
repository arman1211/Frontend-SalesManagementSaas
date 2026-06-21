"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { useMeQuery, useLogoutMutation } from "@/hooks/auth/use-auth-mutations";
import { tokenStorage } from "@/lib/auth/token-storage";
import type { User } from "@/types/auth";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  logout: () => void;
  isLoggingOut: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [hasTokens, setHasTokens] = useState(false);

  useEffect(() => {
    setHasTokens(tokenStorage.hasTokens());
    setMounted(true);
  }, []);

  const { data: user, isLoading, isFetched } = useMeQuery(mounted && hasTokens);
  const logoutMutation = useLogoutMutation();

  const value = useMemo<AuthContextValue>(() => {
    if (!mounted) {
      return {
        user: null,
        isAuthenticated: false,
        isLoading: true,
        isInitialized: false,
        logout: () => logoutMutation.mutate(),
        isLoggingOut: logoutMutation.isPending,
      };
    }

    return {
      user: user ?? null,
      isAuthenticated: Boolean(user),
      isLoading: hasTokens && isLoading,
      isInitialized: !hasTokens || isFetched,
      logout: () => logoutMutation.mutate(),
      isLoggingOut: logoutMutation.isPending,
    };
  }, [mounted, user, hasTokens, isLoading, isFetched, logoutMutation]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
