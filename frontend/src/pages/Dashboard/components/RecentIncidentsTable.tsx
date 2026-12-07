import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { useDashboard } from "../../../hooks/query/useDashboard";
import { useNavigate } from "react-router-dom";
import { IncidentDrawer } from "../../IncidentExplorer/components/IncidentDrawer";
import { ArrowUpRight, ShieldAlert } from "lucide-react";

export const RecentIncidentsTable = () => {
  const { data, isLoading } = useDashboard();
  const navigate = useNavigate();
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);

  if (isLoading || !data) return null;
  const mockRecentIncidents = data.recentIncidents;

  return (
    <>
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/50 pb-4 flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-primary" />
            Recent Incidents
          </CardTitle>
          <button 
            onClick={() => navigate("/incidents")}
            className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1 transition-colors group"
          >
            View All
            <ArrowUpRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-secondary-text uppercase bg-sidebar border-b border-border">
                <tr>
                  <th className="px-6 py-3 font-medium">Incident</th>
                  <th className="px-6 py-3 font-medium">Severity</th>
                  <th className="px-6 py-3 font-medium">Time</th>
                  <th className="px-6 py-3 font-medium">Source IP</th>
                  <th className="px-6 py-3 font-medium">Target</th>
                  <th className="px-6 py-3 font-medium">MITRE Technique</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {mockRecentIncidents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-secondary-text">
                      No active incidents recorded.
                    </td>
                  </tr>
                ) : (
                  mockRecentIncidents.map((incident) => (
                    <tr 
                      key={incident.id} 
                      onClick={() => setSelectedIncidentId(incident.id)}
                      className="border-b border-border/50 hover:bg-sidebar/80 transition-colors cursor-pointer group"
                      title="Click to view incident details"
                    >
                      <td className="px-6 py-4 font-mono font-medium text-xs text-primary group-hover:underline">
                        <div className="flex items-center gap-1.5">
                          {incident.isRecent && (
                            <span className="px-1 py-0.2 bg-rose-500/20 text-rose-400 text-[10px] rounded font-bold uppercase tracking-wider border border-rose-500/30">
                              NEW
                            </span>
                          )}
                          <span>{incident.id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={incident.severity as any} className="capitalize">
                          {incident.severity}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-secondary-text whitespace-nowrap">
                        {incident.isRecent ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            {incident.time}
                          </span>
                        ) : (
                          incident.time
                        )}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">{incident.sourceIp}</td>
                      <td className="px-6 py-4">{incident.target}</td>
                      <td className="px-6 py-4 text-secondary-text truncate max-w-[200px]">{incident.mitre}</td>
                      <td className="px-6 py-4">
                        <Badge variant={incident.status === "Open" ? "critical" : incident.status === "Blocked" ? "success" : incident.status === "Investigating" ? "info" : "default"}>
                          {incident.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <IncidentDrawer 
        incidentId={selectedIncidentId} 
        isOpen={!!selectedIncidentId} 
        onClose={() => setSelectedIncidentId(null)} 
      />
    </>
  );
};

