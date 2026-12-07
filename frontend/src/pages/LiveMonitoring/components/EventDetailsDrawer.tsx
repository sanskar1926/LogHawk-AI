import { X, ShieldAlert, Activity, Network, Globe, AlertTriangle, Terminal } from "lucide-react";
import type { LiveMonitoringData } from "../types";
import { Badge } from "../../../components/ui/Badge";
import { useEffect, useRef } from "react";

interface DrawerProps {
  event: LiveMonitoringData['events'][0] | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EventDetailsDrawer = ({ event, isOpen, onClose }: DrawerProps) => {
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

  if (!event) return null;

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
        className={`fixed inset-y-0 right-0 w-full sm:w-[600px] bg-card border-l border-border/50 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs text-secondary-text">{event.id}</span>
              <Badge variant={event.severity === 'Critical' ? 'critical' : event.severity === 'High' ? 'high' : 'medium'}>
                {event.severity}
              </Badge>
              <Badge variant={event.status === 'Blocked' ? 'success' : event.status === 'Investigating' ? 'high' : event.status === 'Alerted' ? 'critical' : 'default'}>
                {event.status}
              </Badge>
            </div>
            <h2 id="drawer-title" className="text-xl font-bold text-text leading-tight">{event.eventType}</h2>
            <p className="text-sm text-secondary-text mt-1">{new Date(event.timestamp).toLocaleString()}</p>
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
          
          {/* Network Details */}
          <section>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
              <Network className="h-4 w-4" /> Network Flow
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-md border border-white/5">
                <div className="text-xs text-secondary-text mb-1">Source</div>
                <div className="text-sm font-mono text-primary">{event.sourceIp}:{event.networkDetails.sourcePort}</div>
              </div>
              <div className="bg-white/5 p-4 rounded-md border border-white/5">
                <div className="text-xs text-secondary-text mb-1">Destination</div>
                <div className="text-sm font-mono text-text">{event.destination}:{event.networkDetails.destinationPort}</div>
              </div>
              <div className="bg-white/5 p-4 rounded-md border border-white/5">
                <div className="text-xs text-secondary-text mb-1">Protocol</div>
                <div className="text-sm font-medium text-text">{event.networkDetails.protocol}</div>
              </div>
              <div className="bg-white/5 p-4 rounded-md border border-white/5">
                <div className="text-xs text-secondary-text mb-1">Payload (Tx/Rx)</div>
                <div className="text-sm text-text font-mono">
                  {event.networkDetails.bytesSent} B / {event.networkDetails.bytesReceived} B
                </div>
              </div>
            </div>
          </section>

          {/* HTTP Request (if applicable) */}
          {event.httpRequest && (
            <section>
              <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
                <Globe className="h-4 w-4" /> HTTP Request
              </h3>
              <div className="bg-black/40 p-4 rounded-md border border-white/5 font-mono text-sm space-y-2 overflow-x-auto">
                <div className="flex gap-2">
                  <span className={event.httpRequest.method === 'GET' ? 'text-success' : 'text-warning'}>{event.httpRequest.method}</span>
                  <span className="text-text">{event.httpRequest.url}</span>
                  <span className="text-secondary-text">HTTP/1.1</span>
                </div>
                <div>
                  <span className="text-secondary-text">User-Agent: </span>
                  <span className={event.httpRequest.userAgent.includes('jndi:') ? 'text-destructive font-bold bg-destructive/20' : 'text-text'}>
                    {event.httpRequest.userAgent}
                  </span>
                </div>
                <div>
                  <span className="text-secondary-text">Status: </span>
                  <span className={event.httpRequest.statusCode >= 400 ? 'text-destructive' : 'text-success'}>
                    {event.httpRequest.statusCode}
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* Intelligence & Detection */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-2 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4" /> Detection Context
              </h3>
              <div className="bg-white/5 p-4 rounded-md border border-white/5 space-y-3">
                <div>
                  <div className="text-xs text-secondary-text mb-1">Triggered Rule</div>
                  <div className="text-sm text-text">{event.rule}</div>
                </div>
                <div>
                  <div className="text-xs text-secondary-text mb-1">MITRE ATT&CK Mapping</div>
                  <div className="text-sm text-primary font-mono bg-primary/10 inline-block px-2 py-0.5 rounded border border-primary/20">
                    {event.mitreTechnique}
                  </div>
                </div>
                {event.rawLog && (
                  <div>
                    <div className="text-xs text-secondary-text mb-1 flex items-center gap-1">
                      <Terminal className="h-3 w-3 text-primary" />
                      <span>Raw Ingested Log Event</span>
                    </div>
                    <pre className="p-2.5 bg-black/60 rounded text-[11px] font-mono text-emerald-400 overflow-x-auto whitespace-pre-wrap break-all border border-white/5">
                      {event.rawLog}
                    </pre>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" /> Threat Intelligence
              </h3>
              <div className="bg-white/5 p-4 rounded-md border border-white/5 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-secondary-text mb-1">Campaign</div>
                  <div className="text-sm text-text">{event.threatIntel.campaign}</div>
                </div>
                <div>
                  <div className="text-xs text-secondary-text mb-1">Confidence</div>
                  <Badge variant={event.threatIntel.confidence === 'High' ? 'critical' : event.threatIntel.confidence === 'Medium' ? 'high' : 'low'}>
                    {event.threatIntel.confidence}
                  </Badge>
                </div>
              </div>
            </div>
          </section>

          {/* Timeline */}
          <section>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4" /> Event Timeline
            </h3>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
              {event.timeline.map((step, idx) => (
                <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-4 h-4 rounded-full border-2 border-primary bg-background shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" />
                  <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-white/5 p-3 rounded border border-white/5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-text text-sm">{step.action}</span>
                      <span className="font-mono text-xs text-secondary-text">{new Date(step.time).toLocaleTimeString()}</span>
                    </div>
                    <div className="text-xs text-secondary-text">By: <span className="text-text">{step.actor}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Notes & Actions */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-2">Analyst Notes</h3>
              <div className="text-sm text-text bg-white/5 p-4 rounded-md border border-white/5">
                {event.analystNotes}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-2">Recommended Actions</h3>
              <ul className="space-y-2">
                {event.recommendedActions.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <div className="text-primary mt-0.5">→</div>
                    <span className="text-text">{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

        </div>
      </div>
    </>
  );
};
