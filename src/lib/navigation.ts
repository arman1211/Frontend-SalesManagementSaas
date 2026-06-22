import { AUTH_ROUTES } from "@/lib/constants";

export const APP_ROUTES = {
  dashboard: "/dashboard",
  customers: "/customers",
  customerImport: "/customers/import",
  quotations: "/quotations",
  invoices: "/invoices",
  serviceReports: "/service-reports",
  warrantyCertificates: "/warranty-certificates",
  creditNotes: "/credit-notes",
  payments: "/payments",
  reports: "/reports",
  settings: "/settings",
  login: AUTH_ROUTES.login,
  register: AUTH_ROUTES.register,
} as const;

export const NAV_ITEMS = [
  { href: APP_ROUTES.dashboard, label: "Dashboard", icon: "LayoutDashboard" },
  { href: APP_ROUTES.customers, label: "Customers", icon: "Users" },
  { href: APP_ROUTES.quotations, label: "Quotations", icon: "FileText" },
  { href: APP_ROUTES.invoices, label: "Invoices", icon: "Receipt" },
  { href: APP_ROUTES.serviceReports, label: "Service Reports", icon: "ClipboardCheck" },
  { href: APP_ROUTES.warrantyCertificates, label: "Warranty Certificates", icon: "ShieldCheck" },
  { href: APP_ROUTES.creditNotes, label: "Credit Notes", icon: "FileMinus" },
  { href: APP_ROUTES.payments, label: "Payments", icon: "Wallet" },
  { href: APP_ROUTES.reports, label: "Reports", icon: "BarChart3" },
  { href: APP_ROUTES.settings, label: "Settings", icon: "Settings" },
] as const;
