"use client";

import { useState } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useToastMutation } from "@/hooks/use-app-query";
import { importsApi, type ImportPreviewResult } from "@/lib/api/imports";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

const IMPORT_TYPES = [
  {
    id: "customers" as const,
    title: "Customers",
    defaultSheet: "Customers",
    description:
      "Reads the Customers sheet automatically. Columns: Customer ID, Customer Name, Address 1, Address 2, Customer TRN.",
  },
  {
    id: "payments" as const,
    title: "Payment history",
    defaultSheet: "Payments",
    description:
      "Reads the Payments sheet. Invoice line descriptions are built from customer, LPO, invoice #, date, status, and remarks. Re-import to update existing invoices. Use row range to import in batches (e.g. 1–100, then 101–150).",
  },
];

export default function ImportPage() {
  const [type, setType] = useState<"customers" | "payments">("customers");
  const [file, setFile] = useState<File | null>(null);
  const [sheet, setSheet] = useState("");
  const [availableSheets, setAvailableSheets] = useState<string[]>([]);
  const [preview, setPreview] = useState<ImportPreviewResult | null>(null);
  const [rowStart, setRowStart] = useState("");
  const [rowEnd, setRowEnd] = useState("");

  const activeType = IMPORT_TYPES.find((item) => item.id === type)!;

  const rowRange =
    type === "payments"
      ? {
          rowStart: rowStart ? Number(rowStart) : undefined,
          rowEnd: rowEnd ? Number(rowEnd) : undefined,
        }
      : undefined;

  const previewMutation = useToastMutation({
    mutationFn: () =>
      importsApi.preview(type, file!, sheet || undefined, rowRange),
    successMessage: "Preview generated.",
    onSuccess: (data) => {
      setPreview(data);
      setAvailableSheets(data.available_sheets);
      if (data.sheet) setSheet(data.sheet);
    },
  });

  const executeMutation = useToastMutation({
    mutationFn: () =>
      importsApi.execute(
        type,
        file!,
        sheet || preview?.sheet || undefined,
        rowRange,
      ),
    successMessage: "Import completed.",
    invalidateKeys: [
      queryKeys.customers.all,
      queryKeys.invoices.all,
      queryKeys.payments.all,
      queryKeys.dashboard,
    ],
    onSuccess: () => setPreview(null),
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Excel import"
        description="Upload the full PMEA workbook — the correct sheet is picked automatically."
        actions={
          <Link
            href={APP_ROUTES.customers}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to customers
          </Link>
        }
      />

      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-900">
        <strong>You do not need to split the file.</strong> Upload the complete{" "}
        <code className="rounded bg-white/80 px-1">PMEA new ACCOUNT STATEMENT.xlsm</code>{" "}
        workbook. Choose <strong>Customers</strong> or <strong>Payment history</strong> below —
        the importer opens the matching sheet (<strong>Customers</strong> or{" "}
        <strong>Payments</strong>) and finds the header row for you. The Payments sheet does
        not include work scope text (e.g. pump overhaul details); those live only on individual
        invoice templates in Excel. Re-run <strong>Payment history</strong> import to refresh
        descriptions on invoices that still say &quot;Imported invoice balance&quot;.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {IMPORT_TYPES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setType(item.id);
              setPreview(null);
              setSheet(item.defaultSheet);
              setRowStart("");
              setRowEnd("");
            }}
            className={`rounded-xl border p-5 text-left transition ${type === item.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-300"}`}
          >
            <h3 className="font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{item.description}</p>
            <p className="mt-2 text-xs font-medium text-indigo-700">
              Auto sheet: {item.defaultSheet}
            </p>
          </button>
        ))}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Upload file</h2>
        <div className="mt-4 space-y-4">
          <div>
            <input
              type="file"
              accept=".xlsx,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel.sheet.macroEnabled.12"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setPreview(null);
                setAvailableSheets([]);
                setSheet(activeType.defaultSheet);
                setRowStart("");
                setRowEnd("");
              }}
              className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-700"
            />
            <p className="mt-2 text-xs text-slate-500">
              Supported: .xlsx and .xlsm. Upload the full workbook — no need to export individual sheets.
            </p>
          </div>

          {availableSheets.length > 0 ? (
            <div className="max-w-md space-y-2">
              <Label>Worksheet</Label>
              <Select value={sheet} onChange={(e) => setSheet(e.target.value)}>
                {availableSheets.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-slate-500">
                Override only if auto-detection picks the wrong tab.
              </p>
            </div>
          ) : null}

          {type === "payments" ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-medium text-slate-900">Row range (optional)</h3>
              <p className="mt-1 text-xs text-slate-500">
                Import valid payment rows in batches. Row numbers are 1-based among valid
                rows in the sheet (not Excel line numbers). Leave both empty to import all.
              </p>
              <div className="mt-3 grid max-w-md gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="row-start">From row</Label>
                  <Input
                    id="row-start"
                    type="number"
                    min={1}
                    placeholder="e.g. 1"
                    value={rowStart}
                    onChange={(e) => {
                      setRowStart(e.target.value);
                      setPreview(null);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="row-end">To row</Label>
                  <Input
                    id="row-end"
                    type="number"
                    min={1}
                    placeholder="e.g. 100"
                    value={rowEnd}
                    onChange={(e) => {
                      setRowEnd(e.target.value);
                      setPreview(null);
                    }}
                  />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Example: first batch <strong>1–100</strong>, next batch <strong>101–150</strong>.
              </p>
            </div>
          ) : null}

          <Button
            variant="outline"
            disabled={!file}
            onClick={() => previewMutation.mutate()}
            isLoading={previewMutation.isPending}
          >
            <Upload className="h-4 w-4" />
            Preview import
          </Button>
        </div>
      </section>

      {preview ? (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900">Preview</h2>
              <p className="text-sm text-slate-500">
                Sheet: <strong>{preview.sheet}</strong> · Header row:{" "}
                {preview.header_row} · {preview.valid_rows} to import
                {preview.total_valid_rows != null
                  ? ` of ${preview.total_valid_rows} valid`
                  : ""}{" "}
                · {preview.error_count} skipped/errors
              </p>
              {preview.row_range ? (
                <p className="mt-1 text-sm text-indigo-700">
                  Row range: {preview.row_range.start}–{preview.row_range.end}
                </p>
              ) : null}
              <p className="mt-1 text-xs text-slate-400">
                Columns found: {preview.headers_found.join(", ")}
              </p>
            </div>
            <Button
              disabled={preview.valid_rows === 0}
              onClick={() => executeMutation.mutate()}
              isLoading={executeMutation.isPending}
            >
              {preview.row_range
                ? `Import rows ${preview.row_range.start}–${preview.row_range.end}`
                : `Import ${preview.valid_rows} rows`}
            </Button>
          </div>

          {preview.errors.length > 0 ? (
            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-medium">
                {preview.error_count} rows skipped (empty invoice, missing name, etc.)
              </p>
              <ul className="mt-2 list-disc pl-5">
                {preview.errors.slice(0, 8).map((error) => (
                  <li key={`${error.row}-${error.message}`}>
                    Row {error.row}: {error.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <pre className="max-h-80 overflow-auto rounded-lg bg-slate-50 p-4 text-xs text-slate-700">
            {JSON.stringify(preview.preview.slice(0, 5), null, 2)}
          </pre>
        </section>
      ) : null}
    </div>
  );
}
