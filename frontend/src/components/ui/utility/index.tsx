import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";

// --- Page Header ---
export const PageHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { title: string; description?: string; actions?: React.ReactNode }>(
  ({ className, title, description, actions, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4", className)} {...props}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text">{title}</h1>
        {description && <p className="text-sm text-secondary-text mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center space-x-2 shrink-0">{actions}</div>}
    </div>
  )
);
PageHeader.displayName = "PageHeader";

// --- Section Header ---
export const SectionHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { title: string; description?: string; actions?: React.ReactNode }>(
  ({ className, title, description, actions, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4 pb-2 border-b border-border/50", className)} {...props}>
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-text">{title}</h2>
        {description && <p className="text-xs text-secondary-text mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center space-x-2 shrink-0">{actions}</div>}
    </div>
  )
);
SectionHeader.displayName = "SectionHeader";

// --- Page Container ---
export const PageContainer = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8", className)} {...props} />
  )
);
PageContainer.displayName = "PageContainer";

// --- Filter Bar ---
export const FilterBar = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-wrap items-center gap-2 p-3 bg-sidebar border border-border rounded-lg", className)} {...props} />
  )
);
FilterBar.displayName = "FilterBar";

// --- Toolbar ---
export const Toolbar = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center p-1 bg-sidebar border border-border rounded-md shadow-sm", className)} {...props} />
  )
);
Toolbar.displayName = "Toolbar";

// --- Action Group ---
export const ActionGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center -space-x-px rounded-md shadow-sm", className)} {...props} />
  )
);
ActionGroup.displayName = "ActionGroup";

// --- Icon Wrapper ---
export const IconWrapper = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { size?: "sm" | "md" | "lg"; variant?: "default" | "primary" | "danger" | "success" | "warning" }>(
  ({ className, size = "md", variant = "default", ...props }, ref) => {
    const sizes = { sm: "h-6 w-6 p-1", md: "h-8 w-8 p-1.5", lg: "h-10 w-10 p-2" };
    const variants = {
      default: "bg-sidebar text-secondary-text border border-border",
      primary: "bg-primary/20 text-primary border border-primary/30",
      danger: "bg-danger/20 text-danger border border-danger/30",
      success: "bg-success/20 text-success border border-success/30",
      warning: "bg-warning/20 text-warning border border-warning/30",
    };
    return (
      <div ref={ref} className={cn("flex items-center justify-center rounded-md shrink-0", sizes[size], variants[variant], className)} {...props} />
    );
  }
);
IconWrapper.displayName = "IconWrapper";

// --- Scrollable Area ---
export const ScrollableArea = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { maxHeight?: string }>(
  ({ className, maxHeight = "300px", style, ...props }, ref) => (
    <div ref={ref} className={cn("overflow-auto relative", className)} style={{ maxHeight, ...style }} {...props} />
  )
);
ScrollableArea.displayName = "ScrollableArea";

// --- Resizable Panel ---
export const ResizablePanel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col overflow-hidden resize-x min-w-[200px] border-r border-border", className)} {...props} />
  )
);
ResizablePanel.displayName = "ResizablePanel";
