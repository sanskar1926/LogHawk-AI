import { useState } from "react";
import { Drawer } from "../../../components/ui/overlay";
import { Badge } from "../../../components/ui/Badge";
import { KeyValuePair, Divider } from "../../../components/ui/data-display";
import { Button } from "../../../components/ui/Button";
import { IncidentTimeline } from "./IncidentTimeline";
import { Eye, Target, ShieldAlert, CheckCircle, Network, Server, User, Check, Terminal } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useIncident } from "../../../hooks/query/useIncident";

interface IncidentDrawerProps {
  incidentId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export const IncidentDrawer = ({ incidentId, isOpen, onClose }: IncidentDrawerProps) => {
  const { incident, isLoading, isError } = useIncident(incidentId);
  const navigate = useNavigate();
  const [isResolved, setIsResolved] = useState(false);
  const [currentAnalyst, setCurrentAnalyst] = useState<string | null>(null);

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <Drawer isOpen={isOpen} onClose={onClose} title="Loading Incident..." side="right" className="w-full sm:w-[500px] max-w-full">
        <div className="p-12 text-center text-secondary-text">Loading incident details...</div>
      </Drawer>
    );
  }

  if (isError || !incident) {
    return (
      <Drawer isOpen={isOpen} onClose={onClose} title="Error" side="right" className="w-full sm:w-[500px] max-w-full">
        <div className="p-12 text-center text-danger">Failed to load incident details.</div>
      </Drawer>
    );
  }

  const handleInvestigate = () => {
    onClose();
    navigate(`/investigation`);
  };

  const handleResolve = () => {
    setIsResolved(true);
  };

  const handleCycleAnalyst = () => {
    const analysts = ["Lead SOC Analyst", "Tier 2 Responder", "Automated SOAR Bot", "SecOps Manager"];
    const current = currentAnalyst || incident.analyst;
    const nextIdx = (analysts.indexOf(current) + 1) % analysts.length;
    setCurrentAnalyst(analysts[nextIdx]);
  };

  const displayStatus = isResolved ? "resolved" : incident.status;
  const displayAnalyst = currentAnalyst || incident.analyst;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={`Incident Details: ${incident.id}`} side="right" className="w-full sm:w-[500px] max-w-full">
      
      {/* Actions */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Button 
          variant="primary" 
          size="sm" 
          className="flex-1 gap-2"
          onClick={handleInvestigate}
        >
          <Target className="h-4 w-4" /> Investigate
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          className="flex-1 gap-2"
          onClick={handleCycleAnalyst}
          title="Click to reassign analyst"
        >
          <User className="h-4 w-4" /> Assign
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          className={`flex-1 gap-2 ${isResolved ? "text-success border-success/50 bg-success/10" : "text-success hover:text-success hover:bg-success/10"}`}
          onClick={handleResolve}
        >
          {isResolved ? <Check className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
          {isResolved ? "Resolved" : "Resolve"}
        </Button>
      </div>

      <div className="space-y-6">
        {/* General Info */}
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-text mb-3 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" /> General Information
          </h3>
          <div className="bg-sidebar rounded-lg border border-border p-4">
            <KeyValuePair label="Severity" value={<Badge variant={incident.severity === 'informational' ? 'info' : incident.severity as any} className="capitalize">{incident.severity}</Badge>} />
            <KeyValuePair label="Status" value={<Badge variant={displayStatus === 'open' ? 'critical' : displayStatus === 'investigating' ? 'high' : displayStatus === 'resolved' ? 'success' : 'default'}>{displayStatus.replace('_', ' ')}</Badge>} />
            <KeyValuePair label="Time" value={incident.time} />
            <KeyValuePair label="Analyst" value={<span className="font-medium text-text">{displayAnalyst}</span>} />
            <div className="mt-4 pt-4 border-t border-border">
              <span className="block text-xs text-secondary-text mb-1">Description</span>
              <p className="text-sm text-text leading-relaxed">{incident.description}</p>
            </div>
          </div>
        </section>

        {/* MITRE Mapping */}
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-text mb-3 flex items-center gap-2">
            <Target className="h-4 w-4" /> MITRE Mapping
          </h3>
          <div className="bg-sidebar rounded-lg border border-border p-4">
            <KeyValuePair label="Tactic" value={incident.mitreTactic} />
            <KeyValuePair label="Technique" value={<span className="text-primary font-medium">{incident.mitre}</span>} />
            <KeyValuePair label="Attack Type" value={incident.attackType} />
            <KeyValuePair label="Detection Rule" value={incident.rule} />
          </div>
        </section>

        {/* Network Information */}
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-text mb-3 flex items-center gap-2">
            <Network className="h-4 w-4" /> Network Information
          </h3>
          <div className="bg-sidebar rounded-lg border border-border p-4">
            <KeyValuePair label="Source IP" value={<span className="font-mono text-xs">{incident.sourceIp}</span>} />
            <KeyValuePair label="Destination" value={<span className="font-mono text-xs">{incident.destination}</span>} />
            <KeyValuePair label="Protocol" value={incident.networkInfo.protocol} />
            <KeyValuePair label="Source Port" value={incident.networkInfo.sourcePort.toString()} />
            <KeyValuePair label="Dest Port" value={incident.networkInfo.destinationPort.toString()} />
            <KeyValuePair label="Bytes Sent" value={`${(incident.networkInfo.bytesSent / 1024).toFixed(2)} KB`} />
            <KeyValuePair label="Bytes Rcvd" value={`${(incident.networkInfo.bytesReceived / 1024).toFixed(2)} KB`} />
          </div>
        </section>

        {/* Raw Log Event */}
        {incident.rawLog && (
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-text mb-3 flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary" /> Raw Ingested Log Event
            </h3>
            <div className="bg-black/60 rounded-lg border border-border p-3 font-mono text-xs text-emerald-400 overflow-x-auto whitespace-pre-wrap break-all shadow-inner">
              {incident.rawLog}
            </div>
          </section>
        )}

        {/* Affected Assets */}
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-text mb-3 flex items-center gap-2">
            <Server className="h-4 w-4" /> Affected Assets
          </h3>
          <div className="bg-sidebar rounded-lg border border-border p-4">
             <ul className="list-disc list-inside text-sm text-text space-y-1">
               {incident.affectedAssets.map((asset, i) => (
                 <li key={i}>{asset}</li>
               ))}
             </ul>
          </div>
        </section>

        {/* Timeline */}
        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-text mb-3 flex items-center gap-2">
            <Eye className="h-4 w-4" /> Incident Timeline
          </h3>
          <div className="bg-sidebar rounded-lg border border-border p-4 pb-0 pt-6">
            <IncidentTimeline timeline={incident.timeline} />
          </div>
        </section>

        <Divider />
        
        {/* Analyst Notes / Evidence Placeholders */}
        <section className="opacity-50 pointer-events-none">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-secondary-text mb-3">Analyst Notes</h3>
          <div className="bg-sidebar rounded-lg border border-dashed border-border p-4 text-center text-sm text-secondary-text">
            No notes added yet.
          </div>
        </section>

      </div>
    </Drawer>
  );
};
