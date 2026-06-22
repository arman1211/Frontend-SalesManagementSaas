export interface PaginatedResponse<T> {
  count: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ListParams extends Record<string, string | number | undefined> {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
}

export type DocumentStatus =
  | "draft"
  | "sent"
  | "issued"
  | "paid"
  | "unpaid"
  | "overdue"
  | "cancelled"
  | "accepted"
  | "converted"
  | "completed"
  | "active"
  | "inactive";

export interface LineItem {
  id?: string;
  serial_number?: number;
  description: string;
  unit_price: string | number;
  quantity: string | number;
  line_total?: string;
}

export interface LineItemInput {
  description: string;
  unit_price: number;
  quantity: number;
  serial_number?: number;
}

export interface CompanyEntity {
  id: string;
  name: string;
  legal_name: string;
  trn: string;
  is_default: boolean;
  next_invoice_number: number;
}

export interface Customer {
  id: string;
  customer_code: string | null;
  name: string;
  trn: string;
  email: string;
  phone: string;
  city: string;
  country?: string;
  address_line_1?: string;
  address_line_2?: string;
  status: string;
  default_payment_terms_days?: number | null;
  notes?: string;
  created_at: string;
}

export interface CustomerDetail extends Customer {
  retention_rate?: string | null;
  late_fee_rate?: string | null;
  contacts: Array<{
    id: string;
    name: string;
    designation: string;
    email: string;
    phone: string;
    is_primary: boolean;
  }>;
  updated_at: string;
}

export interface CustomerOverview {
  customer: CustomerDetail;
  account_summary: {
    total_invoiced: string;
    total_paid: string;
    total_credited: string;
    closing_balance: string;
  };
  outstanding_balance: string;
  transactions: Array<{
    date: string;
    type: string;
    reference: string;
    description: string;
    debit: string;
    credit: string;
    balance: string;
  }>;
  quotations: Array<{
    id: string;
    reference_number: string;
    quotation_date: string;
    grand_total: string;
    status: string;
  }>;
  invoices: Array<{
    id: string;
    invoice_number: number;
    invoice_date: string;
    grand_total: string;
    balance_amount: string;
    payment_status: string;
    status: string;
    exceed_days: number;
  }>;
  service_reports: Array<{
    id: string;
    reference_number: string;
    report_date: string;
    status: string;
    job_status: string;
  }>;
  credit_notes: Array<{
    id: string;
    credit_note_number: number;
    credit_note_date: string;
    grand_total: string;
    status: string;
  }>;
  payments: Array<{
    id: string;
    payment_date: string;
    amount: string;
    payment_method: string;
    invoice_id: string;
    invoice_number: number;
  }>;
}

export interface Quotation {
  id: string;
  reference_number: string;
  quotation_date: string;
  valid_until: string | null;
  customer: string;
  customer_name: string;
  entity: string;
  entity_name?: string;
  grand_total: string;
  status: string;
  line_items?: LineItem[];
  attention_person?: string;
  customer_lpo?: string;
  payment_terms_days?: number;
  vat_rate?: string;
  discount_amount?: string;
  subtotal?: string;
  net_total?: string;
  vat_amount?: string;
  notes?: string;
}

export interface Invoice {
  id: string;
  invoice_number: number;
  invoice_date: string;
  due_date: string | null;
  customer: string;
  customer_name: string;
  entity?: string;
  entity_name?: string;
  customer_lpo: string;
  drn: string;
  grand_total: string;
  balance_amount: string;
  net_amount_due?: string;
  payment_status: "paid" | "unpaid";
  exceed_days: number;
  status: string;
  line_items?: LineItem[];
  retention_amount?: string;
  amount_received?: string;
  late_fee_amount?: string;
  vat_amount?: string;
  subtotal?: string;
  net_total?: string;
  notes?: string;
  payment_terms_days?: number;
  updated_at?: string;
  payments?: InvoicePayment[];
}

export interface InvoicePayment {
  id: string;
  payment_date: string;
  amount: string;
  payment_method: string;
  reference_number: string;
  bank_name?: string;
  notes?: string;
}

export interface ServiceReport {
  id: string;
  reference_number: string;
  report_date: string;
  customer: string;
  customer_name: string;
  entity?: string;
  entity_name?: string;
  customer_lpo: string;
  drn: string;
  job_status: string;
  status: string;
  equipment_details?: string;
  work_description?: string;
  site_location?: string;
  technician_name?: string;
  completion_date?: string | null;
  recommendations?: string;
}

export interface WarrantyItemInput {
  serial_number?: number;
  product_name: string;
  specification?: string;
  identifier?: string;
  location?: string;
  site_reference?: string;
  location_display?: string;
}

export interface WarrantyCertificate {
  id: string;
  reference_number: string;
  certificate_date: string;
  customer: string;
  customer_name: string;
  entity?: string;
  entity_name?: string;
  service_report?: string | null;
  service_report_ref?: string | null;
  project_name?: string;
  attention_person?: string;
  drn?: string;
  finishing_date?: string | null;
  warranty_end_date?: string | null;
  customer_lpo?: string;
  service_report_reference?: string;
  work_title?: string;
  work_description?: string;
  warranty_months?: number;
  warranty_statement?: string;
  signatory_name?: string;
  signatory_phone?: string;
  signatory_email?: string;
  status: string;
  notes?: string;
  items?: WarrantyItemInput[];
  items_summary?: string;
}

export interface CreditNote {
  id: string;
  credit_note_number: number;
  credit_note_date: string;
  customer: string;
  customer_name: string;
  original_invoice: string;
  invoice_number: number;
  grand_total: string;
  status: string;
  line_items?: LineItem[];
  reason?: string;
  subtotal?: string;
  vat_amount?: string;
}

export interface Payment {
  id: string;
  payment_date: string;
  amount: string;
  payment_method: string;
  reference_number: string;
  customer: string;
  customer_name: string;
  invoice: string;
  invoice_number: number;
}

export interface DashboardData {
  total_outstanding: string;
  total_overdue: string;
  unpaid_invoice_count: number;
  overdue_invoice_count: number;
  month_revenue: string;
  month_collected: string;
  quotation_pipeline: { draft: number; sent: number; accepted: number };
  recent_invoices: Array<{
    id: string;
    invoice_number: number;
    customer__name: string;
    grand_total: string;
    payment_status: string;
    invoice_date: string;
  }>;
  recent_payments: Array<{
    id: string;
    amount: string;
    payment_date: string;
    customer__name: string;
    invoice_id: string;
    invoice__invoice_number: number;
  }>;
  top_debtors: Array<{
    customer_id: string;
    customer_name: string;
    balance: string;
    invoice_count: number;
  }>;
}

export interface AgingReport {
  summary: Record<string, string>;
  total_outstanding: string;
  invoices: Array<{
    invoice_id: string;
    invoice_number: number;
    customer_name: string;
    due_date: string;
    exceed_days: number;
    net_amount_due: string;
    bucket: string;
  }>;
}
