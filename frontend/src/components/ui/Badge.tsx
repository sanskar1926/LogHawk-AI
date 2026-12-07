import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export type BadgeVariant = "default" | "critical" | "high" | "medium" | "low" | "info" | "success" | "offline" | "online";

export interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant;
}

export const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants: Record<BadgeVariant, string> = {
      default: "bg-sidebar text-secondary-text border-border",
      critical: "bg-danger/20 text-danger border-danger/30",
      high: "bg-warning/20 text-warning border-warning/30", // Fallback for high
      medium: "bg-primary/20 text-primary border-primary/30",
      low: "bg-sidebar text-secondary-text border-border",
      info: "bg-accent/20 text-accent border-accent/30",
      success: "bg-success/20 text-success border-success/30",
      offline: "bg-sidebar text-secondary-text border-border opacity-70",
      online: "bg-success/20 text-success border-success/30",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";
