import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import type { ThreatIntelData } from "../types";

export const TopAttackers = ({ data }: { data: ThreatIntelData['topAttackers'] }) => {
  return (
    <Card className="mb-6 animate-in fade-in duration-700 delay-400">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-lg">Top Attackers</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-secondary-text uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-6 py-4 font-medium">Attacker</th>
                <th className="px-6 py-4 font-medium">Country</th>
                <th className="px-6 py-4 font-medium">Attack Count</th>
                <th className="px-6 py-4 font-medium">Primary Technique</th>
                <th className="px-6 py-4 font-medium">Risk Score</th>
                <th className="px-6 py-4 font-medium">Last Activity</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {data.map((attacker) => (
                <tr key={attacker.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-medium text-text">{attacker.attacker}</td>
                  <td className="px-6 py-4 text-secondary-text">{attacker.country}</td>
                  <td className="px-6 py-4 text-primary font-mono">{attacker.attackCount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-secondary-text">
                    <span className="bg-white/10 px-2 py-1 rounded text-xs">{attacker.primaryTechnique}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-white/10 rounded overflow-hidden">
                        <div 
                          className={`h-full rounded ${attacker.riskScore > 90 ? 'bg-destructive' : attacker.riskScore > 75 ? 'bg-warning' : 'bg-success'}`}
                          style={{ width: `${attacker.riskScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-text">{attacker.riskScore}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-secondary-text">{attacker.lastActivity}</td>
                  <td className="px-6 py-4">
                    <Badge variant={attacker.status === 'Active' ? 'critical' : attacker.status === 'Monitoring' ? 'medium' : 'default'}>
                      {attacker.status}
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
