import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import type { MITREData } from "../types";
import { Link2 } from "lucide-react";

export const ThreatMapping = ({ data }: { data: MITREData['threatMapping'] }) => {
  return (
    <Card className="mb-6 animate-in fade-in duration-700 delay-500">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-lg flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" />
          Threat Correlation Mapping
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-secondary-text uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">Technique</th>
                <th className="px-6 py-4 font-medium">Threat Actor</th>
                <th className="px-6 py-4 font-medium">Incident</th>
                <th className="px-6 py-4 font-medium">Detection Rule</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {data.map((mapping, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-primary">{mapping.technique}</td>
                  <td className="px-6 py-4 text-text font-medium">{mapping.threatActor}</td>
                  <td className="px-6 py-4 text-secondary-text hover:text-primary cursor-pointer transition-colors">{mapping.incident}</td>
                  <td className="px-6 py-4 text-secondary-text">{mapping.detectionRule}</td>
                  <td className="px-6 py-4">
                    <Badge variant={mapping.status === 'Active' ? 'critical' : mapping.status === 'Mitigated' ? 'success' : 'medium'}>
                      {mapping.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
