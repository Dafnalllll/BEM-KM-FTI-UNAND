import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "accent" | "success" | "warning" | "danger" | "outline";
}) {
  const styles: Record<string, string> = {
    default: "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]",
    accent: "bg-[#FBF3E4] text-[#8A5A12] border border-[#E3B873]/40",
    success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    danger: "bg-red-50 text-red-800 border border-red-200",
    outline:
      "border border-[var(--color-card-border)] text-[var(--color-body)] bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
