"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { RecordPaymentModal } from "@/components/payments/record-payment-modal";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
} from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { paymentsApi } from "@/lib/api/operations";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.payments.list({ page }),
    queryFn: () => paymentsApi.list({ page, page_size: DEFAULT_PAGE_SIZE }),
  });

  const payments = data?.results ?? [];

  return (
    <>
      <PageHeader
        title="Payments"
        description="Record customer payments against invoices."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Record payment
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments recorded"
          description="Record a payment from an invoice page, or use the button above."
          actionLabel="Record payment"
          onAction={() => setOpen(true)}
        />
      ) : (
        <DataTable>
          <table className="min-w-full">
            <DataTableHeader>
              <DataTableHead>Date</DataTableHead>
              <DataTableHead>Customer</DataTableHead>
              <DataTableHead>Invoice</DataTableHead>
              <DataTableHead>Method</DataTableHead>
              <DataTableHead>Reference</DataTableHead>
              <DataTableHead className="text-right">Amount</DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {payments.map((payment) => (
                <DataTableRow key={payment.id}>
                  <DataTableCell>{formatDate(payment.payment_date)}</DataTableCell>
                  <DataTableCell>{payment.customer_name}</DataTableCell>
                  <DataTableCell>
                    <Link
                      href={`${APP_ROUTES.invoices}/${payment.invoice}`}
                      className="text-indigo-600 hover:underline"
                    >
                      #{payment.invoice_number}
                    </Link>
                  </DataTableCell>
                  <DataTableCell className="capitalize">
                    {payment.payment_method.replace(/_/g, " ")}
                  </DataTableCell>
                  <DataTableCell>{payment.reference_number || "—"}</DataTableCell>
                  <DataTableCell className="text-right font-medium">
                    {formatCurrency(payment.amount)}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </table>
        </DataTable>
      )}

      {data && payments.length > 0 ? (
        <Pagination
          page={data.current_page}
          totalPages={data.total_pages}
          totalCount={data.count}
          pageSize={data.page_size}
          onPageChange={setPage}
        />
      ) : null}

      <RecordPaymentModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
