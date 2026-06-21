import { cn } from "@/lib/utils";
import { formatOverdueDays } from "@/lib/format";

export function OverdueDays({
  days,
  className,
}: {
  days: number | null | undefined;
  className?: string;
}) {
  const text = formatOverdueDays(days);
  const isOverdue = Boolean(days && days > 0);

  return (
    <span
      className={cn(
        isOverdue ? "font-medium text-red-600" : "text-slate-400",
        className,
      )}
    >
      {text}
    </span>
  );
}
