import { Card, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Clock, User } from "lucide-react";
import type { InvestigationData } from "../types";

export const InvestigationSummary = ({ summary }: { summary: InvestigationData['summary'] }) => {
  return (
    <Card className="mb-6 animate-in fade-in duration-500">
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-text">{summary.investigationId}</h1>
              <Badge variant={summary.severity === 'Critical' ? 'critical' : summary.severity === 'High' ? 'high' : summary.severity === 'Medium' ? 'medium' : 'low'}>
                {summary.severity}
              </Badge>
              <Badge variant={summary.status === 'Resolved' ? 'success' : summary.status === 'Investigating' ? 'high' : 'default'}>
                {summary.status}
              </Badge>
            </div>
            <p className="text-secondary-text">Linked to Incident: <span className="font-mono text-text">{summary.incidentId}</span></p>
          </div>
          
          <div className="flex flex-wrap gap-6 lg:gap-10 border-t lg:border-t-0 lg:border-l border-border/50 pt-4 lg:pt-0 lg:pl-10">
            <div>
              <p className="text-xs text-secondary-text uppercase tracking-wider mb-1 flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> Assigned To</p>
              <p className="text-sm font-medium text-text">{summary.analyst}</p>
            </div>
            <div>
              <p className="text-xs text-secondary-text uppercase tracking-wider mb-1 flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Created</p>
              <p className="text-sm font-medium text-text">{new Date(summary.createdTime).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-secondary-text uppercase tracking-wider mb-1 flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Duration</p>
              <p className="text-sm font-medium text-text">{summary.duration}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
