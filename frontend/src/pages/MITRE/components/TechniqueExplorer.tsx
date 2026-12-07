import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import type { MITREData } from "../types";
import { Search } from "lucide-react";

export const TechniqueExplorer = ({ data }: { data: MITREData['techniques'] }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTechniques = data.filter((tech) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      (tech.id && tech.id.toLowerCase().includes(q)) ||
      (tech.name && tech.name.toLowerCase().includes(q)) ||
      (tech.tactic && tech.tactic.toLowerCase().includes(q)) ||
      (tech.severity && tech.severity.toLowerCase().includes(q))
    );
  });

  return (
    <Card className="mb-6 animate-in fade-in duration-700 delay-300">
      <CardHeader className="border-b border-border/50">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle className="text-lg">Technique Explorer</CardTitle>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-text" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search technique ID or name..." 
                className="w-full bg-white/5 border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-text placeholder:text-secondary-text transition-colors"
              />
            </div>
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm("")}
                className="text-xs text-secondary-text hover:text-text px-2 py-1 bg-white/5 rounded"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-secondary-text uppercase bg-white/5 border-b border-border/50">
              <tr>
                <th className="px-4 py-3 font-medium">Technique ID</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Tactic</th>
                <th className="px-4 py-3 font-medium">Platform</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 font-medium text-right">Incidents</th>
                <th className="px-4 py-3 font-medium text-right">Coverage</th>
                <th className="px-4 py-3 font-medium">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filteredTechniques.map((tech) => (
                <tr key={tech.id} className="hover:bg-white/5 transition-colors cursor-pointer">
                  <td className="px-4 py-3 font-mono text-primary text-xs">{tech.id}</td>
                  <td className="px-4 py-3 font-medium text-text">{tech.name}</td>
                  <td className="px-4 py-3 text-secondary-text">{tech.tactic}</td>
                  <td className="px-4 py-3 text-secondary-text text-xs truncate max-w-[150px]">{tech.platform}</td>
                  <td className="px-4 py-3">
                    <Badge variant={tech.detectionStatus === 'Detected' ? 'success' : tech.detectionStatus === 'Not Covered' ? 'critical' : 'high'}>
                      {tech.detectionStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={tech.severity === 'Critical' ? 'critical' : tech.severity === 'High' ? 'high' : tech.severity === 'Medium' ? 'medium' : 'low'}>
                      {tech.severity}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{tech.incidentCount}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="font-medium">{tech.coverage}%</span>
                      <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${tech.coverage > 80 ? 'bg-success' : tech.coverage > 50 ? 'bg-warning' : 'bg-destructive'}`}
                          style={{ width: `${tech.coverage}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-secondary-text">{tech.confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
