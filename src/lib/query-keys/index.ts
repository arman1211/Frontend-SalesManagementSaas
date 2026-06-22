export const queryKeys = {
  dashboard: ["dashboard"] as const,
  tenant: ["tenant"] as const,
  customers: {
    all: ["customers"] as const,
    list: (params?: unknown) => ["customers", "list", params] as const,
    detail: (id: string) => ["customers", id] as const,
  },
  entities: ["entities"] as const,
  quotations: {
    all: ["quotations"] as const,
    list: (params?: unknown) => ["quotations", "list", params] as const,
    detail: (id: string) => ["quotations", id] as const,
  },
  invoices: {
    all: ["invoices"] as const,
    list: (params?: unknown) => ["invoices", "list", params] as const,
    detail: (id: string) => ["invoices", id] as const,
  },
  serviceReports: {
    all: ["service-reports"] as const,
    list: (params?: unknown) => ["service-reports", "list", params] as const,
    detail: (id: string) => ["service-reports", id] as const,
  },
  warrantyCertificates: {
    all: ["warranty-certificates"] as const,
    list: (params?: unknown) => ["warranty-certificates", "list", params] as const,
    detail: (id: string) => ["warranty-certificates", id] as const,
  },
  creditNotes: {
    all: ["credit-notes"] as const,
    list: (params?: unknown) => ["credit-notes", "list", params] as const,
    detail: (id: string) => ["credit-notes", id] as const,
  },
  payments: {
    all: ["payments"] as const,
    list: (params?: unknown) => ["payments", "list", params] as const,
  },
  reports: {
    aging: ["reports", "aging"] as const,
    vat: (params?: unknown) => ["reports", "vat", params] as const,
    collections: (params?: unknown) => ["reports", "collections", params] as const,
    sales: (params?: unknown) => ["reports", "sales", params] as const,
    statement: (customer: string, params?: unknown) =>
      ["reports", "statement", customer, params] as const,
  },
};
