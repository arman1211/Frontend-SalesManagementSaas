import { apiClient } from "@/lib/api/client";
import { fetchOne, updateOne } from "@/lib/api/helpers";

export interface TenantSettings {
  id: string;
  name: string;
  slug: string;
  legal_name: string;
  trn: string;
  email: string;
  phone: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  country: string;
  logo: string | null;
  status: string;
  default_vat_rate: string;
  default_payment_terms_days: number;
  default_retention_rate: string;
  default_late_fee_rate: string;
  bank_name: string;
  bank_account_name: string;
  bank_account_number: string;
  bank_iban: string;
  default_payment_terms_text: string;
  default_terms_and_conditions: string;
  created_at: string;
  updated_at: string;
}

export const tenantApi = {
  get: () => fetchOne<TenantSettings>("/tenants/me/"),
  update: (payload: Partial<TenantSettings>) =>
    updateOne<TenantSettings, Partial<TenantSettings>>("/tenants/me/", payload),
  updateWithLogo: async (formData: FormData) => {
    const { data } = await apiClient.patch<TenantSettings>("/tenants/me/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
};
