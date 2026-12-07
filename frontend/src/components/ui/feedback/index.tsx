import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";
import { AlertCircle, AlertTriangle, CheckCircle, Info, Loader2, FileWarning } from "lucide-react";

// --- Alert ---
export type AlertVariant = "default" | "destructive" | "warning" | "success" | "info";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = "default", title, children, ...props }, ref) => {
    const variants: Record<AlertVariant, string> = {
      default: "bg-sidebar border-border text-text",
      destructive: "bg-danger/10 border-danger/20 text-danger",
      warning: "bg-warning/10 border-warning/20 text-warning",
      success: "bg-success/10 border-success/20 text-success",
      info: "bg-accent/10 border-accent/20 text-accent",
    };

    const icons = {
      default: <Info className="h-5 w-5" />,
      destructive: <AlertCircle className="h-5 w-5" />,
      warning: <AlertTriangle className="h-5 w-5" />,
      success: <CheckCircle className="h-5 w-5" />,
      info: <Info className="h-5 w-5" />,
    };

    return (
      <div
        ref={ref}
        role="alert"
        className={cn("relative w-full rounded-lg border p-4 flex gap-3", variants[variant], className)}
        {...props}
      >
        <div className="flex-shrink-0 mt-0.5">{icons[variant]}</div>
        <div className="flex-1">
          {title && <h5 className="mb-1 font-medium leading-none tracking-tight">{title}</h5>}
          <div className="text-sm opacity-90">{children}</div>
        </div>
      </div>
    );
  }
);
Alert.displayName = "Alert";

// --- Toast System ---
// Note: A full toast system typically uses Context or a library like sonner/react-hot-toast.
// Here we define the visual Toast component as part of the design system.
export const Toast = forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = "default", title, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("pointer-events-auto flex w-full max-w-md rounded-lg shadow-lg", className)}
      >
        <Alert variant={variant} title={title} {...props}>{children}</Alert>
      </div>
    );
  }
);
Toast.displayName = "Toast";

// --- Progress Bar ---
export const ProgressBar = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { value: number }>(
  ({ className, value, ...props }, ref) => (
    <div ref={ref} className={cn("h-2 w-full overflow-hidden rounded-full bg-sidebar border border-border", className)} {...props}>
      <div
        className="h-full bg-primary transition-all duration-300 ease-in-out"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
);
ProgressBar.displayName = "ProgressBar";

// --- Loading Spinner ---
export const LoadingSpinner = ({ className }: { className?: string }) => (
  <Loader2 className={cn("h-6 w-6 animate-spin text-primary", className)} />
);

// --- Skeleton Loader ---
export const SkeletonLoader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("animate-pulse rounded-md bg-sidebar", className)} {...props} />
);

// --- Empty State ---
export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  icon?: React.ElementType;
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, title, description, icon: Icon = Info, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-border bg-card/50", className)} {...props}>
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sidebar mb-4 shadow-sm border border-border">
        <Icon className="h-8 w-8 text-secondary-text opacity-80" />
      </div>
      <h3 className="text-lg font-semibold text-text mb-1">{title}</h3>
      <p className="text-sm text-secondary-text max-w-sm">{description}</p>
    </div>
  )
);
EmptyState.displayName = "EmptyState";

// --- Error State ---
export const ErrorState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, title, description, icon = AlertCircle, ...props }, ref) => (
    <EmptyState ref={ref} className={cn("border-danger/20 bg-danger/5", className)} title={title} description={description} icon={icon} {...props} />
  )
);
ErrorState.displayName = "ErrorState";

// --- 404 State ---
export const NotFoundState = forwardRef<HTMLDivElement, Omit<EmptyStateProps, "title" | "description" | "icon">>(
  ({ className, ...props }, ref) => (
    <EmptyState ref={ref} className={className} title="404 - Not Found" description="The requested resource could not be found." icon={FileWarning} {...props} />
  )
);
NotFoundState.displayName = "NotFoundState";
