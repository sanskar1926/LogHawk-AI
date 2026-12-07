import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Copy } from "lucide-react";
import type { InvestigationData } from "../types";

export const RelatedIncidents = ({ incidents }: { incidents: InvestigationData['relatedIncidents'] }) => {
  return (
    <Card className="animate-in fade-in duration-500 delay-500">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-lg flex items-center gap-2">
          <Copy className="h-4 w-4" /> Related Incidents
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-secondary-text uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-4 py-3 font-medium">Incident ID</th>
                <th className="px-4 py-3 font-medium">Similarity</th>
                <th className="px-4 py-3 font-medium">Technique</th>
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {incidents.map((inc) => (
                <tr key={inc.id} className="hover:bg-white/5 transition-colors cursor-pointer">
                  <td className="px-4 py-3 font-mono text-text hover:text-primary transition-colors">{inc.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-secondary-text">{inc.similarity}%</span>
                      <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary" 
                          style={{ width: `${inc.similarity}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">
                      {inc.technique}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={inc.severity === 'Critical' ? 'critical' : inc.severity === 'High' ? 'high' : inc.severity === 'Medium' ? 'medium' : 'low'}>
                      {inc.severity}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-secondary-text">{inc.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
