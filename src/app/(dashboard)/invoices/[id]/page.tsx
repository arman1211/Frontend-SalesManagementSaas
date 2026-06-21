"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Wallet } from "lucide-react";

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
} from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useToastMutation } from "@/hooks/use-app-query";
import { buildLineItemsPayload, invoicesApi } from "@/lib/api/documents";
import { pdfApi } from "@/lib/api/pdf";
import { formatCurrency, formatDate, toInputDate } from "@/lib/format";
import { OverdueDays } from "@/components/invoices/overdue-days";
import { canRecordPayment } from "@/lib/payments";
import { APP_ROUTES } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";
import type { LineItemInput } from "@/types/api";

export default function InvoiceDetailPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <InvoiceDetailContent />
    </Suspense>
  );
}

function InvoiceDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [editOpen, setEditOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);

  const { data: invoice, isLoading } = useQuery({
    queryKey: queryKeys.invoices.detail(id),
    queryFn: () => invoicesApi.get(id),
  });

  useEffect(() => {
    if (searchParams.get("pay") === "1") {
      setPayOpen(true);
    }
  }, [searchParams]);

  const finalizeMutation = useToastMutation({
    mutationFn: () => invoicesApi.finalize(id),
    successMessage: "Invoice finalized.",
    invalidateKeys: [queryKeys.invoices.detail(id), queryKeys.invoices.all, queryKeys.dashboard],
    onSuccess: () => router.refresh(),
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!invoice) return null;

  const isDraft = invoice.status === "draft";
  const showPay = canRecordPayment(invoice);
  const payments = invoice.payments ?? [];

  const closePayModal = () => {
    setPayOpen(false);
    if (searchParams.get("pay")) {
      router.replace(`${APP_ROUTES.invoices}/${id}`);
    }
  };

  return (
    <>
      <DocumentDetailShell
        backHref={APP_ROUTES.invoices}
        backLabel="Invoices"
        title={`Tax Invoice #${invoice.invoice_number}`}
        subtitle={`${invoice.customer_name} · ${formatDate(invoice.invoice_date)}`}
        status={invoice.status}
        actions={
          <>
            <PdfActions
              pdfPath={pdfApi.invoice(id)}
              filename={`Tax-Invoice-${invoice.invoice_number}.pdf`}
            />
            {showPay ? (
              <Button size="sm" onClick={() => setPayOpen(true)}>
                <Wallet className="h-4 w-4" />
                Record payment
              </Button>
            ) : null}
            {isDraft ? (
              <>
                <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                  Edit draft
                </Button>
                <Button size="sm" onClick={() => finalizeMutation.mutate()} isLoading={finalizeMutation.isPending}>
                  Finalize
                </Button>
              </>
            ) : null}
          </>
        }
      >
        <MetaGrid
          items={[
            { label: "Customer", value: <Link href={`${APP_ROUTES.customers}/${invoice.customer}`} className="text-indigo-600 hover:underline">{invoice.customer_name}</Link> },
            { label: "Entity", value: invoice.entity_name ?? "—" },
            { label: "Due date", value: formatDate(invoice.due_date) },
            { label: "LPO", value: invoice.customer_lpo || "—" },
            { label: "DRN", value: invoice.drn || "—" },
            { label: "Payment status", value: <Badge status={invoice.payment_status} /> },
            { label: "Balance", value: formatCurrency(invoice.balance_amount) },
            { label: "Net due", value: formatCurrency(invoice.net_amount_due ?? invoice.balance_amount) },
            { label: "Days overdue", value: <OverdueDays days={invoice.exceed_days} /> },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h3 className="mb-3 font-semibold text-slate-900">Line items</h3>
              <LineItemsTable items={invoice.line_items ?? []} />
            </div>

            {payments.length > 0 ? (
              <div>
                <h3 className="mb-3 font-semibold text-slate-900">Payment history</h3>
                <DataTable>
                  <table className="min-w-full">
                    <DataTableHeader>
                      <DataTableHead>Date</DataTableHead>
                      <DataTableHead>Method</DataTableHead>
                      <DataTableHead>Reference</DataTableHead>
                      <DataTableHead className="text-right">Amount</DataTableHead>
                    </DataTableHeader>
                    <DataTableBody>
                      {payments.map((payment) => (
                        <DataTableRow key={payment.id}>
                          <DataTableCell>{formatDate(payment.payment_date)}</DataTableCell>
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
              </div>
            ) : null}
          </div>
          <TotalsCard
            rows={[
              { label: "Subtotal", value: formatCurrency(invoice.subtotal ?? 0) },
              { label: "VAT", value: formatCurrency(invoice.vat_amount ?? 0) },
              { label: "Grand total", value: formatCurrency(invoice.grand_total), highlight: true },
              { label: "Retention", value: formatCurrency(invoice.retention_amount ?? 0) },
              { label: "Received", value: formatCurrency(invoice.amount_received ?? 0) },
              { label: "Late fee", value: formatCurrency(invoice.late_fee_amount ?? 0) },
            ]}
          />
        </div>
      </DocumentDetailShell>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit invoice" size="xl">
        <InvoiceEditForm invoice={invoice} onSuccess={() => setEditOpen(false)} />
      </Modal>

      <RecordPaymentModal open={payOpen} onClose={closePayModal} invoice={invoice} />
    </>
  );
}

function InvoiceEditForm({
  invoice,
  onSuccess,
}: {
  invoice: Awaited<ReturnType<typeof invoicesApi.get>>;
  onSuccess?: () => void;
}) {
  const [entity, setEntity] = useState(invoice.entity ?? "");
  const [customer, setCustomer] = useState(invoice.customer);
  const [date, setDate] = useState(toInputDate(invoice.invoice_date));
  const [lpo, setLpo] = useState(invoice.customer_lpo ?? "");
  const [drn, setDrn] = useState(invoice.drn ?? "");
  const [items, setItems] = useState<LineItemInput[]>(
    (invoice.line_items ?? []).map((item) => ({
      description: item.description,
      unit_price: Number(item.unit_price),
      quantity: Number(item.quantity),
    })),
  );

  const mutation = useToastMutation({
    mutationFn: () =>
      invoicesApi.update(invoice.id, {
        entity,
        customer,
        invoice_date: date,
        customer_lpo: lpo,
        drn,
        line_items: buildLineItemsPayload(items),
      }),
    successMessage: "Invoice updated.",
    invalidateKeys: [queryKeys.invoices.detail(invoice.id), queryKeys.invoices.all],
    onSuccess: () => onSuccess?.(),
  });

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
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
        <Button type="submit" isLoading={mutation.isPending}>Save changes</Button>
      </div>
    </form>
  );
}
