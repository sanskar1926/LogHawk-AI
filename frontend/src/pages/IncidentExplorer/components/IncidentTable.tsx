import type { Incident } from "../types";
import { Badge } from "../../../components/ui/Badge";
import { Search, User } from "lucide-react";
import { Button } from "../../../components/ui/Button";

interface IncidentTableProps {
  incidents: Incident[];
  onRowClick: (incident: Incident) => void;
}

export const IncidentTable = ({ incidents, onRowClick }: IncidentTableProps) => {
  if (incidents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-border bg-sidebar/50">
        <Search className="h-8 w-8 text-secondary-text opacity-80 mb-4" />
        <h3 className="text-lg font-semibold text-text mb-1">No incidents found</h3>
        <p className="text-sm text-secondary-text">Try adjusting your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-secondary-text uppercase bg-sidebar border-b border-border sticky top-0 z-10 shadow-sm">
          <tr>
            <th className="px-4 py-3 font-medium">ID</th>
            <th className="px-4 py-3 font-medium">Severity</th>
            <th className="px-4 py-3 font-medium">Attack Type</th>
            <th className="px-4 py-3 font-medium">Rule</th>
            <th className="px-4 py-3 font-medium">Source IP</th>
            <th className="px-4 py-3 font-medium">Destination</th>
            <th className="px-4 py-3 font-medium">MITRE</th>
            <th className="px-4 py-3 font-medium">Time</th>
            <th className="px-4 py-3 font-medium">Analyst</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr 
              key={incident.id} 
              className="border-b border-border/50 hover:bg-sidebar/50 transition-colors cursor-pointer group"
              onClick={() => onRowClick(incident)}
            >
              <td className="px-4 py-3 font-mono font-medium">{incident.id}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                <Badge variant={incident.severity === 'informational' ? 'info' : incident.severity as any} className="capitalize">
                  {incident.severity}
                </Badge>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">{incident.attackType}</td>
              <td className="px-4 py-3 text-secondary-text truncate max-w-[150px]" title={incident.rule}>{incident.rule}</td>
              <td className="px-4 py-3 font-mono text-xs text-secondary-text">{incident.sourceIp}</td>
              <td className="px-4 py-3 text-secondary-text truncate max-w-[120px]" title={incident.destination}>{incident.destination}</td>
              <td className="px-4 py-3 text-secondary-text whitespace-nowrap">
                {incident.time ? (
                  (() => {
                    try {
                      const d = new Date(incident.time);
                      return isNaN(d.getTime()) ? incident.time : d.toLocaleTimeString([], { hour12: true });
                    } catch {
                      return incident.time;
                    }
                  })()
                ) : "-"}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <div className="flex items-center gap-1 text-secondary-text">
                  <User className="w-3 h-3" />
                  {incident.analyst}
                </div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <Badge variant={incident.status === 'open' ? 'critical' : incident.status === 'investigating' ? 'high' : incident.status === 'resolved' ? 'success' : 'default'}>
                  {incident.status.replace('_', ' ')}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-7 text-xs px-2.5 gap-1 hover:bg-primary/20 hover:text-primary hover:border-primary transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRowClick(incident);
                  }}
                >
                  Inspect
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
