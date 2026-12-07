import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { Network, Server, Globe } from "lucide-react";
import type { InvestigationData } from "../types";

export const CaseDetails = ({ details }: { details: InvestigationData['caseDetails'] }) => {
  return (
    <Card className="animate-in fade-in duration-500 delay-100">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-lg">Case Details</CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-8">
        
        {/* Overview section */}
        <section>
          <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3">Attack Summary</h3>
          <p className="text-sm text-text bg-white/5 p-4 rounded-md border border-white/5 leading-relaxed">
            {details.attackSummary}
          </p>
        </section>

        {/* Intelligence section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3">Detection Context</h3>
            <div className="bg-white/5 p-4 rounded-md border border-white/5 space-y-4">
              <div>
                <span className="text-xs text-secondary-text block mb-1">Triggered Rule</span>
                <span className="text-sm font-mono text-text">{details.detectionRule}</span>
              </div>
              <div>
                <span className="text-xs text-secondary-text block mb-1">MITRE ATT&CK Mapping</span>
                <div className="flex flex-wrap gap-2">
                  {details.mitreMapping.map((map, i) => (
                    <span key={i} className="text-xs font-mono bg-primary/10 text-primary px-2 py-1 rounded border border-primary/20">{map}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3">Threat Intelligence</h3>
            <div className="bg-white/5 p-4 rounded-md border border-white/5 space-y-4">
              <div>
                <span className="text-xs text-secondary-text block mb-1">Attributed Actor</span>
                <span className="text-sm text-text font-medium">{details.threatIntelligence.actor}</span>
              </div>
              <div className="flex gap-6">
                <div>
                  <span className="text-xs text-secondary-text block mb-1">Confidence</span>
                  <Badge variant={details.threatIntelligence.confidence === 'High' ? 'critical' : 'medium'}>{details.threatIntelligence.confidence}</Badge>
                </div>
                <div>
                  <span className="text-xs text-secondary-text block mb-1">Campaign</span>
                  <span className="text-sm text-text">{details.threatIntelligence.campaign}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Technical Data section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
              <Network className="h-4 w-4" /> Network Flow
            </h3>
            <div className="bg-white/5 p-4 rounded-md border border-white/5 space-y-3">
              <div className="flex justify-between items-center border-b border-border/50 pb-2">
                <span className="text-xs text-secondary-text">Source</span>
                <span className="text-sm font-mono text-primary">{details.networkFlow.source}</span>
              </div>
              <div className="flex justify-between items-center border-b border-border/50 pb-2">
                <span className="text-xs text-secondary-text">Destination</span>
                <span className="text-sm font-mono text-text">{details.networkFlow.destination}</span>
              </div>
              <div className="flex justify-between items-center border-b border-border/50 pb-2">
                <span className="text-xs text-secondary-text">Protocol</span>
                <span className="text-sm font-medium text-text">{details.networkFlow.protocol}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-secondary-text">Payload (Tx/Rx)</span>
                <span className="text-sm font-mono text-text">{details.networkFlow.bytesSent} B / {details.networkFlow.bytesReceived} B</span>
              </div>
            </div>
          </div>

          {details.httpRequest && (
            <div>
              <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
                <Globe className="h-4 w-4" /> HTTP Request
              </h3>
              <div className="bg-black/40 p-4 rounded-md border border-white/5 space-y-3 font-mono text-sm overflow-x-auto">
                <div className="flex gap-2 border-b border-white/10 pb-2">
                  <span className="text-success">{details.httpRequest.method}</span>
                  <span className="text-text">{details.httpRequest.url}</span>
                </div>
                <div className="border-b border-white/10 pb-2">
                  <span className="text-secondary-text">User-Agent: </span>
                  <span className="text-destructive bg-destructive/20 font-bold px-1 rounded">{details.httpRequest.userAgent}</span>
                </div>
                <div>
                  <span className="text-secondary-text">Payload: </span>
                  <span className="text-text">{details.httpRequest.payload}</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Affected Assets */}
        <section>
          <h3 className="text-sm font-medium text-secondary-text uppercase tracking-wider mb-3 flex items-center gap-2">
            <Server className="h-4 w-4" /> Affected Assets
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-secondary-text uppercase bg-white/5 border-b border-border/50">
                <tr>
                  <th className="px-4 py-3 font-medium">Asset Name</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">IP Address</th>
                  <th className="px-4 py-3 font-medium">Criticality</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {details.affectedAssets.map((asset, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 font-medium text-text">{asset.name}</td>
                    <td className="px-4 py-3 text-secondary-text">{asset.type}</td>
                    <td className="px-4 py-3 font-mono text-xs text-secondary-text">{asset.ip}</td>
                    <td className="px-4 py-3">
                      <Badge variant={asset.criticality === 'Critical' ? 'critical' : asset.criticality === 'High' ? 'high' : 'medium'}>
                        {asset.criticality}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </CardContent>
    </Card>
  );
};
