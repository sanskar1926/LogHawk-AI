import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Terminal, Search, Pause, Play, RefreshCw, ShieldAlert } from "lucide-react";
import { LiveMonitoringService } from "../../../services/LiveMonitoringService";

interface RawLogEntry {
  timestamp: string;
  service: string;
  eventType: string;
  sourceIp: string;
  host: string;
  raw: string;
}

export const RawLogStream = () => {
  const [logs, setLogs] = useState<RawLogEntry[]>([]);
  const [isStreaming, setIsStreaming] = useState(true);
  const [filterText, setFilterText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchLogs = async () => {
    try {
      const res = await LiveMonitoringService.getRawLogs(60);
      if (res?.success && Array.isArray(res.data)) {
        setLogs(res.data);
      }
    } catch (e) {
      console.error("Failed to fetch raw logs", e);
    }
  };

  useEffect(() => {
    fetchLogs();
    if (!isStreaming) return;
    const interval = setInterval(fetchLogs, 1500);
    return () => clearInterval(interval);
  }, [isStreaming]);

  const filteredLogs = logs.filter((log) => {
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase().trim();
    return (
      log.raw.toLowerCase().includes(q) ||
      log.service.toLowerCase().includes(q) ||
      log.sourceIp.toLowerCase().includes(q) ||
      log.eventType.toLowerCase().includes(q)
    );
  });

  const getServiceColor = (service: string) => {
    switch (service.toLowerCase()) {
      case "sshd":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "nginx":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "windows_events":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "auth":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "smb":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      default:
        return "bg-white/10 text-secondary-text border-white/10";
    }
  };

  return (
    <Card className="mb-6 animate-in fade-in duration-700 delay-200 border-border/60">
      <CardHeader className="border-b border-border/50 py-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <CardTitle className="text-base flex items-center gap-2 font-mono">
            <Terminal className="h-4 w-4 text-primary" />
            <span>Raw Ingested Log Stream</span>
            <span className="text-xs text-secondary-text font-normal">
              (server.log: {filteredLogs.length} entries)
            </span>
            <button
              onClick={() => setIsStreaming(!isStreaming)}
              className={`p-1 px-2 rounded text-xs font-sans font-medium flex items-center gap-1 transition-colors ${
                isStreaming
                  ? "bg-success/20 text-success hover:bg-success/30"
                  : "bg-warning/20 text-warning hover:bg-warning/30"
              }`}
            >
              {isStreaming ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {isStreaming ? "Streaming" : "Paused"}
            </button>
          </CardTitle>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-60">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-secondary-text" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter raw logs..."
                className="w-full bg-white/5 border border-border rounded-md pl-8 pr-3 py-1.5 text-xs text-text placeholder:text-secondary-text focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button
              onClick={() => {
                setIsLoading(true);
                fetchLogs().finally(() => setIsLoading(false));
              }}
              className="p-1.5 bg-white/5 hover:bg-white/10 border border-border rounded text-secondary-text hover:text-text transition-colors"
              title="Refresh now"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-primary" : ""}`} />
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="bg-[#0b0f19] font-mono text-xs max-h-[500px] overflow-y-auto divide-y divide-white/5 select-text">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-secondary-text">
              No raw logs found in server.log. Click "Simulate Attack Wave" above to generate live logs.
            </div>
          ) : (
            filteredLogs.map((log, idx) => {
              let parsedJson: any = null;
              try {
                parsedJson = JSON.parse(log.raw);
              } catch {}

              const isSuspicious =
                log.raw.includes("login_failed") ||
                log.raw.includes("OR '1'='1") ||
                log.raw.includes("../") ||
                log.raw.includes("shadow") ||
                log.raw.includes("ADMIN$") ||
                log.raw.includes("powershell") ||
                log.raw.includes(".env");

              return (
                <div
                  key={idx}
                  className={`p-2.5 px-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 hover:bg-white/[0.04] transition-colors ${
                    isSuspicious ? "bg-rose-500/[0.03] border-l-2 border-l-rose-500/60" : ""
                  }`}
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-secondary-text text-[11px] font-mono">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold border ${getServiceColor(
                        log.service
                      )}`}
                    >
                      {log.service}
                    </span>
                    <span className="text-[11px] text-text font-semibold">{log.eventType}</span>
                  </div>

                  <div className="flex-1 min-w-0 font-mono text-[11px] text-secondary-text truncate md:px-3">
                    {parsedJson?.command ? (
                      <span className="text-amber-300">cmd: {parsedJson.command}</span>
                    ) : parsedJson?.path ? (
                      <span className="text-cyan-300">path: {parsedJson.path}</span>
                    ) : parsedJson?.user ? (
                      <span>user: {parsedJson.user}</span>
                    ) : (
                      <span className="truncate">{log.raw}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isSuspicious && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-rose-400 font-semibold bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                        <ShieldAlert className="h-2.5 w-2.5" /> ATTACK DETECTED
                      </span>
                    )}
                    <span className="text-[11px] text-secondary-text font-mono bg-white/5 px-1.5 py-0.5 rounded">
                      {log.sourceIp}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
};
