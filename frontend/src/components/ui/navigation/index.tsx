import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";
import { ChevronRight } from "lucide-react";

// --- Breadcrumb ---
export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  separator?: ReactNode;
}

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(
  ({ className, children, separator: _separator = <ChevronRight className="h-4 w-4" />, ...props }, ref) => {
    return (
      <nav ref={ref} aria-label="breadcrumb" className={cn("flex", className)} {...props}>
        <ol className="flex items-center space-x-2 text-sm text-secondary-text">
          {children}
        </ol>
      </nav>
    );
  }
);
Breadcrumb.displayName = "Breadcrumb";

export const BreadcrumbItem = forwardRef<HTMLLIElement, HTMLAttributes<HTMLLIElement> & { isCurrentPage?: boolean }>(
  ({ className, isCurrentPage, children, ...props }, ref) => {
    return (
      <li ref={ref} className={cn("flex items-center", className)} {...props}>
        <span className={cn(isCurrentPage ? "text-text font-medium" : "hover:text-text cursor-pointer")}>
          {children}
        </span>
      </li>
    );
  }
);
BreadcrumbItem.displayName = "BreadcrumbItem";

export const BreadcrumbSeparator = ({ children = <ChevronRight className="h-4 w-4 mx-1" /> }) => (
  <span className="opacity-50">{children}</span>
);

// --- Tabs ---
export const Tabs = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex border-b border-border", className)} {...props} />
  )
);
Tabs.displayName = "Tabs";

export const Tab = forwardRef<HTMLButtonElement, HTMLAttributes<HTMLButtonElement> & { active?: boolean }>(
  ({ className, active, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-[1px]",
        active ? "border-primary text-primary" : "border-transparent text-secondary-text hover:text-text hover:border-secondary-text",
        className
      )}
      {...props}
    />
  )
);
Tab.displayName = "Tab";

// --- Pagination ---
export const Pagination = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center space-x-2", className)} {...props} />
  )
);
Pagination.displayName = "Pagination";

export const PaginationItem = forwardRef<HTMLButtonElement, HTMLAttributes<HTMLButtonElement> & { active?: boolean, disabled?: boolean }>(
  ({ className, active, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors",
        active ? "bg-primary text-white" : "text-secondary-text hover:bg-sidebar hover:text-text",
        disabled && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
      {...props}
    />
  )
);
PaginationItem.displayName = "PaginationItem";

// --- Sidebar Section ---
export const SidebarSection = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { title: string }>(
  ({ className, title, children, ...props }, ref) => (
    <div ref={ref} className={cn("py-4", className)} {...props}>
      <h4 className="px-6 mb-2 text-xs font-semibold uppercase tracking-wider text-secondary-text">
        {title}
      </h4>
      <div className="space-y-1">
        {children}
      </div>
    </div>
  )
);
SidebarSection.displayName = "SidebarSection";

// --- Navigation Group ---
export const NavigationGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center space-x-1", className)} {...props} />
  )
);
NavigationGroup.displayName = "NavigationGroup";
