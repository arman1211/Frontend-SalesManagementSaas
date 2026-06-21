export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

export const AUTH_ROUTES = {
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
} as const;

export const TOKEN_KEYS = {
  access: "sms_access_token",
  refresh: "sms_refresh_token",
} as const;

export const DEFAULT_PAGE_SIZE = 20;
