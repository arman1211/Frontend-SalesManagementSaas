"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { CustomerSelect } from "@/components/forms/entity-customer-select";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
} from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { TableSkeleton } from "@/components/ui/skeleton";
import { reportsApi } from "@/lib/api/operations";
import { formatCurrency, formatDate } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";

const TABS = [
  { id: "aging", label: "Aging" },
  { id: "vat", label: "VAT Summary" },
  { id: "collections", label: "Collections" },
  { id: "sales", label: "Sales" },
  { id: "statement", label: "Account Statement" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ReportsPage() {
  const [tab, setTab] = useState<TabId>("aging");
  const [customerId, setCustomerId] = useState("");

  const aging = useQuery({
    queryKey: queryKeys.reports.aging,
    queryFn: reportsApi.aging,
    enabled: tab === "aging",
  });

  const vat = useQuery({
    queryKey: queryKeys.reports.vat({}),
    queryFn: () => reportsApi.vatSummary(),
    enabled: tab === "vat",
  });

  const collections = useQuery({
    queryKey: queryKeys.reports.collections({}),
    queryFn: () => reportsApi.collections(),
    enabled: tab === "collections",
  });

  const sales = useQuery({
    queryKey: queryKeys.reports.sales({}),
    queryFn: () => reportsApi.salesSummary(),
    enabled: tab === "sales",
  });

  const statement = useQuery({
    queryKey: queryKeys.reports.statement(customerId),
    queryFn: () => reportsApi.accountStatement(customerId),
    enabled: tab === "statement" && Boolean(customerId),
  });

  const isLoading =
    aging.isLoading ||
    vat.isLoading ||
    collections.isLoading ||
    sales.isLoading ||
    statement.isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Financial reports for collections, VAT, and receivables."
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={tab === t.id ? "default" : "outline"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {isLoading ? <TableSkeleton rows={6} /> : null}

      {tab === "aging" && aging.data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(aging.data.summary).map(([bucket, amount]) => (
              <StatCard
                key={bucket}
                label={bucket.replace(/_/g, " ")}
                value={formatCurrency(amount)}
              />
            ))}
          </div>
          <StatCard
            label="Total outstanding"
            value={formatCurrency(aging.data.total_outstanding)}
            tone="warning"
          />
          <DataTable>
            <table className="min-w-full">
              <DataTableHeader>
                <DataTableHead>Invoice</DataTableHead>
                <DataTableHead>Customer</DataTableHead>
                <DataTableHead>Due</DataTableHead>
                <DataTableHead>Days</DataTableHead>
                <DataTableHead className="text-right">Due amount</DataTableHead>
              </DataTableHeader>
              <DataTableBody>
                {aging.data.invoices.map((row) => (
                  <DataTableRow key={row.invoice_id}>
                    <DataTableCell>#{row.invoice_number}</DataTableCell>
                    <DataTableCell>{row.customer_name}</DataTableCell>
                    <DataTableCell>{formatDate(row.due_date)}</DataTableCell>
                    <DataTableCell>{row.exceed_days}</DataTableCell>
                    <DataTableCell className="text-right">
                      {formatCurrency(row.net_amount_due)}
                    </DataTableCell>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </table>
          </DataTable>
        </div>
      ) : null}

      {tab === "vat" && vat.data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Invoice VAT" value={formatCurrency(String(vat.data.invoice_vat_collected))} />
          <StatCard label="Credit note VAT" value={formatCurrency(String(vat.data.credit_note_vat))} />
          <StatCard label="Net VAT payable" value={formatCurrency(String(vat.data.net_vat_payable))} tone="success" />
          <StatCard label="Taxable sales" value={formatCurrency(String(vat.data.taxable_sales))} />
        </div>
      ) : null}

      {tab === "collections" && collections.data ? (
        <div className="space-y-4">
          <StatCard
            label="Total collected"
            value={formatCurrency(String(collections.data.total_collected))}
            hint={`${collections.data.payment_count} payments`}
            tone="success"
          />
        </div>
      ) : null}

      {tab === "sales" && sales.data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Invoices" value={String(sales.data.invoice_count)} />
          <StatCard label="Grand total" value={formatCurrency(String(sales.data.grand_total))} />
          <StatCard label="Net total" value={formatCurrency(String(sales.data.net_total))} />
          <StatCard label="VAT total" value={formatCurrency(String(sales.data.vat_total))} />
        </div>
      ) : null}

      {tab === "statement" ? (
        <div className="space-y-4">
          <div className="max-w-md">
            <CustomerSelect value={customerId} onChange={setCustomerId} />
          </div>
          {statement.data ? (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                  label="Total invoiced"
                  value={formatCurrency(String((statement.data.summary as Record<string, string>).total_invoiced))}
                />
                <StatCard
                  label="Total paid"
                  value={formatCurrency(String((statement.data.summary as Record<string, string>).total_paid))}
                  tone="success"
                />
                <StatCard
                  label="Closing balance"
                  value={formatCurrency(String((statement.data.summary as Record<string, string>).closing_balance))}
                  tone="warning"
                />
              </div>
              <DataTable>
                <table className="min-w-full">
                  <DataTableHeader>
                    <DataTableHead>Date</DataTableHead>
                    <DataTableHead>Reference</DataTableHead>
                    <DataTableHead>Description</DataTableHead>
                    <DataTableHead className="text-right">Debit</DataTableHead>
                    <DataTableHead className="text-right">Credit</DataTableHead>
                    <DataTableHead className="text-right">Balance</DataTableHead>
                  </DataTableHeader>
                  <DataTableBody>
                    {((statement.data.transactions as Array<Record<string, string>>) ?? []).map(
                      (row, i) => (
                        <DataTableRow key={i}>
                          <DataTableCell>{formatDate(row.date)}</DataTableCell>
                          <DataTableCell>{row.reference}</DataTableCell>
                          <DataTableCell>{row.description}</DataTableCell>
                          <DataTableCell className="text-right">{formatCurrency(row.debit)}</DataTableCell>
                          <DataTableCell className="text-right">{formatCurrency(row.credit)}</DataTableCell>
                          <DataTableCell className="text-right font-medium">
                            {formatCurrency(row.balance)}
                          </DataTableCell>
                        </DataTableRow>
                      ),
                    )}
                  </DataTableBody>
                </table>
              </DataTable>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
