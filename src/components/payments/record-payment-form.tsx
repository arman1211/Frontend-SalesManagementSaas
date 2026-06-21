"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useToastMutation } from "@/hooks/use-app-query";
import { invoicesApi } from "@/lib/api/documents";
import { paymentsApi } from "@/lib/api/operations";
import { formatCurrency, toInputDate } from "@/lib/format";
import { getInvoiceBalanceDue, type PayableInvoice } from "@/lib/payments";
import { queryKeys } from "@/lib/query-keys";

export function RecordPaymentForm({
  invoice: presetInvoice,
  onSuccess,
}: {
  invoice?: PayableInvoice | null;
  onSuccess?: () => void;
}) {
  const [invoiceId, setInvoiceId] = useState(presetInvoice?.id ?? "");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(toInputDate());
  const [method, setMethod] = useState("bank_transfer");
  const [reference, setReference] = useState("");
  const [bankName, setBankName] = useState("");

  const { data: invoices } = useQuery({
    queryKey: queryKeys.invoices.list({ unpaid: true }),
    queryFn: () => invoicesApi.list({ payment_status: "unpaid", page_size: 100 }),
    enabled: !presetInvoice,
  });

  const unpaidInvoices = invoices?.results ?? [];
  const selectedInvoice =
    presetInvoice ?? unpaidInvoices.find((inv) => inv.id === invoiceId) ?? null;
  const balanceDue = selectedInvoice ? getInvoiceBalanceDue(selectedInvoice) : 0;

  useEffect(() => {
    if (presetInvoice) {
      setInvoiceId(presetInvoice.id);
      setAmount(String(getInvoiceBalanceDue(presetInvoice)));
    }
  }, [presetInvoice]);

  const mutation = useToastMutation({
    mutationFn: () =>
      paymentsApi.create({
        invoice: invoiceId,
        amount,
        payment_date: date,
        payment_method: method,
        reference_number: reference,
        bank_name: bankName,
      }),
    successMessage: "Payment recorded successfully.",
    invalidateKeys: [
      queryKeys.payments.all,
      queryKeys.invoices.all,
      queryKeys.customers.all,
      queryKeys.dashboard,
      ...(invoiceId ? [queryKeys.invoices.detail(invoiceId)] : []),
    ],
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
      {presetInvoice ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
          <p className="font-medium text-slate-900">
            Invoice #{presetInvoice.invoice_number}
          </p>
          <p className="mt-1 text-slate-600">{presetInvoice.customer_name}</p>
          <p className="mt-2 font-semibold text-slate-900">
            Balance due: {formatCurrency(balanceDue)}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <Label>Invoice</Label>
          <Select
            value={invoiceId}
            onChange={(e) => {
              const nextId = e.target.value;
              setInvoiceId(nextId);
              const inv = unpaidInvoices.find((item) => item.id === nextId);
              if (inv) {
                setAmount(String(getInvoiceBalanceDue(inv)));
              }
            }}
          >
            <option value="">Select invoice</option>
            {unpaidInvoices.map((inv) => (
              <option key={inv.id} value={inv.id}>
                #{inv.invoice_number} — {inv.customer_name} (Bal:{" "}
                {formatCurrency(getInvoiceBalanceDue(inv))})
              </option>
            ))}
          </Select>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <div className="flex items-end justify-between gap-3">
            <div className="flex-1 space-y-2">
              <Label>Amount (AED)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            {balanceDue > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => setAmount(String(balanceDue))}
              >
                Full balance
              </Button>
            ) : null}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Payment date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Method</Label>
          <Select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="bank_transfer">Bank transfer</option>
            <option value="cash">Cash</option>
            <option value="cheque">Cheque</option>
            <option value="card">Card</option>
            <option value="other">Other</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Reference</Label>
          <Input
            placeholder="Cheque / txn ref"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Bank name</Label>
          <Input
            placeholder="Optional"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
          />
        </div>
      </div>

      <Button
        type="submit"
        isLoading={mutation.isPending}
        className="w-full"
        disabled={!invoiceId}
      >
        Record payment
      </Button>
    </form>
  );
}
