import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { AlertTriangle, Clock, Activity, ShieldPlus } from "lucide-react";
import type { MITREData } from "../types";

export const SidebarPanel = ({ data }: { data: MITREData['sidebar'] }) => {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700 delay-500">
      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Recently Observed
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-border/50">
            {data.recentlyObserved.map((item, idx) => (
              <li key={idx} className="p-3 hover:bg-white/5 transition-colors flex justify-between items-center">
                <div>
                  <div className="text-xs text-primary font-mono">{item.id}</div>
                  <div className="text-sm text-text line-clamp-1">{item.name}</div>
                </div>
                <div className="text-xs text-secondary-text">{item.time}</div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader className="border-b border-destructive/20 pb-3">
          <CardTitle className="text-sm flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-4 w-4" />
            Critical Alerts
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-3">
          {data.criticalAlerts.map((alert, idx) => (
            <div key={idx} className="bg-destructive/10 p-2 rounded border border-destructive/20 text-sm">
              <p className="text-text mb-1">{alert.message}</p>
              <p className="text-xs text-destructive">{alert.time}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4 text-warning" />
            Most Active Tactic
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex justify-between items-end">
          <div>
            <p className="text-sm text-text font-medium">{data.mostActiveTactic.name}</p>
            <p className="text-2xl font-bold text-warning mt-1">{data.mostActiveTactic.count}</p>
          </div>
          <div className="text-xs font-medium text-destructive">{data.mostActiveTactic.trend}</div>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <ShieldPlus className="h-4 w-4 text-success" />
            Recommended Improvements
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 space-y-2">
          {data.improvements.map((imp, idx) => (
            <div key={idx} className="flex gap-2 text-sm">
              <span className="text-success">→</span>
              <span className="text-secondary-text">{imp}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
