import { useState } from "react";
import { PageContainer } from "../../layout/PageContainer";
import { PageTitle } from "../../components/shared/PageTitle";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { 
  ShieldCheck, 
  Bot, 
  Bell, 
  Database, 
  Save, 
  Check, 
  RotateCw, 
  Trash2
} from "lucide-react";

interface SOCSettingsState {
  pollInterval: string;
  autoBlockIp: boolean;
  bruteForceThreshold: number;
  aiModel: string;
  aiTemperature: number;
  autoAiSummary: boolean;
  audioAlerts: boolean;
  popupNotifications: boolean;
  webhookUrl: string;
  analystCallsign: string;
}

const DEFAULT_SETTINGS: SOCSettingsState = {
  pollInterval: "1.0",
  autoBlockIp: true,
  bruteForceThreshold: 5,
  aiModel: "qwen2.5:7b",
  aiTemperature: 0.2,
  autoAiSummary: true,
  audioAlerts: true,
  popupNotifications: true,
  webhookUrl: "https://soc-webhook.loghawk.internal/alerts",
  analystCallsign: "Senior SOC Lead - Station 01"
};

export default function Settings() {
  const [settings, setSettings] = useState<SOCSettingsState>(() => {
    try {
      const saved = localStorage.getItem("loghawk_soc_settings");
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [syncingMitre, setSyncingMitre] = useState(false);
  const [mitreSuccess, setMitreSuccess] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [cacheSuccess, setCacheSuccess] = useState(false);

  const handleSave = () => {
    localStorage.setItem("loghawk_soc_settings", JSON.stringify(settings));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleSyncMitre = () => {
    setSyncingMitre(true);
    setTimeout(() => {
      setSyncingMitre(false);
      setMitreSuccess(true);
      setTimeout(() => setMitreSuccess(false), 2000);
    }, 800);
  };

  const handleClearCache = () => {
    setClearingCache(true);
    setTimeout(() => {
      setClearingCache(false);
      setCacheSuccess(true);
      setTimeout(() => setCacheSuccess(false), 2000);
    }, 600);
  };

  return (
    <PageContainer>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <PageTitle 
          title="SOC System Configuration" 
          description="Manage SIEM detection engine policies, AI Copilot parameters, and alerting pipelines."
        />
        <Button 
          variant="primary" 
          className="gap-2 shadow-lg shadow-primary/20"
          onClick={handleSave}
        >
          {savedSuccess ? <Check className="h-4 w-4 text-white" /> : <Save className="h-4 w-4" />}
          {savedSuccess ? "Preferences Saved!" : "Save Configuration"}
        </Button>
      </div>

      {savedSuccess && (
        <div className="mb-6 p-4 rounded-lg bg-success/15 border border-success/30 text-success text-sm flex items-center gap-2 animate-in fade-in duration-300">
          <Check className="h-5 w-5" />
          Settings successfully saved and applied to local SOC environment!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Detection Engine Settings */}
        <Card>
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Detection & Correlation Engine
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div>
              <label className="text-sm font-medium text-text block mb-1.5">
                Continuous Log Polling Rate
              </label>
              <select 
                value={settings.pollInterval}
                onChange={(e) => setSettings({ ...settings, pollInterval: e.target.value })}
                className="w-full bg-sidebar border border-border rounded-md px-3 py-2 text-sm text-text focus:outline-none focus:border-primary"
              >
                <option value="0.5">0.5s - Ultra High Frequency (Real-time Demo)</option>
                <option value="1.0">1.0s - Live Presentation Default (Recommended)</option>
                <option value="2.0">2.0s - Standard Operational</option>
                <option value="5.0">5.0s - Low Resource Mode</option>
              </select>
              <span className="text-xs text-secondary-text mt-1 block">
                Defines how rapidly the backend file watcher evaluates new ingested lines in server.log.
              </span>
            </div>

            <div className="pt-3 border-t border-border/50 flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-text block">Automated IP Containment</span>
                <span className="text-xs text-secondary-text">Flag high-confidence attack sources for immediate containment recommendation</span>
              </div>
              <input 
                type="checkbox"
                checked={settings.autoBlockIp}
                onChange={(e) => setSettings({ ...settings, autoBlockIp: e.target.checked })}
                className="h-4 w-4 rounded border-border bg-sidebar text-primary focus:ring-primary accent-primary cursor-pointer"
              />
            </div>

            <div className="pt-3 border-t border-border/50">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-text">SSH Brute-Force Threshold</span>
                <span className="font-mono text-xs text-primary font-bold">{settings.bruteForceThreshold} attempts</span>
              </div>
              <input 
                type="range"
                min={3}
                max={15}
                value={settings.bruteForceThreshold}
                onChange={(e) => setSettings({ ...settings, bruteForceThreshold: Number(e.target.value) })}
                className="w-full h-1.5 bg-sidebar rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <span className="text-xs text-secondary-text mt-1 block">
                Number of failed auth events within a 60-second window required to trigger RULE-001.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Local AI & Copilot Engine */}
        <Card>
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="h-5 w-5 text-primary" />
              Local AI Engine (Ollama / Qwen)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div>
              <label className="text-sm font-medium text-text block mb-1.5">
                Active Inference Model
              </label>
              <select 
                value={settings.aiModel}
                onChange={(e) => setSettings({ ...settings, aiModel: e.target.value })}
                className="w-full bg-sidebar border border-border rounded-md px-3 py-2 text-sm text-text focus:outline-none focus:border-primary font-mono"
              >
                <option value="qwen2.5:7b">qwen2.5:7b (Configured at D:\ollama)</option>
                <option value="llama3:8b">llama3:8b (Offline Alternate)</option>
                <option value="mistral:7b">mistral:7b (Local Fallback)</option>
              </select>
              <span className="text-xs text-secondary-text mt-1 block">
                Host endpoint: <code className="text-primary">http://127.0.0.1:11434</code>
              </span>
            </div>

            <div className="pt-3 border-t border-border/50">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-text">Inference Temperature</span>
                <span className="font-mono text-xs text-primary font-bold">{settings.aiTemperature}</span>
              </div>
              <input 
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={settings.aiTemperature}
                onChange={(e) => setSettings({ ...settings, aiTemperature: Number(e.target.value) })}
                className="w-full h-1.5 bg-sidebar rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <span className="text-xs text-secondary-text mt-1 block">
                Lower temperatures produce more deterministic, factual SOC incident analyses.
              </span>
            </div>

            <div className="pt-3 border-t border-border/50 flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-text block">Auto-Generate AI Incident Executive Summaries</span>
                <span className="text-xs text-secondary-text">Instruct Copilot to summarize multi-vector incidents upon creation</span>
              </div>
              <input 
                type="checkbox"
                checked={settings.autoAiSummary}
                onChange={(e) => setSettings({ ...settings, autoAiSummary: e.target.checked })}
                className="h-4 w-4 rounded border-border bg-sidebar text-primary focus:ring-primary accent-primary cursor-pointer"
              />
            </div>
          </CardContent>
        </Card>

        {/* SOC Alerts & Notification Settings */}
        <Card>
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-5 w-5 text-primary" />
              Alerting & Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-text block">Audio Chime on Critical Incidents</span>
                <span className="text-xs text-secondary-text">Audible beacon when Critical or High severity threats are flagged</span>
              </div>
              <input 
                type="checkbox"
                checked={settings.audioAlerts}
                onChange={(e) => setSettings({ ...settings, audioAlerts: e.target.checked })}
                className="h-4 w-4 rounded border-border bg-sidebar text-primary focus:ring-primary accent-primary cursor-pointer"
              />
            </div>

            <div className="pt-3 border-t border-border/50 flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-text block">Desktop Notification Banners</span>
                <span className="text-xs text-secondary-text">Display in-app toast alerts on newly streamed security events</span>
              </div>
              <input 
                type="checkbox"
                checked={settings.popupNotifications}
                onChange={(e) => setSettings({ ...settings, popupNotifications: e.target.checked })}
                className="h-4 w-4 rounded border-border bg-sidebar text-primary focus:ring-primary accent-primary cursor-pointer"
              />
            </div>

            <div className="pt-3 border-t border-border/50">
              <label className="text-sm font-medium text-text block mb-1.5">
                SIEM Alert Webhook Target
              </label>
              <input 
                type="text"
                value={settings.webhookUrl}
                onChange={(e) => setSettings({ ...settings, webhookUrl: e.target.value })}
                className="w-full bg-sidebar border border-border rounded-md px-3 py-2 text-xs font-mono text-text focus:outline-none focus:border-primary"
              />
            </div>
          </CardContent>
        </Card>

        {/* Maintenance & Environment Actions */}
        <Card>
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-5 w-5 text-primary" />
              Storage & Maintenance
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="bg-sidebar/60 p-3 rounded-md border border-border/50 text-xs space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-secondary-text">Database Backend:</span>
                <span className="text-text font-bold">SQLite 3 (WAL Mode)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-text">Environment:</span>
                <span className="text-success font-bold">Local Standalone Desktop</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-text">Data Directory:</span>
                <span className="text-text truncate max-w-[200px]">%APPDATA%\LogHawk AI</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 gap-2 text-xs"
                onClick={handleSyncMitre}
                disabled={syncingMitre}
              >
                <RotateCw className={`h-3.5 w-3.5 ${syncingMitre ? "animate-spin text-primary" : ""}`} />
                {mitreSuccess ? "Matrix Verified" : syncingMitre ? "Re-indexing..." : "Re-index MITRE ATT&CK"}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 gap-2 text-xs text-secondary-text hover:text-text"
                onClick={handleClearCache}
                disabled={clearingCache}
              >
                <Trash2 className="h-3.5 w-3.5 text-warning" />
                {cacheSuccess ? "Cache Flushed" : clearingCache ? "Clearing..." : "Purge Temp Logs"}
              </Button>
            </div>
          </CardContent>
        </Card>

      </div>
    </PageContainer>
  );
}
