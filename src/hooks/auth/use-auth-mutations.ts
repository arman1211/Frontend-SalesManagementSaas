"use client";

import { toast } from "sonner";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authApi } from "@/lib/api/auth";
import { getErrorMessage } from "@/lib/api/errors";
import { AUTH_ROUTES } from "@/lib/constants";
import { tokenStorage } from "@/lib/auth/token-storage";
import { authKeys } from "@/lib/query-keys/auth";
import type { LoginPayload, RegisterPayload, User } from "@/types/auth";

export function useMeQuery(enabled = true) {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.me,
    enabled,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (data) => {
      queryClient.setQueryData<User>(authKeys.me(), data.user);
      toast.success("Welcome back!");
      router.replace(AUTH_ROUTES.dashboard);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Invalid email or password."));
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: (data) => {
      queryClient.setQueryData<User>(authKeys.me(), data.user);
      toast.success("Account created successfully!");
      router.replace(AUTH_ROUTES.dashboard);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Registration failed."));
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      toast.success("Logged out successfully.");
    },
    onSettled: () => {
      queryClient.clear();
      router.replace(AUTH_ROUTES.login);
    },
  });
}

export function useToastMutation<TData, TVariables = void>(
  options: UseMutationOptions<TData, unknown, TVariables> & {
    successMessage?: string;
    errorMessage?: string;
    invalidateKeys?: readonly (readonly unknown[])[];
  },
) {
  const queryClient = useQueryClient();
  const {
    successMessage,
    errorMessage = "Something went wrong.",
    invalidateKeys,
    onSuccess,
    onError,
    ...rest
  } = options;

  return useMutation({
    ...rest,
    onSuccess: (data, variables, context, mutation) => {
      if (successMessage) toast.success(successMessage);
      invalidateKeys?.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: key }),
      );
      onSuccess?.(data, variables, context, mutation);
    },
    onError: (error, variables, context, mutation) => {
      toast.error(getErrorMessage(error, errorMessage));
      onError?.(error, variables, context, mutation);
    },
  });
}
