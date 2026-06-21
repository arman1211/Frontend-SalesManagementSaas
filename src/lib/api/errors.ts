import type { ApiErrorBody } from "@/types/auth";
import type { AxiosError } from "axios";

export function getErrorMessage(error: unknown, fallback = "Something went wrong.") {
  if (!error) return fallback;

  const axiosError = error as AxiosError<ApiErrorBody>;
  const data = axiosError.response?.data;

  if (!data) {
    return axiosError.message || fallback;
  }

  if (typeof data.errors === "string") {
    return data.errors;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (data.errors && typeof data.errors === "object") {
    const firstKey = Object.keys(data.errors)[0];
    const value = data.errors[firstKey];
    if (Array.isArray(value)) return value[0];
    if (typeof value === "string") return value;
  }

  return fallback;
}
