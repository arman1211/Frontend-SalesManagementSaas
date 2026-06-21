"use client";

import { Modal } from "@/components/ui/modal";
import { RecordPaymentForm } from "@/components/payments/record-payment-form";
import type { PayableInvoice } from "@/lib/payments";

export function RecordPaymentModal({
  open,
  onClose,
  invoice,
}: {
  open: boolean;
  onClose: () => void;
  invoice?: PayableInvoice | null;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        invoice
          ? `Record payment · Invoice #${invoice.invoice_number}`
          : "Record payment"
      }
    >
      <RecordPaymentForm invoice={invoice} onSuccess={onClose} />
    </Modal>
  );
}
