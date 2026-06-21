export type UserRole =
  | "super_admin"
  | "tenant_admin"
  | "accountant"
  | "account_manager"
  | "technician"
  | "viewer";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  role: UserRole;
  tenant: string;
  tenant_name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
  phone?: string;
  tenant_name: string;
}

export interface ApiErrorBody {
  success?: boolean;
  status_code?: number;
  errors?: Record<string, string | string[]> | string;
  detail?: string;
}
