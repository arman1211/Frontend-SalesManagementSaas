import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export function Input({ className, error, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "flex h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900",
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
