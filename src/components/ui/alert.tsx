import { cn } from "@/lib/utils";

export function Alert({
  className,
  variant = "error",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "error" | "info";
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border px-4 py-3 text-sm",
        variant === "error" &&
          "border-red-200 bg-red-50 text-red-700",
        variant === "info" &&
          "border-indigo-200 bg-indigo-50 text-indigo-700",
        className,
      )}
      {...props}
    />
  );
}
