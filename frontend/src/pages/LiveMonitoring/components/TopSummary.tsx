import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent } from "../../../components/ui/Card";
import type { LiveMonitoringData } from "../types";
import { LiveMonitoringService } from "../../../services/LiveMonitoringService";
import { useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "../../../query";
import { Zap, Loader2, Play, Square } from "lucide-react";

export const TopSummary = ({ data }: { data: LiveMonitoringData['topSummary'] }) => {
  const queryClient = useQueryClient();
  const isActive = data.streamStatus === 'Active';
  const [isSimulating, setIsSimulating] = useState(false);
  const [isAutoStreaming, setIsAutoStreaming] = useState(false);
  const autoStreamInterval = useRef<any>(null);
  const simulatingRef = useRef(false);

  const handleToggle = async () => {
    try {
      if (isActive) {
        await LiveMonitoringService.stopMonitoring();
      } else {
        await LiveMonitoringService.startMonitoring();
      }
      queryClient.invalidateQueries({ queryKey: QueryKeys.LIVE_MONITORING.DATA });
    } catch (e) {
      console.error("Failed to toggle monitoring status", e);
    }
  };

  const handleSimulateAttack = useCallback(async () => {
    if (simulatingRef.current) return;
    simulatingRef.current = true;
    setIsSimulating(true);
    try {
      await LiveMonitoringService.simulateAttack();
      queryClient.invalidateQueries({ queryKey: QueryKeys.LIVE_MONITORING.DATA });
      queryClient.invalidateQueries({ queryKey: QueryKeys.DASHBOARD.KPIS });
      queryClient.invalidateQueries({ queryKey: QueryKeys.INCIDENTS.ALL });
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

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 animate-in fade-in slide-in-from-top-4 duration-700">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-text">SOC Live Event Stream</h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
            LIVE SIEM
          </span>
        </div>
        <p className="text-secondary-text mt-1">Real-time log ingestion, attack pattern detection, and SOC alerting.</p>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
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

        {/* Continuous Attack Stream Toggle for Live Demo */}
        <button
          onClick={() => setIsAutoStreaming(!isAutoStreaming)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md font-medium text-xs border transition-all shadow-sm active:scale-95 ${
            isAutoStreaming
              ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
              : 'bg-white/5 text-secondary-text hover:text-text hover:bg-white/10 border-white/10'
          }`}
          title="Repeatedly inject attacks every 4 seconds for live presentation demonstration"
        >
          {isAutoStreaming ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isAutoStreaming ? 'Stop Auto-Attack Stream' : 'Auto-Attack Stream'}
        </button>

        {/* Engine Start/Stop */}
        <button 
          onClick={handleToggle}
          className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors ${isActive ? 'bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/20' : 'bg-success/10 text-success hover:bg-success/20 border border-success/20'}`}
        >
          {isActive ? 'Stop Monitoring' : 'Start Monitoring'}
        </button>

        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-3 flex flex-col justify-center items-center min-w-[70px]">
            <span className="text-[10px] text-secondary-text font-medium uppercase tracking-wider mb-0.5">Status</span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-success animate-pulse' : 'bg-warning'}`}></span>
              <span className="text-sm font-bold text-text">{isActive ? 'ACTIVE' : 'STOPPED'}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-3 flex flex-col justify-center items-center min-w-[60px]">
            <span className="text-[10px] text-secondary-text font-medium uppercase tracking-wider mb-0.5">EPS</span>
            <span className="text-sm font-bold text-primary">{data.eventsPerMinute}</span>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-3 flex flex-col justify-center items-center min-w-[60px]">
            <span className="text-[10px] text-secondary-text font-medium uppercase tracking-wider mb-0.5">Critical</span>
            <span className="text-sm font-bold text-destructive">{data.criticalEvents}</span>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
