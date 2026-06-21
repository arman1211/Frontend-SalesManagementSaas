import { apiClient } from "@/lib/api/client";
import type { ListParams, PaginatedResponse } from "@/types/api";

export function buildParams(
  params?: Record<string, string | number | undefined | null>,
) {
  const search = new URLSearchParams();
  if (!params) return search;
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  return search;
}

export async function fetchList<T>(
  url: string,
  params?: Record<string, string | number | undefined | null>,
) {
  const { data } = await apiClient.get<PaginatedResponse<T>>(url, {
    params: buildParams(params),
  });
  return data;
}

export async function fetchOne<T>(url: string) {
  const { data } = await apiClient.get<T>(url);
  return data;
}

export async function createOne<T, P>(url: string, payload: P) {
  const { data } = await apiClient.post<T>(url, payload);
  return data;
}

export async function updateOne<T, P>(url: string, payload: P) {
  const { data } = await apiClient.patch<T>(url, payload);
  return data;
}

export async function postAction<T>(url: string, payload?: unknown) {
  const { data } = await apiClient.post<T>(url, payload ?? {});
  return data;
}

export async function removeOne(url: string) {
  await apiClient.delete(url);
}
