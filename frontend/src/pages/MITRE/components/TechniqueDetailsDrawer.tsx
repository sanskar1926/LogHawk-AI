import { X, ShieldAlert, Activity, BookOpen, AlertTriangle } from "lucide-react";
import type { MITREData } from "../types";
import { Badge } from "../../../components/ui/Badge";
import { useEffect, useRef } from "react";

interface DrawerProps {
  technique: MITREData['techniques'][0] | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TechniqueDetailsDrawer = ({ technique, isOpen, onClose }: DrawerProps) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  // Focus management and escape key handling for accessibility
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      // Slight delay to allow animation to start before focusing
      setTimeout(() => drawerRef.current?.focus(), 50);
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!technique) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Drawer */}
      <div 
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className={`fixed inset-y-0 right-0 w-full sm:w-[500px] bg-card border-l border-border/50 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">{technique.id}</span>
              <Badge variant={technique.severity === 'Critical' ? 'critical' : technique.severity === 'High' ? 'high' : 'medium'}>
                {technique.severity}
              </Badge>
            </div>
            <h2 id="drawer-title" className="text-xl font-bold text-text leading-tight">{technique.name}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-secondary-text hover:text-text transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Overview Section */}
          <section>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
              <BookOpen className="h-4 w-4" /> Description
            </h3>
            <p className="text-sm text-text leading-relaxed bg-white/5 p-4 rounded-md border border-white/5">
              {technique.description}
            </p>
          </section>

          {/* Stats Grid */}
          <section className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 p-4 rounded-md border border-white/5">
              <div className="text-xs text-secondary-text mb-1">Tactic</div>
              <div className="text-sm font-medium text-text">{technique.tactic}</div>
            </div>
            <div className="bg-white/5 p-4 rounded-md border border-white/5">
              <div className="text-xs text-secondary-text mb-1">Coverage</div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-text">{technique.coverage}%</span>
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-success rounded-full" style={{ width: `${technique.coverage}%` }} />
                </div>
              </div>
            </div>
            <div className="bg-white/5 p-4 rounded-md border border-white/5">
              <div className="text-xs text-secondary-text mb-1">Platform</div>
              <div className="text-sm font-medium text-text truncate" title={technique.platform}>{technique.platform}</div>
            </div>
            <div className="bg-white/5 p-4 rounded-md border border-white/5">
              <div className="text-xs text-secondary-text mb-1">Status</div>
              <Badge variant={technique.detectionStatus === 'Detected' ? 'success' : 'high'} className="mt-0.5">
                {technique.detectionStatus}
              </Badge>
            </div>
          </section>

          {/* Detection Rules */}
          <section>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" /> Detection Rules
            </h3>
            <ul className="space-y-2">
              {technique.detectionRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm bg-white/5 p-2.5 rounded border border-white/5">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  <span className="text-text">{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Recommended Actions */}
          <section>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4" /> Recommended Actions
            </h3>
            <ul className="space-y-2">
              {technique.recommendedActions.map((action, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <div className="text-primary mt-0.5">→</div>
                  <span className="text-text">{action}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Notes */}
          <section>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Analyst Notes
            </h3>
            <div className="text-sm text-text bg-warning/10 border border-warning/30 p-4 rounded-md">
              {technique.detectionNotes}
            </div>
          </section>
        </div>
      </div>
    </>
  );
};
