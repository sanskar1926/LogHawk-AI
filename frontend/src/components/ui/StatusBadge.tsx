import React from "react";
import { cn } from "../../lib/utils";

export type StatusType = "default" | "success" | "warning" | "danger" | "primary";

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  status?: StatusType;
}

export const StatusBadge = React.forwardRef<HTMLDivElement, StatusBadgeProps>(
  ({ className, status = "default", ...props }, ref) => {
    const variants = {
      default: "bg-border text-secondary-text",
      success: "bg-success/20 text-success border border-success/30",
      warning: "bg-warning/20 text-warning border border-warning/30",
      danger: "bg-danger/20 text-danger border border-danger/30",
      primary: "bg-primary/20 text-primary border border-primary/30",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
          variants[status],
          className
        )}
        {...props}
      />
    );
  }
);
StatusBadge.displayName = "StatusBadge";
