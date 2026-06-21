"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import {
  CustomerSelect,
  EntitySelect,
} from "@/components/forms/entity-customer-select";
import { LineItemsEditor } from "@/components/forms/line-items-editor";
import {
  DocumentDetailShell,
  MetaGrid,
  TotalsCard,
} from "@/components/documents/document-detail-shell";
import { LineItemsTable } from "@/components/documents/line-items-table";
import { PdfActions } from "@/components/documents/pdf-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToastMutation } from "@/hooks/use-app-query";
import { buildLineItemsPayload, quotationsApi } from "@/lib/api/documents";
import { pdfApi } from "@/lib/api/pdf";
import { formatCurrency, formatDate, toInputDate } from "@/lib/format";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";
import type { LineItemInput } from "@/types/api";

export default function QuotationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);

  const { data: quote, isLoading } = useQuery({
    queryKey: queryKeys.quotations.detail(id),
    queryFn: () => quotationsApi.get(id),
  });

  const convertMutation = useToastMutation({
    mutationFn: () => quotationsApi.convertToInvoice(id),
    successMessage: "Quotation converted to invoice.",
    invalidateKeys: [queryKeys.quotations.detail(id), queryKeys.quotations.all, queryKeys.invoices.all],
    onSuccess: (invoice) => {
      router.push(`${APP_ROUTES.invoices}/${invoice.id}`);
    },
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!quote) return null;

  const isDraft = quote.status === "draft";

  return (
    <>
      <DocumentDetailShell
        backHref={APP_ROUTES.quotations}
        backLabel="Quotations"
        title={`Quotation ${quote.reference_number}`}
        subtitle={`${quote.customer_name} · ${formatDate(quote.quotation_date)}`}
        status={quote.status}
        actions={
          <>
            <PdfActions
              pdfPath={pdfApi.quotation(id)}
              filename={`Quotation-${quote.reference_number}.pdf`}
            />
            {isDraft ? (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                Edit draft
              </Button>
            ) : null}
            {quote.status !== "converted" ? (
              <Button size="sm" onClick={() => convertMutation.mutate()} isLoading={convertMutation.isPending}>
                Convert to invoice
              </Button>
            ) : null}
          </>
        }
      >
        <MetaGrid
          items={[
            { label: "Customer", value: <Link href={`${APP_ROUTES.customers}/${quote.customer}`} className="text-indigo-600 hover:underline">{quote.customer_name}</Link> },
            { label: "Entity", value: quote.entity_name ?? "—" },
            { label: "Valid until", value: formatDate(quote.valid_until) },
            { label: "Attention", value: quote.attention_person || "—" },
            { label: "LPO", value: quote.customer_lpo || "—" },
            { label: "Payment terms", value: `${quote.payment_terms_days ?? 30} days` },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h3 className="mb-3 font-semibold text-slate-900">Line items</h3>
            <LineItemsTable items={quote.line_items ?? []} />
          </div>
          <TotalsCard
            rows={[
              { label: "Subtotal", value: formatCurrency(quote.subtotal ?? 0) },
              { label: "VAT", value: formatCurrency(quote.vat_amount ?? 0) },
              { label: "Grand total", value: formatCurrency(quote.grand_total), highlight: true },
            ]}
          />
        </div>
      </DocumentDetailShell>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit quotation" size="xl">
        <QuotationEditForm quote={quote} onSuccess={() => setEditOpen(false)} />
      </Modal>
    </>
  );
}

function QuotationEditForm({
  quote,
  onSuccess,
}: {
  quote: Awaited<ReturnType<typeof quotationsApi.get>>;
  onSuccess?: () => void;
}) {
  const [entity, setEntity] = useState(quote.entity ?? "");
  const [customer, setCustomer] = useState(quote.customer);
  const [date, setDate] = useState(toInputDate(quote.quotation_date));
  const [attention, setAttention] = useState(quote.attention_person ?? "");
  const [lpo, setLpo] = useState(quote.customer_lpo ?? "");
  const [notes, setNotes] = useState(quote.notes ?? "");
  const [items, setItems] = useState<LineItemInput[]>(
    (quote.line_items ?? []).map((item) => ({
      description: item.description,
      unit_price: Number(item.unit_price),
      quantity: Number(item.quantity),
    })),
  );

  const mutation = useToastMutation({
    mutationFn: () =>
      quotationsApi.update(quote.id, {
        entity,
        customer,
        quotation_date: date,
        attention_person: attention,
        customer_lpo: lpo,
        notes,
        line_items: buildLineItemsPayload(items),
      }),
    successMessage: "Quotation updated.",
    invalidateKeys: [queryKeys.quotations.detail(quote.id), queryKeys.quotations.all],
    onSuccess: () => onSuccess?.(),
  });

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <EntitySelect value={entity} onChange={setEntity} />
        <CustomerSelect value={customer} onChange={setCustomer} />
        <div className="space-y-2">
          <Label>Quotation date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Attention person</Label>
          <Input value={attention} onChange={(e) => setAttention(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Customer LPO</Label>
          <Input value={lpo} onChange={(e) => setLpo(e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Notes</Label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>
      <LineItemsEditor items={items} onChange={setItems} />
      <div className="flex justify-end">
        <Button type="submit" isLoading={mutation.isPending}>Save changes</Button>
      </div>
    </form>
  );
}
