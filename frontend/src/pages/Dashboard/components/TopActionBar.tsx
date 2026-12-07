import { useState, useEffect, useRef, useCallback } from "react";
import { RefreshCw, Download, Check, Zap, Loader2, Play, Square, Activity } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "../../../query";
import { LiveMonitoringService } from "../../../services/LiveMonitoringService";

export const TopActionBar = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isAutoStreaming, setIsAutoStreaming] = useState(false);
  const autoStreamInterval = useRef<any>(null);
  const simulatingRef = useRef(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: QueryKeys.DASHBOARD.KPIS });
    await queryClient.invalidateQueries({ queryKey: QueryKeys.INCIDENTS.ALL });
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const handleSimulateAttack = useCallback(async () => {
    if (simulatingRef.current) return;
    simulatingRef.current = true;
    setIsSimulating(true);
    try {
      await LiveMonitoringService.simulateAttack();
      await queryClient.invalidateQueries({ queryKey: QueryKeys.DASHBOARD.KPIS });
      await queryClient.invalidateQueries({ queryKey: QueryKeys.INCIDENTS.ALL });
      await queryClient.invalidateQueries({ queryKey: QueryKeys.LIVE_MONITORING.DATA });
    } catch (e) {
      console.error("Failed to simulate attack", e);
    } finally {
      simulatingRef.current = false;
      setIsSimulating(false);
    }
  }, [queryClient]);

  useEffect(() => {
    if (isAutoStreaming) {
      handleSimulateAttack();
      autoStreamInterval.current = setInterval(() => {
        handleSimulateAttack();
      }, 4000);
    } else {
      if (autoStreamInterval.current) {
        clearInterval(autoStreamInterval.current);
        autoStreamInterval.current = null;
      }
    }
    return () => {
      if (autoStreamInterval.current) {
        clearInterval(autoStreamInterval.current);
      }
    };
  }, [isAutoStreaming, handleSimulateAttack]);

  const handleExportSnapshot = () => {
    try {
      const data = queryClient.getQueryData(QueryKeys.DASHBOARD.KPIS);
      const snapshot = {
        title: "LogHawk AI - SOC Operational Snapshot",
        exportedAt: new Date().toISOString(),
        host: "server01.loghawk.local",
        status: "OPERATIONAL",
        metrics: data || { note: "Cached live metrics" }
      };
      
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `LogHawk_SOC_Snapshot_${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2000);
    } catch (err) {
      console.error("Export failed:", err);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Simulate Single Attack Wave */}
      <button
        onClick={handleSimulateAttack}
        disabled={isSimulating}
        className="flex items-center gap-2 px-3.5 py-2 rounded-md font-medium text-xs bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 border border-amber-500/30 transition-all shadow-sm active:scale-95 disabled:opacity-50"
        title="Inject simulated attacks (SSH Brute-force, SQLi, PowerShell, Path Traversal) into server.log"
      >
        {isSimulating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Zap className="h-3.5 w-3.5 text-amber-400 fill-amber-400/30" />}
        {isSimulating ? 'Injecting Attack...' : 'Simulate Attack Wave'}
      </button>

      {/* Continuous Attack Stream Toggle */}
      <button
        onClick={() => setIsAutoStreaming(!isAutoStreaming)}
        className={`flex items-center gap-2 px-3.5 py-2 rounded-md font-medium text-xs border transition-all shadow-sm active:scale-95 ${
          isAutoStreaming
            ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
            : 'bg-white/5 text-secondary-text hover:text-text hover:bg-white/10 border-white/10'
        }`}
        title="Repeatedly inject attacks every 4 seconds for live demonstration"
      >
        {isAutoStreaming ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        {isAutoStreaming ? 'Stop Auto-Attack Stream' : 'Auto-Attack Stream'}
      </button>

      <Button 
        variant="outline" 
        size="sm" 
        className="gap-2"
        onClick={handleRefresh}
        disabled={isRefreshing}
      >
        <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
        {isRefreshing ? "Refreshing..." : "Refresh Dashboard"}
      </Button>

      <Button 
        variant="outline" 
        size="sm" 
        className="gap-2"
        onClick={handleExportSnapshot}
      >
        {downloadSuccess ? <Check className="h-4 w-4 text-success" /> : <Download className="h-4 w-4" />}
        {downloadSuccess ? "Snapshot Downloaded" : "Export Snapshot"}
      </Button>

      <Button 
        variant="primary" 
        size="sm" 
        className="gap-2"
        onClick={() => navigate("/live")}
      >
        <Activity className="h-4 w-4" />
        Live Event Stream & Logs
      </Button>
    </div>
  );
};

