import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  cardStyle = "Bergaris",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { cardStyle?: string }) {
  return (
    <div
      data-card-style={cardStyle}
      className={cn("cms-card p-6", className)}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-3", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-lg font-semibold text-[var(--color-heading)]", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm text-[var(--color-body)] leading-relaxed", className)}
      {...props}
    />
  );
}
