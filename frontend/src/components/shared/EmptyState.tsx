import React from "react";
import { ShieldAlert } from "lucide-react";
import { cn } from "../../lib/utils";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ElementType;
  className?: string;
}

export function EmptyState({ title, description, icon: Icon = ShieldAlert, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-border bg-card/50", className)}>
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-sidebar mb-6 shadow-sm border border-border">
        <Icon className="h-10 w-10 text-secondary-text opacity-80" />
      </div>
      <h3 className="text-xl font-semibold text-text mb-2">{title}</h3>
      <p className="text-sm text-secondary-text max-w-md">{description}</p>
    </div>
  );
}
