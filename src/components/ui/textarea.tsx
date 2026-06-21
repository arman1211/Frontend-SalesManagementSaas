import { cn } from "@/lib/utils";

export function Textarea({
  className,
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }) {
  return (
    <textarea
      className={cn(
        "flex min-h-24 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900",
        "placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1",
        error
          ? "border-red-500 focus-visible:ring-red-500"
          : "border-slate-300 focus-visible:ring-indigo-500",
        className,
      )}
      {...props}
    />
  );
}
