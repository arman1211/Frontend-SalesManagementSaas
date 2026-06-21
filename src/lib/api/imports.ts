import { apiClient } from "@/lib/api/client";

export interface ImportPreviewResult {
  import_type: string;
  sheet: string | null;
  header_row: number;
  headers_found: string[];
  available_sheets: string[];
  total_rows: number;
  valid_rows: number;
  error_count: number;
  errors: Array<{ row: number; message: string }>;
  preview: Array<{ row: number; record: Record<string, unknown> }>;
}

export interface ImportExecuteResult {
  import_type: string;
  sheet?: string;
  created?: number;
  updated?: number;
  customers_created?: number;
  invoices_created?: number;
  payments_created?: number;
  descriptions_updated?: number;
  skipped: number;
  errors: Array<{ row: number; message: string }>;
}

function buildImportForm(
  type: "customers" | "payments",
  file: File,
  sheet?: string,
) {
  const form = new FormData();
  form.append("type", type);
  form.append("file", file);
  if (sheet) form.append("sheet", sheet);
  return form;
}

export const importsApi = {
  preview: async (
    type: "customers" | "payments",
    file: File,
    sheet?: string,
  ) => {
    const { data } = await apiClient.post<ImportPreviewResult>(
      "/imports/preview/",
      buildImportForm(type, file, sheet),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  },
  execute: async (
    type: "customers" | "payments",
    file: File,
    sheet?: string,
  ) => {
    const { data } = await apiClient.post<ImportExecuteResult>(
      "/imports/execute/",
      buildImportForm(type, file, sheet),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  },
};
