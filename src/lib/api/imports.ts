import { apiClient } from "@/lib/api/client";

export interface ImportRowRange {
  start: number;
  end: number;
  selected: number;
  total_available: number;
}

export interface ImportPreviewResult {
  import_type: string;
  sheet: string | null;
  header_row: number;
  headers_found: string[];
  available_sheets: string[];
  total_rows: number;
  total_valid_rows?: number;
  valid_rows: number;
  row_range?: ImportRowRange | null;
  error_count: number;
  errors: Array<{ row: number; message: string }>;
  preview: Array<{ row: number; record: Record<string, unknown> }>;
}

export interface ImportExecuteResult {
  import_type: string;
  sheet?: string;
  row_range?: ImportRowRange | null;
  created?: number;
  updated?: number;
  customers_created?: number;
  invoices_created?: number;
  payments_created?: number;
  descriptions_updated?: number;
  skipped: number;
  errors: Array<{ row: number; message: string }>;
}

export interface ImportRowRangeInput {
  rowStart?: number;
  rowEnd?: number;
}

function buildImportForm(
  type: "customers" | "payments",
  file: File,
  sheet?: string,
  rowRange?: ImportRowRangeInput,
) {
  const form = new FormData();
  form.append("type", type);
  form.append("file", file);
  if (sheet) form.append("sheet", sheet);
  if (type === "payments" && rowRange?.rowStart) {
    form.append("row_start", String(rowRange.rowStart));
  }
  if (type === "payments" && rowRange?.rowEnd) {
    form.append("row_end", String(rowRange.rowEnd));
  }
  return form;
}

export const importsApi = {
  preview: async (
    type: "customers" | "payments",
    file: File,
    sheet?: string,
    rowRange?: ImportRowRangeInput,
  ) => {
    const { data } = await apiClient.post<ImportPreviewResult>(
      "/imports/preview/",
      buildImportForm(type, file, sheet, rowRange),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  },
  execute: async (
    type: "customers" | "payments",
    file: File,
    sheet?: string,
    rowRange?: ImportRowRangeInput,
  ) => {
    const { data } = await apiClient.post<ImportExecuteResult>(
      "/imports/execute/",
      buildImportForm(type, file, sheet, rowRange),
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  },
};
