import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { AlertTriangle, ShieldAlert, Activity, Users } from "lucide-react";
import type { LiveMonitoringData } from "../types";

export const SidebarWidgets = ({ data }: { data: LiveMonitoringData['sidebar'] }) => {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700 delay-400">
      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <ShieldAlert className={data.threatLevel === 'Critical' ? 'text-destructive' : data.threatLevel === 'Elevated' ? 'text-warning' : 'text-success'} />
            Current Threat Level
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className={`text-2xl font-bold ${data.threatLevel === 'Critical' ? 'text-destructive' : data.threatLevel === 'Elevated' ? 'text-warning' : 'text-success'}`}>
            {data.threatLevel}
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader className="border-b border-destructive/20 pb-3">
          <CardTitle className="text-sm flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-4 w-4" />
            Latest Critical
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3">
          <p className="text-text text-sm mb-1">{data.latestCritical.message}</p>
          <p className="text-xs text-destructive">{data.latestCritical.time}</p>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            Most Active Source
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <p className="text-xl font-mono text-primary mb-1">{data.mostActiveSource.ip}</p>
          <div className="flex justify-between text-sm text-secondary-text">
            <span>{data.mostActiveSource.country}</span>
            <span>{data.mostActiveSource.count} events</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Users className="h-4 w-4 text-accent" />
            Analyst Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-border/50">
            {data.analystActivity.map((activity, idx) => (
              <li key={idx} className="p-3 text-sm">
                <div className="flex justify-between mb-1">
                  <span className="font-medium text-text">{activity.name}</span>
                  <span className="text-xs text-secondary-text">{activity.time}</span>
                </div>
                <div className="text-secondary-text text-xs">{activity.action}</div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
