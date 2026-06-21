export function formatCurrency(value: string | number | null | undefined) {
  const num = Number(value ?? 0);
  return new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatStatus(status: string) {
  return status.replace(/_/g, " ");
}

export function formatOverdueDays(days: number | null | undefined) {
  if (!days || days <= 0) return "—";
  return `${days} day${days === 1 ? "" : "s"}`;
}

export function toInputDate(value?: string) {
  if (!value) return new Date().toISOString().slice(0, 10);
  return value.slice(0, 10);
}
