import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "cms-btn-primary font-medium shadow-xs disabled:opacity-50 disabled:cursor-not-allowed",
      outline:
        "cms-btn-outline font-medium disabled:opacity-50 disabled:cursor-not-allowed",
      ghost:
        "bg-transparent hover:bg-[var(--color-primary-light)] text-[var(--color-heading)] rounded-[var(--radius-btn)] transition-colors duration-200",
      danger:
        "bg-red-600 text-white hover:bg-red-700 rounded-[var(--radius-btn)] font-medium transition-colors duration-200",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-2.5 text-base",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
