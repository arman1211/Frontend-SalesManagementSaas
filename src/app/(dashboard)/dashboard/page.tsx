"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
} from "@/components/ui/data-table";
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { dashboardApi } from "@/lib/api/operations";
import { formatCurrency, formatDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: dashboardApi.get,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <TableSkeleton />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of sales, collections, and outstanding balances."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Outstanding"
          value={formatCurrency(data.total_outstanding)}
          hint={`${data.unpaid_invoice_count} unpaid invoices`}
          tone="warning"
          href={`${APP_ROUTES.invoices}?filter=unpaid`}
        />
        <StatCard
          label="Overdue"
          value={formatCurrency(data.total_overdue)}
          hint={`${data.overdue_invoice_count} overdue`}
          tone="danger"
          href={`${APP_ROUTES.invoices}?filter=overdue`}
        />
        <StatCard
          label="Revenue this month"
          value={formatCurrency(data.month_revenue)}
          tone="success"
        />
        <StatCard
          label="Collected this month"
          value={formatCurrency(data.month_collected)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1">
          <h3 className="font-semibold text-slate-900">Quotation pipeline</h3>
          <div className="mt-4 space-y-3">
            {Object.entries(data.quotation_pipeline).map(([key, count]) => (
              <div key={key} className="flex items-center justify-between text-sm">
                <span className="capitalize text-slate-600">{key}</span>
                <span className="font-semibold text-slate-900">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="font-semibold text-slate-900">Top debtors</h3>
          <div className="mt-4 space-y-3">
            {data.top_debtors.length === 0 ? (
              <p className="text-sm text-slate-500">No outstanding balances.</p>
            ) : (
              data.top_debtors.map((debtor) => (
                <Link
                  key={debtor.customer_id}
                  href={`${APP_ROUTES.customers}/${debtor.customer_id}`}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 transition hover:bg-slate-100"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {debtor.customer_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {debtor.invoice_count} invoice(s)
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-red-600">
                    {formatCurrency(debtor.balance)}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recent invoices</h2>
          <Link
            href={APP_ROUTES.invoices}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            View all
          </Link>
        </div>
        <DataTable>
          <table className="min-w-full">
            <DataTableHeader>
              <DataTableHead>Invoice #</DataTableHead>
              <DataTableHead>Customer</DataTableHead>
              <DataTableHead>Date</DataTableHead>
              <DataTableHead>Amount</DataTableHead>
              <DataTableHead>Status</DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {data.recent_invoices.map((inv) => (
                <DataTableRow key={inv.id}>
                  <DataTableCell className="font-medium">
                    <Link
                      href={`${APP_ROUTES.invoices}/${inv.id}`}
                      className="text-indigo-600 hover:underline"
                    >
                      #{inv.invoice_number}
                    </Link>
                  </DataTableCell>
                  <DataTableCell>{inv.customer__name}</DataTableCell>
                  <DataTableCell>{formatDate(inv.invoice_date)}</DataTableCell>
                  <DataTableCell>{formatCurrency(inv.grand_total)}</DataTableCell>
                  <DataTableCell>
                    <Badge status={inv.payment_status} />
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </table>
        </DataTable>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recent payments</h2>
          <Link
            href={APP_ROUTES.payments}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            View all
          </Link>
        </div>
        {data.recent_payments.length === 0 ? (
          <p className="text-sm text-slate-500">No payments recorded yet.</p>
        ) : (
          <DataTable>
            <table className="min-w-full">
              <DataTableHeader>
                <DataTableHead>Date</DataTableHead>
                <DataTableHead>Customer</DataTableHead>
                <DataTableHead>Invoice</DataTableHead>
                <DataTableHead className="text-right">Amount</DataTableHead>
              </DataTableHeader>
              <DataTableBody>
                {data.recent_payments.map((payment) => (
                  <DataTableRow key={payment.id}>
                    <DataTableCell>{formatDate(payment.payment_date)}</DataTableCell>
                    <DataTableCell>{payment.customer__name}</DataTableCell>
                    <DataTableCell>
                      <Link
                        href={`${APP_ROUTES.invoices}/${payment.invoice_id}`}
                        className="text-indigo-600 hover:underline"
                      >
                        #{payment.invoice__invoice_number}
                      </Link>
                    </DataTableCell>
                    <DataTableCell className="text-right font-medium">
                      {formatCurrency(payment.amount)}
                    </DataTableCell>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </table>
          </DataTable>
        )}
      </section>
    </div>
  );
}
