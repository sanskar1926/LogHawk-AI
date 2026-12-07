import { X, ShieldAlert, Clock, Network, CheckCircle, Tag, Search } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import type { Notification } from "../../../models";
import { useEffect, useRef } from "react";

interface DrawerProps {
  notification: Notification | null;
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer = ({ notification, isOpen, onClose }: DrawerProps) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      setTimeout(() => drawerRef.current?.focus(), 50);
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!notification) return null;

  return (
    <>
      <div 
        className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      
      <div 
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        className={`fixed inset-y-0 right-0 w-full sm:w-[500px] bg-card border-l border-border/50 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border/50 bg-background/50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs text-secondary-text">{notification.id}</span>
              <Badge variant={notification.severity === 'critical' ? 'critical' : notification.severity === 'high' ? 'high' : notification.severity === 'medium' ? 'medium' : 'low'}>
                {notification.severity}
              </Badge>
              <Badge variant={notification.status === 'Resolved' ? 'success' : notification.status === 'Investigating' ? 'high' : 'default'}>
                {notification.status}
              </Badge>
            </div>
            <h2 className="text-lg font-bold text-text leading-tight">{notification.title}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-secondary-text hover:text-text transition-colors focus:outline-none"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <section>
            <p className="text-sm text-text bg-white/5 p-4 rounded-md border border-white/5 leading-relaxed">
              {notification.description}
            </p>
          </section>

          <section className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 p-3 rounded-md border border-white/5">
              <div className="text-xs text-secondary-text mb-1 flex items-center gap-1"><Network className="h-3.5 w-3.5" /> Affected Asset</div>
              <div className="text-sm font-medium text-text">{notification.asset}</div>
            </div>
            <div className="bg-white/5 p-3 rounded-md border border-white/5">
              <div className="text-xs text-secondary-text mb-1 flex items-center gap-1"><ShieldAlert className="h-3.5 w-3.5" /> Source</div>
              <div className="text-sm font-medium text-text">{notification.source}</div>
            </div>
            <div className="bg-white/5 p-3 rounded-md border border-white/5">
              <div className="text-xs text-secondary-text mb-1 flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Detection Time</div>
              <div className="text-sm text-text font-mono text-xs">{new Date(notification.timestamp).toLocaleString()}</div>
            </div>
            <div className="bg-white/5 p-3 rounded-md border border-white/5">
              <div className="text-xs text-secondary-text mb-1 flex items-center gap-1"><Tag className="h-3.5 w-3.5" /> Category</div>
              <div className="text-sm font-medium text-text">{notification.category}</div>
            </div>
          </section>

          {notification.mitreTechnique && (
            <section>
              <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-2">MITRE ATT&CK</h3>
              <div className="text-sm text-primary font-mono bg-primary/10 inline-block px-2 py-1 rounded border border-primary/20">
                {notification.mitreTechnique}
              </div>
            </section>
          )}

          <section>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-2 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" /> Recommended Action
            </h3>
            <div className="bg-primary/5 p-4 rounded-md border border-primary/20 text-sm text-text leading-relaxed">
              {notification.recommendedAction}
            </div>
          </section>
          
          <section className="pt-4 border-t border-border/50">
            <button className="w-full flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 py-2.5 rounded-md text-sm font-medium transition-colors">
              <Search className="h-4 w-4" /> View Related Incident
            </button>
          </section>

        </div>
      </div>
    </>
  );
};
