import React from "react";
import { cn } from "../lib/utils";

interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {}

export function PageContainer({ className, children, ...props }: PageContainerProps) {
  return (
    <div
      className={cn("mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8", className)}
      {...props}
    >
      {children}
    </div>
  );
}
