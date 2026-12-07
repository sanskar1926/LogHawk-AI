import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import type { LiveMonitoringData } from "../types";
import { Search, Play, Pause } from "lucide-react";
import { useState } from "react";

export const RealTimeEventTable = ({ data }: { data: LiveMonitoringData['events'] }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEvents = data.filter((evt) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase().trim();
    const qNormalized = q.replace(/[\s_]+/g, '.');
    const matches = (str?: string) => {
      if (!str) return false;
      const s = str.toLowerCase();
      return s.includes(q) || s.includes(qNormalized);
    };
    return (
      matches(evt.eventType) ||
      matches(evt.sourceIp) ||
      matches(evt.destination) ||
      matches(evt.rule) ||
      matches(evt.mitreTechnique) ||
      matches(evt.severity)
    );
  });

  const formatTimestamp = (ts: string): { text: string; isRecent: boolean } => {
    if (!ts) return { text: "-", isRecent: false };
    try {
      const d = new Date(ts);
      if (isNaN(d.getTime())) return { text: ts, isRecent: false };
      const now = Date.now();
      const diffSec = Math.floor((now - d.getTime()) / 1000);
      if (diffSec >= 0 && diffSec < 15) {
        return { text: "Just now", isRecent: true };
      }
      if (diffSec >= 15 && diffSec < 60) {
        return { text: `${diffSec}s ago`, isRecent: true };
      }
      return { text: d.toLocaleTimeString([], { hour12: true }), isRecent: false };
    } catch {
      return { text: ts, isRecent: false };
    }
  };

  return (
    <Card className="mb-6 animate-in fade-in duration-700 delay-200">
      <CardHeader className="border-b border-border/50">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle className="text-lg flex items-center gap-2">
            Real-Time Event Feed
            <button 
              onClick={() => setIsPaused(!isPaused)} 
              className={`p-1.5 rounded-md text-xs font-medium flex items-center gap-1 transition-colors ${isPaused ? 'bg-warning/20 text-warning hover:bg-warning/30' : 'bg-success/20 text-success hover:bg-success/30'}`}
            >
              {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              {isPaused ? 'Paused' : 'Streaming'}
            </button>
            <span className="text-xs text-secondary-text font-normal font-mono">
              ({filteredEvents.length} events)
            </span>
          </CardTitle>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-text" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search events (IP, Rule, Type)..." 
                className="w-full bg-white/5 border border-border rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-text placeholder:text-secondary-text transition-colors"
              />
            </div>
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm("")}
                className="text-xs text-secondary-text hover:text-text px-2 py-1 bg-white/5 rounded border border-border/50"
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
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 font-medium">Event Type</th>
                <th className="px-4 py-3 font-medium">Source IP</th>
                <th className="px-4 py-3 font-medium">Destination</th>
                <th className="px-4 py-3 font-medium">Rule</th>
                <th className="px-4 py-3 font-medium">MITRE</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Analyst</th>
                <th className="px-4 py-3 font-medium text-right">Raw Log</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-secondary-text">
                    No events matched search query "{searchTerm}"
                  </td>
                </tr>
              ) : (
                filteredEvents.map((evt) => {
                  const timeInfo = formatTimestamp(evt.timestamp);
                  return (
                    <tr 
                      key={evt.id} 
                      className={`hover:bg-white/5 transition-colors cursor-pointer group ${timeInfo.isRecent ? 'bg-primary/5' : ''}`} 
                      data-id={evt.id}
                    >
                      <td className="px-4 py-3 text-secondary-text font-mono text-xs" title={new Date(evt.timestamp).toLocaleString()}>
                        {timeInfo.isRecent ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            {timeInfo.text}
                          </span>
                        ) : (
                          timeInfo.text
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={evt.severity === 'Critical' ? 'critical' : evt.severity === 'High' ? 'high' : evt.severity === 'Medium' ? 'medium' : 'low'}>
                          {evt.severity}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-medium text-text">
                        <div className="flex items-center gap-1.5">
                          {timeInfo.isRecent && (
                            <span className="px-1 py-0.2 bg-rose-500/20 text-rose-400 text-[10px] rounded font-bold uppercase tracking-wider border border-rose-500/30">
                              NEW
                            </span>
                          )}
                          <span>{evt.eventType}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-secondary-text">{evt.sourceIp}</td>
                      <td className="px-4 py-3 text-secondary-text truncate max-w-[150px]">{evt.destination}</td>
                      <td className="px-4 py-3 text-secondary-text truncate max-w-[200px]" title={evt.rule}>{evt.rule}</td>
                      <td className="px-4 py-3">
                        {evt.mitreTechnique ? (
                          <span className="font-mono text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">
                            {evt.mitreTechnique}
                          </span>
                        ) : (
                          <span className="text-secondary-text">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={evt.status === 'Blocked' ? 'success' : evt.status === 'Investigating' ? 'high' : evt.status === 'Alerted' ? 'critical' : 'default'}>
                          {evt.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-secondary-text">{evt.analyst}</td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-white/5 group-hover:bg-primary/20 text-secondary-text group-hover:text-primary border border-border/50 font-mono transition-colors">
                          Inspect &gt;
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
