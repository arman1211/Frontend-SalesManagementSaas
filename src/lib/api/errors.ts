import type { ApiErrorBody } from "@/types/auth";
import type { AxiosError } from "axios";

function flattenErrorValue(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.message;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (Array.isArray(value)) {
    for (const entry of value) {
      const message = flattenErrorValue(entry);
      if (message) return message;
    }
    return null;
  }

  if (typeof value === "object") {
    for (const entry of Object.values(value as Record<string, unknown>)) {
      const message = flattenErrorValue(entry);
      if (message) return message;
    }
  }

  return null;
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong.") {
  if (!error) return fallback;

  const axiosError = error as AxiosError<ApiErrorBody & Record<string, unknown>>;
  const data = axiosError.response?.data;

  if (!data) {
    if (error instanceof Error && error.message) return error.message;
    return axiosError.message || fallback;
  }

  const candidates = [data.errors, data.detail, data];

  for (const candidate of candidates) {
    const message = flattenErrorValue(candidate);
    if (message) return message;
  }

  return fallback;
}
