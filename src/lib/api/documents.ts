import {
  createOne,
  fetchList,
  fetchOne,
  postAction,
  updateOne,
} from "@/lib/api/helpers";
import type { Invoice, LineItemInput, ListParams, Quotation } from "@/types/api";

export const quotationsApi = {
  list: (params?: ListParams) => fetchList<Quotation>("/quotations/", params),
  get: (id: string) => fetchOne<Quotation>(`/quotations/${id}/`),
  create: (payload: Record<string, unknown>) =>
    createOne<Quotation, Record<string, unknown>>("/quotations/", payload),
  update: (id: string, payload: Record<string, unknown>) =>
    updateOne<Quotation, Record<string, unknown>>(`/quotations/${id}/`, payload),
  convertToInvoice: (id: string) =>
    postAction<Invoice>(`/quotations/${id}/convert-to-invoice/`),
};

export const invoicesApi = {
  list: (params?: ListParams & { payment_status?: string; status?: string }) =>
    fetchList<Invoice>("/invoices/", params),
  get: (id: string) => fetchOne<Invoice>(`/invoices/${id}/`),
  create: (payload: Record<string, unknown>) =>
    createOne<Invoice, Record<string, unknown>>("/invoices/", payload),
  update: (id: string, payload: Record<string, unknown>) =>
    updateOne<Invoice, Record<string, unknown>>(`/invoices/${id}/`, payload),
  finalize: (id: string) => postAction<Invoice>(`/invoices/${id}/finalize/`),
  outstanding: (params?: ListParams) =>
    fetchList<Invoice>("/invoices/outstanding/", params),
  overdue: (params?: ListParams) => fetchList<Invoice>("/invoices/overdue/", params),
};

export function buildLineItemsPayload(items: LineItemInput[]) {
  return items.map((item, index) => ({
    serial_number: index + 1,
    description: item.description,
    unit_price: item.unit_price,
    quantity: item.quantity,
  }));
}
