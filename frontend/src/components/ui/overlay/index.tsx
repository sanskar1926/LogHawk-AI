import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";
import { X } from "lucide-react";

// --- Modal ---
export interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export const Modal = ({ isOpen, onClose, title, children, className }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("relative z-50 w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-lg sm:rounded-2xl", className)}>
        {title && (
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-text">{title}</h2>
            <button onClick={onClose} className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
              <X className="h-4 w-4 text-text" />
              <span className="sr-only">Close</span>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};

// --- Drawer ---
export interface DrawerProps extends ModalProps {
  side?: "left" | "right";
}

export const Drawer = ({ isOpen, onClose, title, children, className, side = "right" }: DrawerProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cn(
        "fixed z-50 h-full w-3/4 max-w-sm border-border bg-card p-6 shadow-lg transition-transform duration-300 ease-in-out",
        side === "right" ? "right-0 border-l" : "left-0 border-r",
        className
      )}>
         {title && (
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-text">{title}</h2>
            <button onClick={onClose} className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
              <X className="h-4 w-4 text-text" />
              <span className="sr-only">Close</span>
            </button>
          </div>
        )}
        <div className="overflow-y-auto h-full pb-10">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- Popover ---
export const Popover = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("z-50 w-72 rounded-md border border-border bg-card p-4 text-text shadow-md outline-none", className)} {...props}>
      {children}
    </div>
  )
);
Popover.displayName = "Popover";

// --- Tooltip ---
export const Tooltip = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("z-50 overflow-hidden rounded-md border border-border bg-sidebar px-3 py-1.5 text-xs text-text shadow-sm", className)} {...props}>
      {children}
    </div>
  )
);
Tooltip.displayName = "Tooltip";

// --- Dropdown Menu ---
export const DropdownMenu = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("z-50 min-w-[8rem] overflow-hidden rounded-md border border-border bg-card p-1 text-text shadow-md", className)} {...props}>
      {children}
    </div>
  )
);
DropdownMenu.displayName = "DropdownMenu";

export const DropdownMenuItem = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-sidebar hover:text-text focus:bg-sidebar focus:text-text", className)} {...props} />
  )
);
DropdownMenuItem.displayName = "DropdownMenuItem";

// --- Context Menu ---
export const ContextMenu = DropdownMenu;
export const ContextMenuItem = DropdownMenuItem;

// --- Confirmation Dialog ---
export interface ConfirmationDialogProps extends ModalProps {
  onConfirm: () => void;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
}

export const ConfirmationDialog = ({ isOpen, onClose, title, onConfirm, confirmText = "Confirm", cancelText = "Cancel", isDestructive, children, className }: ConfirmationDialogProps) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} className={cn("max-w-md", className)}>
      <div className="mb-6">
        <p className="text-sm text-secondary-text">{children}</p>
      </div>
      <div className="flex justify-end space-x-3">
        <button onClick={onClose} className="px-4 py-2 rounded-md text-sm font-medium text-text bg-sidebar hover:bg-sidebar/80 border border-border transition-colors">
          {cancelText}
        </button>
        <button onClick={onConfirm} className={cn("px-4 py-2 rounded-md text-sm font-medium text-white transition-colors", isDestructive ? "bg-danger hover:bg-danger/90" : "bg-primary hover:bg-primary/90")}>
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};
