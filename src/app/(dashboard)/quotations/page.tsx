"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus } from "lucide-react";

import {
  CustomerSelect,
  EntitySelect,
} from "@/components/forms/entity-customer-select";
import { LineItemsEditor } from "@/components/forms/line-items-editor";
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
  SearchBar,
} from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useToastMutation } from "@/hooks/use-app-query";
import { buildLineItemsPayload, quotationsApi } from "@/lib/api/documents";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatCurrency, formatDate, toInputDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";
import type { LineItemInput } from "@/types/api";

export default function QuotationsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.quotations.list({ search, page }),
    queryFn: () =>
      quotationsApi.list({ search, page, page_size: DEFAULT_PAGE_SIZE }),
  });

  const convertMutation = useToastMutation({
    mutationFn: quotationsApi.convertToInvoice,
    successMessage: "Quotation converted to invoice.",
    invalidateKeys: [queryKeys.quotations.all, queryKeys.invoices.all],
  });

  const quotes = data?.results ?? [];

  return (
    <>
      <PageHeader
        title="Quotations"
        description="Create and manage customer quotations."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New quotation
          </Button>
        }
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search quotations..."
        />
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : quotes.length === 0 ? (
        <EmptyState
          title="No quotations"
          description="Create a quotation to send to your customer."
          actionLabel="New quotation"
          onAction={() => setOpen(true)}
        />
      ) : (
        <DataTable>
          <table className="min-w-full">
            <DataTableHeader>
              <DataTableHead>Reference</DataTableHead>
              <DataTableHead>Customer</DataTableHead>
              <DataTableHead>Date</DataTableHead>
              <DataTableHead>Total</DataTableHead>
              <DataTableHead>Status</DataTableHead>
              <DataTableHead>Actions</DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {quotes.map((q) => (
                <DataTableRow key={q.id}>
                  <DataTableCell className="font-medium">
                    <Link href={`${APP_ROUTES.quotations}/${q.id}`} className="text-indigo-600 hover:underline">
                      {q.reference_number}
                    </Link>
                  </DataTableCell>
                  <DataTableCell>{q.customer_name}</DataTableCell>
                  <DataTableCell>{formatDate(q.quotation_date)}</DataTableCell>
                  <DataTableCell>{formatCurrency(q.grand_total)}</DataTableCell>
                  <DataTableCell>
                    <Badge status={q.status} />
                  </DataTableCell>
                  <DataTableCell>
                    {q.status !== "converted" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => convertMutation.mutate(q.id)}
                        isLoading={convertMutation.isPending}
                      >
                        To invoice
                      </Button>
                    ) : null}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </table>
        </DataTable>
      )}

      {data && quotes.length > 0 ? (
        <Pagination
          page={data.current_page}
          totalPages={data.total_pages}
          totalCount={data.count}
          pageSize={data.page_size}
          onPageChange={setPage}
        />
      ) : null}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New quotation"
        size="xl"
      >
        <QuotationForm onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function QuotationForm({ onSuccess }: { onSuccess?: () => void }) {
  const [entity, setEntity] = useState("");
  const [customer, setCustomer] = useState("");
  const [date, setDate] = useState(toInputDate());
  const [lpo, setLpo] = useState("");
  const [items, setItems] = useState<LineItemInput[]>([
    { description: "", unit_price: 0, quantity: 1 },
  ]);

  const mutation = useToastMutation({
    mutationFn: () =>
      quotationsApi.create({
        entity,
        customer,
        quotation_date: date,
        customer_lpo: lpo,
        payment_terms_days: 30,
        vat_rate: "0.05",
        line_items: buildLineItemsPayload(items),
      }),
    successMessage: "Quotation created successfully.",
    invalidateKeys: [queryKeys.quotations.all],
    onSuccess: () => onSuccess?.(),
  });

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!entity || !customer) return;
        mutation.mutate();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <EntitySelect value={entity} onChange={setEntity} />
        <CustomerSelect value={customer} onChange={setCustomer} />
        <div className="space-y-2">
          <Label>Quotation date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Customer LPO</Label>
          <Input value={lpo} onChange={(e) => setLpo(e.target.value)} />
        </div>
      </div>
      <LineItemsEditor items={items} onChange={setItems} />
      <div className="flex justify-end">
        <Button type="submit" isLoading={mutation.isPending}>
          Create quotation
        </Button>
      </div>
    </form>
  );
}
