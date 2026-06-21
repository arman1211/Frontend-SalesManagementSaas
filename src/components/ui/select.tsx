import { cn } from "@/lib/utils";

export function Select({
  className,
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }) {
  return (
    <select
      className={cn(
        "flex h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
        error
          ? "border-red-500 focus-visible:ring-red-500"
          : "border-slate-300 focus-visible:ring-indigo-500",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
