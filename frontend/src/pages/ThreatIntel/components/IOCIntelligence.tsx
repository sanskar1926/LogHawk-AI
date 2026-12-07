import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import type { ThreatIntelData } from "../types";

export const IOCIntelligence = ({ data }: { data: ThreatIntelData['iocs'] }) => {
  return (
    <Card className="mb-6 animate-in fade-in duration-700 delay-300">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-lg">IOC Intelligence</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-secondary-text uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">IOC Type</th>
                <th className="px-6 py-4 font-medium">Value</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Severity</th>
                <th className="px-6 py-4 font-medium">Confidence</th>
                <th className="px-6 py-4 font-medium">First Seen</th>
                <th className="px-6 py-4 font-medium">Last Seen</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {data.map((ioc) => (
                <tr key={ioc.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-mono text-xs bg-white/10 px-2 py-1 rounded text-primary">{ioc.type}</span>
                  </td>
                  <td className="px-6 py-4 font-mono text-text">{ioc.value}</td>
                  <td className="px-6 py-4 text-secondary-text">{ioc.category}</td>
                  <td className="px-6 py-4">
                    <Badge variant={ioc.severity === 'Critical' ? 'critical' : ioc.severity === 'High' ? 'high' : 'medium'}>
                      {ioc.severity}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-text">{ioc.confidence}</td>
                  <td className="px-6 py-4 text-secondary-text">{ioc.firstSeen}</td>
                  <td className="px-6 py-4 text-secondary-text">{ioc.lastSeen}</td>
                  <td className="px-6 py-4">
                    <Badge variant={ioc.status === 'Active' ? 'critical' : 'default'}>
                      {ioc.status}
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
