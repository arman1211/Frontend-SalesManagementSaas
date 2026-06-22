import { apiClient } from "@/lib/api/client";
import { buildParams } from "@/lib/api/helpers";
import { createOne, fetchList, fetchOne, postAction, updateOne } from "@/lib/api/helpers";
import type {
  AgingReport,
  CreditNote,
  DashboardData,
  ListParams,
  Payment,
  ServiceReport,
  WarrantyCertificate,
} from "@/types/api";

export const serviceReportsApi = {
  list: (params?: ListParams) =>
    fetchList<ServiceReport>("/service-reports/", params),
  get: (id: string) => fetchOne<ServiceReport>(`/service-reports/${id}/`),
  create: (payload: Record<string, unknown>) =>
    createOne<ServiceReport, Record<string, unknown>>("/service-reports/", payload),
  update: (id: string, payload: Record<string, unknown>) =>
    updateOne<ServiceReport, Record<string, unknown>>(`/service-reports/${id}/`, payload),
  complete: (id: string) =>
    postAction<ServiceReport>(`/service-reports/${id}/complete/`),
};

export const warrantyCertificatesApi = {
  list: (params?: ListParams) =>
    fetchList<WarrantyCertificate>("/warranty-certificates/", params),
  get: (id: string) => fetchOne<WarrantyCertificate>(`/warranty-certificates/${id}/`),
  create: (payload: Record<string, unknown>) =>
    createOne<WarrantyCertificate, Record<string, unknown>>("/warranty-certificates/", payload),
  update: (id: string, payload: Record<string, unknown>) =>
    updateOne<WarrantyCertificate, Record<string, unknown>>(
      `/warranty-certificates/${id}/`,
      payload,
    ),
  issue: (id: string) =>
    postAction<WarrantyCertificate>(`/warranty-certificates/${id}/issue/`),
};

export const creditNotesApi = {
  list: (params?: ListParams) =>
    fetchList<CreditNote>("/credit-notes/", params),
  get: (id: string) => fetchOne<CreditNote>(`/credit-notes/${id}/`),
  create: (payload: Record<string, unknown>) =>
    createOne<CreditNote, Record<string, unknown>>("/credit-notes/", payload),
  issue: (id: string) => postAction<CreditNote>(`/credit-notes/${id}/issue/`),
};

export const paymentsApi = {
  list: (params?: ListParams & { customer?: string; invoice?: string }) =>
    fetchList<Payment>("/payments/", params),
  create: (payload: Record<string, unknown>) =>
    createOne<Payment, Record<string, unknown>>("/payments/", payload),
};

export const dashboardApi = {
  get: () => fetchOne<DashboardData>("/dashboard/"),
};

async function fetchReport<T>(url: string, params?: Record<string, string | undefined>) {
  const { data } = await apiClient.get<T>(url, { params: buildParams(params) });
  return data;
}

export const reportsApi = {
  aging: () => fetchReport<AgingReport>("/reports/aging/"),
  vatSummary: (params?: { from_date?: string; to_date?: string }) =>
    fetchReport<Record<string, unknown>>("/reports/vat-summary/", params),
  collections: (params?: { from_date?: string; to_date?: string }) =>
    fetchReport<Record<string, unknown>>("/reports/collections/", params),
  salesSummary: (params?: { from_date?: string; to_date?: string }) =>
    fetchReport<Record<string, unknown>>("/reports/sales-summary/", params),
  accountStatement: (
    customer: string,
    params?: { from_date?: string; to_date?: string },
  ) =>
    fetchReport<Record<string, unknown>>("/reports/account-statement/", {
      customer,
      ...params,
    }),
};
