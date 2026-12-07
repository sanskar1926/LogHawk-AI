import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";
import { User } from "lucide-react";

// --- Avatar ---
export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  initials?: string;
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, initials, ...props }, ref) => (
    <div ref={ref} className={cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-sidebar border border-border items-center justify-center", className)} {...props}>
      {src ? (
        <img src={src} alt={alt || "Avatar"} className="h-full w-full object-cover" />
      ) : initials ? (
        <span className="text-sm font-medium text-text">{initials}</span>
      ) : (
        <User className="h-5 w-5 text-secondary-text" />
      )}
    </div>
  )
);
Avatar.displayName = "Avatar";

// --- Status Indicator ---
export type StatusType = "online" | "offline" | "busy" | "away";

export const StatusIndicator = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement> & { status?: StatusType }>(
  ({ className, status = "offline", ...props }, ref) => {
    const colors = {
      online: "bg-success",
      offline: "bg-secondary-text",
      busy: "bg-danger",
      away: "bg-warning",
    };
    return (
      <span ref={ref} className={cn("relative flex h-3 w-3", className)} {...props}>
        {status === "online" && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>}
        <span className={cn("relative inline-flex rounded-full h-3 w-3", colors[status])}></span>
      </span>
    );
  }
);
StatusIndicator.displayName = "StatusIndicator";

// --- Tag ---
export const Tag = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span ref={ref} className={cn("inline-flex items-center rounded-md border border-border bg-sidebar px-2 py-0.5 text-xs font-semibold text-secondary-text transition-colors focus:outline-none", className)} {...props} />
  )
);
Tag.displayName = "Tag";

// --- Chip ---
export const Chip = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span ref={ref} className={cn("inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary", className)} {...props} />
  )
);
Chip.displayName = "Chip";

// --- Divider ---
export const Divider = forwardRef<HTMLHRElement, HTMLAttributes<HTMLHRElement>>(
  ({ className, ...props }, ref) => (
    <hr ref={ref} className={cn("my-4 border-t border-border", className)} {...props} />
  )
);
Divider.displayName = "Divider";

// --- Statistic Block ---
export const StatisticBlock = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { label: string; value: string | number; trend?: string; trendPositive?: boolean }>(
  ({ className, label, value, trend, trendPositive, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1", className)} {...props}>
      <span className="text-xs font-medium text-secondary-text">{label}</span>
      <div className="flex items-baseline space-x-2">
        <span className="text-2xl font-bold tracking-tight text-text">{value}</span>
        {trend && (
          <span className={cn("text-xs font-medium", trendPositive ? "text-success" : "text-danger")}>
            {trend}
          </span>
        )}
      </div>
    </div>
  )
);
StatisticBlock.displayName = "StatisticBlock";

// --- Key Value Pair ---
export const KeyValuePair = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { label: string; value: React.ReactNode }>(
  ({ className, label, value, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-start justify-between py-2 text-sm border-b border-border/50 last:border-0", className)} {...props}>
      <span className="font-medium text-secondary-text">{label}</span>
      <span className="text-text text-right">{value}</span>
    </div>
  )
);
KeyValuePair.displayName = "KeyValuePair";

// --- Timeline Item ---
export const TimelineItem = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { time: string; title: string; description?: string; isLast?: boolean }>(
  ({ className, time, title, description, isLast, ...props }, ref) => (
    <div ref={ref} className={cn("relative pl-8 pb-6", className)} {...props}>
      {!isLast && <div className="absolute top-2 left-2.5 h-full w-px bg-border"></div>}
      <div className="absolute top-1.5 left-1 h-3 w-3 rounded-full bg-primary/20 border border-primary"></div>
      <div className="text-xs font-medium text-secondary-text mb-1">{time}</div>
      <div className="text-sm font-semibold text-text">{title}</div>
      {description && <div className="text-sm text-secondary-text mt-1">{description}</div>}
    </div>
  )
);
TimelineItem.displayName = "TimelineItem";
