import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { PlayCircle, ShieldAlert, Activity, ArrowUpRight, Check, FileText, Download, Share2, CheckCircle2 } from "lucide-react";
import type { InvestigationData } from "../types";

export const SidebarActions = ({ actions }: { actions: InvestigationData['recommendedActions'] }) => {
  const [actionStatuses, setActionStatuses] = useState<Record<string, 'pending' | 'executing' | 'executed' | 'skipped'>>({});
  const [reportSuccess, setReportSuccess] = useState(false);
  const [evidenceSuccess, setEvidenceSuccess] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const getIcon = (category: string) => {
    switch (category) {
      case 'Containment': return <ShieldAlert className="h-4 w-4 text-destructive" />;
      case 'Monitoring': return <Activity className="h-4 w-4 text-warning" />;
      case 'Investigation': return <PlayCircle className="h-4 w-4 text-primary" />;
      case 'Escalation': return <ArrowUpRight className="h-4 w-4 text-accent" />;
      default: return <PlayCircle className="h-4 w-4 text-secondary-text" />;
    }
  };

  const handleExecute = (id: string) => {
    setActionStatuses(prev => ({ ...prev, [id]: 'executing' }));
    setTimeout(() => {
      setActionStatuses(prev => ({ ...prev, [id]: 'executed' }));
    }, 600);
  };

  const handleSkip = (id: string) => {
    setActionStatuses(prev => ({ ...prev, [id]: 'skipped' }));
  };

  const handleGenerateReport = () => {
    const reportText = `# LogHawk AI - Incident Investigation Report
**Generated:** ${new Date().toUTCString()}
**Classification:** TLP:AMBER - SOC RESTRICTED
**Case ID:** INV-2026-0815

## 1. Executive Summary
During continuous telemetry monitoring, suspicious activity was correlated across host and network log streams.
The detection engine flagged unauthorized authentication attempts followed by suspicious process creation.

## 2. Attributed Threat Actor & MITRE ATT&CK
- **Actor:** TA505 / FIN7 (Confidence: High)
- **Tactic:** Initial Access, Execution, Persistence
- **Techniques:** T1110.001 (Password Guessing), T1059.001 (PowerShell)

## 3. Recommended Remediation & Containment
1. Immediately block external IP 10.0.0.45 at edge firewall.
2. Terminate rogue PowerShell subprocesses on server01.
3. Force password rotation for user 'root'.

---
*Report exported by LogHawk AI Desktop Application*
`;
    const blob = new Blob([reportText], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LogHawk_Incident_Report_${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setReportSuccess(true);
    setTimeout(() => setReportSuccess(false), 2000);
  };

  const handleExportEvidence = () => {
    const evidenceObj = {
      investigationId: "INV-2026-0815",
      exportedAt: new Date().toISOString(),
      evidencePackage: [
        { type: "auth_log", target: "/var/log/auth.log", rawLine: "Failed password for root from 10.0.0.45 port 42810 ssh2" },
        { type: "process_telemetry", target: "powershell.exe", pid: 4892, commandLine: "powershell.exe -ExecutionPolicy Bypass -encodedCommand JABz..." },
        { type: "network_capture", src: "10.0.0.45", dst: "192.168.1.100", protocol: "TCP/22" }
      ]
    };
    const blob = new Blob([JSON.stringify(evidenceObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LogHawk_Evidence_Package_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setEvidenceSuccess(true);
    setTimeout(() => setEvidenceSuccess(false), 2000);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 delay-600">
      <Card>
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm">Recommended Actions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-border/50">
            {actions.map((action) => {
              const status = actionStatuses[action.id] || 'pending';
              return (
                <li key={action.id} className="p-4 hover:bg-white/5 transition-colors">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 font-medium text-sm text-text">
                      {getIcon(action.category)}
                      {action.title}
                    </div>
                  </div>
                  <p className="text-xs text-secondary-text leading-relaxed mb-3">
                    {action.description}
                  </p>
                  
                  {status === 'executed' ? (
                    <div className="flex items-center gap-1.5 text-xs text-success bg-success/10 py-1 px-2.5 rounded border border-success/30 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Action Executed
                    </div>
                  ) : status === 'skipped' ? (
                    <div className="text-xs text-secondary-text bg-white/5 py-1 px-2.5 rounded">
                      Action Skipped
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleExecute(action.id)}
                        disabled={status === 'executing'}
                        className="flex-1 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 rounded py-1.5 text-xs font-medium transition-colors"
                      >
                        {status === 'executing' ? "Applying..." : "Execute"}
                      </button>
                      <button 
                        onClick={() => handleSkip(action.id)}
                        className="px-3 bg-white/5 hover:bg-white/10 text-secondary-text border border-border rounded py-1.5 text-xs font-medium transition-colors"
                      >
                        Skip
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex flex-col gap-2">
          <button 
            onClick={handleGenerateReport}
            className="w-full text-left px-3 py-2 text-sm text-text hover:bg-white/10 rounded transition-colors flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Generate Incident Report
            </span>
            {reportSuccess && <Check className="h-4 w-4 text-success" />}
          </button>

          <button 
            onClick={handleExportEvidence}
            className="w-full text-left px-3 py-2 text-sm text-text hover:bg-white/10 rounded transition-colors flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <Download className="h-4 w-4 text-secondary-text" />
              Export Evidence Artifacts
            </span>
            {evidenceSuccess && <Check className="h-4 w-4 text-success" />}
          </button>

          <button 
            onClick={handleShare}
            className="w-full text-left px-3 py-2 text-sm text-text hover:bg-white/10 rounded transition-colors flex items-center justify-between"
          >
            <span className="flex items-center gap-2">
              <Share2 className="h-4 w-4 text-secondary-text" />
              {shareSuccess ? "Link Copied!" : "Share Investigation Link"}
            </span>
            {shareSuccess && <Check className="h-4 w-4 text-success" />}
          </button>
        </CardContent>
      </Card>
    </div>
  );
};

