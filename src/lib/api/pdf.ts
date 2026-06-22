import { apiClient } from "@/lib/api/client";

export async function openDocumentPdf(path: string) {
  const { data } = await apiClient.get(path, { responseType: "blob" });
  const url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function downloadDocumentPdf(path: string, filename: string) {
  const { data } = await apiClient.get(path, { responseType: "blob" });
  const url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const pdfApi = {
  invoice: (id: string) => `/invoices/${id}/pdf/`,
  quotation: (id: string) => `/quotations/${id}/pdf/`,
  serviceReport: (id: string) => `/service-reports/${id}/pdf/`,
  warrantyCertificate: (id: string) => `/warranty-certificates/${id}/pdf/`,
  creditNote: (id: string) => `/credit-notes/${id}/pdf/`,
};
