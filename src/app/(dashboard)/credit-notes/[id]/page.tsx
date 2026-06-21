"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  DocumentDetailShell,
  MetaGrid,
  TotalsCard,
} from "@/components/documents/document-detail-shell";
import { LineItemsTable } from "@/components/documents/line-items-table";
import { PdfActions } from "@/components/documents/pdf-actions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToastMutation } from "@/hooks/use-app-query";
import { pdfApi } from "@/lib/api/pdf";
import { creditNotesApi } from "@/lib/api/operations";
import { formatCurrency, formatDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";

export default function CreditNoteDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: note, isLoading } = useQuery({
    queryKey: queryKeys.creditNotes.detail(id),
    queryFn: () => creditNotesApi.get(id),
  });

  const issueMutation = useToastMutation({
    mutationFn: () => creditNotesApi.issue(id),
    successMessage: "Credit note issued.",
    invalidateKeys: [queryKeys.creditNotes.detail(id), queryKeys.creditNotes.all, queryKeys.invoices.all],
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!note) return null;

  return (
    <DocumentDetailShell
      backHref={APP_ROUTES.creditNotes}
      backLabel="Credit Notes"
      title={`Credit Note #${note.credit_note_number}`}
      subtitle={`${note.customer_name} · ${formatDate(note.credit_note_date)}`}
      status={note.status}
      actions={
        <>
          <PdfActions
            pdfPath={pdfApi.creditNote(id)}
            filename={`Credit-Note-${note.credit_note_number}.pdf`}
          />
          {note.status === "draft" ? (
            <Button size="sm" onClick={() => issueMutation.mutate()} isLoading={issueMutation.isPending}>
              Issue credit note
            </Button>
          ) : null}
        </>
      }
    >
      <MetaGrid
        items={[
          { label: "Customer", value: <Link href={`${APP_ROUTES.customers}/${note.customer}`} className="text-indigo-600 hover:underline">{note.customer_name}</Link> },
          { label: "Original invoice", value: <Link href={`${APP_ROUTES.invoices}/${note.original_invoice}`} className="text-indigo-600 hover:underline">#{note.invoice_number}</Link> },
          { label: "Reason", value: note.reason || "—" },
          { label: "Credit amount", value: formatCurrency(note.grand_total) },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h3 className="mb-3 font-semibold text-slate-900">Line items</h3>
          <LineItemsTable items={note.line_items ?? []} />
        </div>
        <TotalsCard
          rows={[
            { label: "Subtotal", value: formatCurrency(note.subtotal ?? 0) },
            { label: "VAT", value: formatCurrency(note.vat_amount ?? 0) },
            { label: "Credit total", value: formatCurrency(note.grand_total), highlight: true },
          ]}
        />
      </div>
    </DocumentDetailShell>
  );
}
