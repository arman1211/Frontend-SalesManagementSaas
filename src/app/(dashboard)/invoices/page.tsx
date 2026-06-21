"use client";

import { Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";

import {
  CustomerSelect,
  EntitySelect,
} from "@/components/forms/entity-customer-select";
import { LineItemsEditor } from "@/components/forms/line-items-editor";
import { PageHeader } from "@/components/layout/page-header";
import { RecordPaymentModal } from "@/components/payments/record-payment-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  SearchBar,
} from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useToastMutation } from "@/hooks/use-app-query";
import { buildLineItemsPayload, invoicesApi } from "@/lib/api/documents";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatCurrency, formatDate, toInputDate } from "@/lib/format";
import { OverdueDays } from "@/components/invoices/overdue-days";
import { canRecordPayment } from "@/lib/payments";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";
import type { Invoice, LineItemInput } from "@/types/api";

function parseInvoiceFilter(value: string | null): "all" | "unpaid" | "overdue" {
  if (value === "unpaid" || value === "overdue") return value;
  return "all";
}

export default function InvoicesPage() {
  return (
    <Suspense fallback={<TableSkeleton />}>
      <InvoicesPageContent />
    </Suspense>
  );
}

function InvoicesPageContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "unpaid" | "overdue">(() =>
    parseInvoiceFilter(searchParams.get("filter")),
  );
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [payInvoice, setPayInvoice] = useState<Invoice | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.invoices.list({ search, filter, page }),
    queryFn: () => {
      const params = { search, page, page_size: DEFAULT_PAGE_SIZE };
      if (filter === "overdue") return invoicesApi.overdue(params);
      if (filter === "unpaid")
        return invoicesApi.list({ ...params, payment_status: "unpaid" });
      return invoicesApi.list(params);
    },
  });

  const finalizeMutation = useToastMutation({
    mutationFn: invoicesApi.finalize,
    successMessage: "Invoice finalized and issued.",
    invalidateKeys: [queryKeys.invoices.all, queryKeys.dashboard],
  });

  const invoices = data?.results ?? [];

  return (
    <>
      <PageHeader
        title="Invoices"
        description="Tax invoices with VAT, retention, and payment tracking."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New invoice
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search invoices..."
        />
        <div className="flex gap-2">
          {(["all", "unpaid", "overdue"] as const).map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "outline"}
              onClick={() => {
                setFilter(f);
                setPage(1);
              }}
              className="capitalize"
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : invoices.length === 0 ? (
        <EmptyState
          title="No invoices found"
          description="Create a tax invoice or convert from a quotation."
          actionLabel="New invoice"
          onAction={() => setOpen(true)}
        />
      ) : (
        <DataTable>
          <table className="min-w-full">
            <DataTableHeader>
              <DataTableHead>Invoice #</DataTableHead>
              <DataTableHead>Customer</DataTableHead>
              <DataTableHead>Date</DataTableHead>
              <DataTableHead>Total</DataTableHead>
              <DataTableHead>Balance</DataTableHead>
              <DataTableHead>Payment</DataTableHead>
              <DataTableHead>Overdue</DataTableHead>
              <DataTableHead>Actions</DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {invoices.map((inv) => (
                <DataTableRow key={inv.id}>
                  <DataTableCell className="font-medium">
                    <Link href={`${APP_ROUTES.invoices}/${inv.id}`} className="text-indigo-600 hover:underline">
                      #{inv.invoice_number}
                    </Link>
                  </DataTableCell>
                  <DataTableCell>{inv.customer_name}</DataTableCell>
                  <DataTableCell>{formatDate(inv.invoice_date)}</DataTableCell>
                  <DataTableCell>{formatCurrency(inv.grand_total)}</DataTableCell>
                  <DataTableCell>{formatCurrency(inv.balance_amount)}</DataTableCell>
                  <DataTableCell>
                    <Badge status={inv.payment_status} />
                  </DataTableCell>
                  <DataTableCell>
                    <OverdueDays days={inv.exceed_days} />
                  </DataTableCell>
                  <DataTableCell>
                    <div className="flex flex-wrap items-center gap-2">
                      {inv.status === "draft" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => finalizeMutation.mutate(inv.id)}
                        >
                          Finalize
                        </Button>
                      ) : null}
                      {canRecordPayment(inv) ? (
                        <Button size="sm" onClick={() => setPayInvoice(inv)}>
                          Pay
                        </Button>
                      ) : null}
                    </div>
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </table>
        </DataTable>
      )}

      {data && invoices.length > 0 ? (
        <Pagination
          page={data.current_page}
          totalPages={data.total_pages}
          totalCount={data.count}
          pageSize={data.page_size}
          onPageChange={setPage}
        />
      ) : null}

      <Modal open={open} onClose={() => setOpen(false)} title="New tax invoice" size="xl">
        <InvoiceForm onSuccess={() => setOpen(false)} />
      </Modal>

      <RecordPaymentModal
        open={!!payInvoice}
        onClose={() => setPayInvoice(null)}
        invoice={payInvoice}
      />
    </>
  );
}

function InvoiceForm({ onSuccess }: { onSuccess?: () => void }) {
  const [entity, setEntity] = useState("");
  const [customer, setCustomer] = useState("");
  const [date, setDate] = useState(toInputDate());
  const [lpo, setLpo] = useState("");
  const [drn, setDrn] = useState("");
  const [items, setItems] = useState<LineItemInput[]>([
    { description: "", unit_price: 0, quantity: 1 },
  ]);

  const mutation = useToastMutation({
    mutationFn: () =>
      invoicesApi.create({
        entity,
        customer,
        invoice_date: date,
        customer_lpo: lpo,
        drn,
        payment_terms_days: 30,
        vat_rate: "0.05",
        retention_rate: "0.10",
        late_fee_rate: "0.03",
        line_items: buildLineItemsPayload(items),
      }),
    successMessage: "Invoice created as draft.",
    invalidateKeys: [queryKeys.invoices.all],
    onSuccess: () => onSuccess?.(),
  });

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <EntitySelect value={entity} onChange={setEntity} />
        <CustomerSelect value={customer} onChange={setCustomer} />
        <div className="space-y-2">
          <Label>Invoice date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Customer LPO</Label>
          <Input value={lpo} onChange={(e) => setLpo(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>DRN</Label>
          <Input value={drn} onChange={(e) => setDrn(e.target.value)} />
        </div>
      </div>
      <LineItemsEditor items={items} onChange={setItems} />
      <div className="flex justify-end">
        <Button type="submit" isLoading={mutation.isPending}>
          Create invoice
        </Button>
      </div>
    </form>
  );
}
