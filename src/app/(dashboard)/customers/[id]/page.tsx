"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { CustomerForm } from "@/components/customers/customer-form";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
} from "@/components/ui/data-table";
import { Modal } from "@/components/ui/modal";
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { customersApi } from "@/lib/api/customers";
import { formatCurrency, formatDate } from "@/lib/format";
import { OverdueDays } from "@/components/invoices/overdue-days";
import { canRecordPayment } from "@/lib/payments";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: [...queryKeys.customers.detail(id), "overview"],
    queryFn: () => customersApi.history(id),
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!data) return null;

  const customer = data.customer;

  return (
    <div className="space-y-8">
      <PageHeader
        title={customer.name}
        description={customer.customer_code ? `Customer #${customer.customer_code}` : "Customer profile"}
        actions={
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            Edit customer
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Outstanding" value={formatCurrency(data.outstanding_balance)} tone="warning" />
        <StatCard label="Total invoiced" value={formatCurrency(data.account_summary.total_invoiced)} />
        <StatCard label="Total paid" value={formatCurrency(data.account_summary.total_paid)} tone="success" />
        <StatCard label="Closing balance" value={formatCurrency(data.account_summary.closing_balance)} />
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div><p className="text-xs text-slate-500">TRN</p><p className="font-medium">{customer.trn || "—"}</p></div>
        <div><p className="text-xs text-slate-500">Phone</p><p className="font-medium">{customer.phone || "—"}</p></div>
        <div><p className="text-xs text-slate-500">Email</p><p className="font-medium">{customer.email || "—"}</p></div>
        <div><p className="text-xs text-slate-500">Status</p><Badge status={customer.status} /></div>
      </div>

      <CustomerSection title="Invoices" href={APP_ROUTES.invoices}>
        {data.invoices.length === 0 ? (
          <p className="text-sm text-slate-500">No invoices yet.</p>
        ) : (
          <MiniTable
            headers={["Invoice", "Date", "Total", "Balance", "Status", "Overdue", ""]}
            rows={data.invoices.map((inv) => [
              <Link key={inv.id} href={`${APP_ROUTES.invoices}/${inv.id}`} className="text-indigo-600 hover:underline">#{inv.invoice_number}</Link>,
              formatDate(inv.invoice_date),
              formatCurrency(inv.grand_total),
              formatCurrency(inv.balance_amount),
              <Badge key={`${inv.id}-status`} status={inv.payment_status} />,
              <OverdueDays key={`${inv.id}-overdue`} days={inv.exceed_days} />,
              canRecordPayment(inv) ? (
                <Link
                  key={`${inv.id}-pay`}
                  href={`${APP_ROUTES.invoices}/${inv.id}?pay=1`}
                  className="text-sm font-medium text-indigo-600 hover:underline"
                >
                  Pay
                </Link>
              ) : (
                "—"
              ),
            ])}
          />
        )}
      </CustomerSection>

      <CustomerSection title="Quotations" href={APP_ROUTES.quotations}>
        {data.quotations.length === 0 ? (
          <p className="text-sm text-slate-500">No quotations yet.</p>
        ) : (
          <MiniTable
            headers={["Reference", "Date", "Total", "Status"]}
            rows={data.quotations.map((q) => [
              <Link key={q.id} href={`${APP_ROUTES.quotations}/${q.id}`} className="text-indigo-600 hover:underline">{q.reference_number}</Link>,
              formatDate(q.quotation_date),
              formatCurrency(q.grand_total),
              <Badge key={`${q.id}-status`} status={q.status} />,
            ])}
          />
        )}
      </CustomerSection>

      <CustomerSection title="Service reports" href={APP_ROUTES.serviceReports}>
        {data.service_reports.length === 0 ? (
          <p className="text-sm text-slate-500">No service reports yet.</p>
        ) : (
          <MiniTable
            headers={["Reference", "Date", "Status"]}
            rows={data.service_reports.map((sr) => [
              <Link key={sr.id} href={`${APP_ROUTES.serviceReports}/${sr.id}`} className="text-indigo-600 hover:underline">{sr.reference_number}</Link>,
              formatDate(sr.report_date),
              <Badge key={`${sr.id}-status`} status={sr.status} />,
            ])}
          />
        )}
      </CustomerSection>

      <CustomerSection title="Payments" href={APP_ROUTES.payments}>
        {data.payments.length === 0 ? (
          <p className="text-sm text-slate-500">No payments yet.</p>
        ) : (
          <MiniTable
            headers={["Date", "Invoice", "Amount", "Method"]}
            rows={data.payments.map((p) => [
              formatDate(p.payment_date),
              <Link
                key={`${p.id}-inv`}
                href={`${APP_ROUTES.invoices}/${p.invoice_id}`}
                className="text-indigo-600 hover:underline"
              >
                #{p.invoice_number}
              </Link>,
              formatCurrency(p.amount),
              p.payment_method.replace(/_/g, " "),
            ])}
          />
        )}
      </CustomerSection>

      <section className="space-y-3">
        <h3 className="font-semibold text-slate-900">Account statement</h3>
        {data.transactions.length === 0 ? (
          <p className="text-sm text-slate-500">No transactions yet.</p>
        ) : (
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
                {data.transactions.map((tx, index) => (
                  <DataTableRow key={`${tx.reference}-${index}`}>
                    <DataTableCell>{formatDate(tx.date)}</DataTableCell>
                    <DataTableCell>{tx.reference}</DataTableCell>
                    <DataTableCell>{tx.description}</DataTableCell>
                    <DataTableCell className="text-right">{formatCurrency(tx.debit)}</DataTableCell>
                    <DataTableCell className="text-right">{formatCurrency(tx.credit)}</DataTableCell>
                    <DataTableCell className="text-right">{formatCurrency(tx.balance)}</DataTableCell>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </table>
          </DataTable>
        )}
      </section>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit customer" size="lg">
        <CustomerEditForm customerId={id} onSuccess={() => setEditOpen(false)} />
      </Modal>
    </div>
  );
}

function CustomerSection({
  title,
  href,
  children,
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <Link href={href} className="text-sm text-indigo-600 hover:underline">View all</Link>
      </div>
      {children}
    </section>
  );
}

function MiniTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <DataTable>
      <table className="min-w-full">
        <DataTableHeader>
          {headers.map((header) => (
            <DataTableHead key={header}>{header}</DataTableHead>
          ))}
        </DataTableHeader>
        <DataTableBody>
          {rows.map((row, index) => (
            <DataTableRow key={index}>
              {row.map((cell, cellIndex) => (
                <DataTableCell key={cellIndex}>{cell}</DataTableCell>
              ))}
            </DataTableRow>
          ))}
        </DataTableBody>
      </table>
    </DataTable>
  );
}

function CustomerEditForm({
  customerId,
  onSuccess,
}: {
  customerId: string;
  onSuccess?: () => void;
}) {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.customers.detail(customerId),
    queryFn: () => customersApi.get(customerId),
  });

  if (isLoading) return <TableSkeleton rows={4} />;
  if (!data) return null;

  return <CustomerForm initial={data} customerId={customerId} onSuccess={onSuccess} />;
}
