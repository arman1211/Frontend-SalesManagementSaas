export interface PayableInvoice {
  id: string;
  invoice_number: number;
  customer_name: string;
  balance_amount: string;
  net_amount_due?: string;
  status: string;
  payment_status: string;
}

export function getInvoiceBalanceDue(invoice: Pick<PayableInvoice, "balance_amount" | "net_amount_due">) {
  return Number(invoice.net_amount_due ?? invoice.balance_amount ?? 0);
}

export function canRecordPayment(
  invoice: Pick<PayableInvoice, "status" | "payment_status" | "balance_amount" | "net_amount_due">,
) {
  return (
    invoice.status !== "draft" &&
    invoice.status !== "cancelled" &&
    invoice.payment_status === "unpaid" &&
    getInvoiceBalanceDue(invoice) > 0
  );
}
