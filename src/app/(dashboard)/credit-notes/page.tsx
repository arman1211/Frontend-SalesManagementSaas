"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus } from "lucide-react";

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
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useToastMutation } from "@/hooks/use-app-query";
import { creditNotesApi, paymentsApi } from "@/lib/api/operations";
import { invoicesApi } from "@/lib/api/documents";
import { DEFAULT_PAGE_SIZE } from "@/lib/constants";
import { formatCurrency, formatDate, toInputDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

export default function CreditNotesPage() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.creditNotes.list({ page }),
    queryFn: () => creditNotesApi.list({ page, page_size: DEFAULT_PAGE_SIZE }),
  });

  const issueMutation = useToastMutation({
    mutationFn: creditNotesApi.issue,
    successMessage: "Credit note issued.",
    invalidateKeys: [queryKeys.creditNotes.all, queryKeys.invoices.all],
  });

  const notes = data?.results ?? [];

  return (
    <>
      <PageHeader
        title="Credit Notes"
        description="Issue tax credit notes linked to invoices."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            New credit note
          </Button>
        }
      />

      {isLoading ? (
        <TableSkeleton />
      ) : notes.length === 0 ? (
        <EmptyState
          title="No credit notes"
          description="Create a credit note from an existing invoice."
          actionLabel="New credit note"
          onAction={() => setOpen(true)}
        />
      ) : (
        <DataTable>
          <table className="min-w-full">
            <DataTableHeader>
              <DataTableHead>CN #</DataTableHead>
              <DataTableHead>Customer</DataTableHead>
              <DataTableHead>Invoice</DataTableHead>
              <DataTableHead>Date</DataTableHead>
              <DataTableHead>Amount</DataTableHead>
              <DataTableHead>Status</DataTableHead>
              <DataTableHead>Actions</DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {notes.map((note) => (
                <DataTableRow key={note.id}>
                  <DataTableCell>
                    <Link href={`${APP_ROUTES.creditNotes}/${note.id}`} className="text-indigo-600 hover:underline">
                      #{note.credit_note_number}
                    </Link>
                  </DataTableCell>
                  <DataTableCell>{note.customer_name}</DataTableCell>
                  <DataTableCell>#{note.invoice_number}</DataTableCell>
                  <DataTableCell>{formatDate(note.credit_note_date)}</DataTableCell>
                  <DataTableCell>{formatCurrency(note.grand_total)}</DataTableCell>
                  <DataTableCell>
                    <Badge status={note.status} />
                  </DataTableCell>
                  <DataTableCell>
                    {note.status === "draft" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => issueMutation.mutate(note.id)}
                      >
                        Issue
                      </Button>
                    ) : null}
                  </DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </table>
        </DataTable>
      )}

      {data && notes.length > 0 ? (
        <Pagination
          page={data.current_page}
          totalPages={data.total_pages}
          totalCount={data.count}
          pageSize={data.page_size}
          onPageChange={setPage}
        />
      ) : null}

      <Modal open={open} onClose={() => setOpen(false)} title="New credit note">
        <CreditNoteForm onSuccess={() => setOpen(false)} />
      </Modal>
    </>
  );
}

function CreditNoteForm({ onSuccess }: { onSuccess?: () => void }) {
  const [invoiceId, setInvoiceId] = useState("");
  const [date, setDate] = useState(toInputDate());
  const [reason, setReason] = useState("");

  const { data: invoices } = useQuery({
    queryKey: queryKeys.invoices.list({ page_size: 100 }),
    queryFn: () => invoicesApi.list({ page_size: 100 }),
  });

  const mutation = useToastMutation({
    mutationFn: () =>
      creditNotesApi.create({
        original_invoice: invoiceId,
        credit_note_date: date,
        reason,
      }),
    successMessage: "Credit note created.",
    invalidateKeys: [queryKeys.creditNotes.all],
    onSuccess: () => onSuccess?.(),
  });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="space-y-2">
        <Label>Original invoice</Label>
        <Select value={invoiceId} onChange={(e) => setInvoiceId(e.target.value)}>
          <option value="">Select invoice</option>
          {(invoices?.results ?? []).map((inv) => (
            <option key={inv.id} value={inv.id}>
              #{inv.invoice_number} — {inv.customer_name} ({formatCurrency(inv.grand_total)})
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Credit note date</Label>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>Reason</Label>
        <Input value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
      <Button type="submit" isLoading={mutation.isPending} className="w-full">
        Create credit note
      </Button>
    </form>
  );
}
