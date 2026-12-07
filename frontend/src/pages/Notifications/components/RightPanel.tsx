import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { ShieldAlert, Lightbulb, BellRing } from "lucide-react";
import type { Notification } from "../../../models";

export const RightPanel = ({ notifications }: { notifications: Notification[] }) => {
  const critical = notifications.filter(n => n.severity === 'critical').slice(0, 3);
  
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 delay-400">
      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <BellRing className="h-4 w-4 text-primary" />
            Notification Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-secondary-text">Critical</span>
              <span className="font-bold text-destructive">{notifications.filter(n => n.severity === 'critical').length}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-secondary-text">High</span>
              <span className="font-bold text-warning">{notifications.filter(n => n.severity === 'high').length}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-secondary-text">Medium</span>
              <span className="font-bold text-accent">{notifications.filter(n => n.severity === 'medium').length}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-secondary-text">Low</span>
              <span className="font-bold text-success">{notifications.filter(n => n.severity === 'low').length}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader className="border-b border-destructive/20 pb-3">
          <CardTitle className="text-sm flex items-center gap-2 text-destructive">
            <ShieldAlert className="h-4 w-4" />
            Recent Critical
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-destructive/20">
            {critical.map((notif) => (
              <li key={notif.id} className="p-3 text-sm">
                <div className="font-medium text-text mb-1">{notif.title}</div>
                <div className="text-xs text-secondary-text font-mono">{new Date(notif.timestamp).toLocaleString()}</div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-primary/5">
        <CardHeader className="border-b border-border/50 pb-3">
          <CardTitle className="text-sm flex items-center gap-2 text-primary">
            <Lightbulb className="h-4 w-4" />
            Security Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <p className="text-sm text-text leading-relaxed">
            Configure alerting thresholds in the settings menu to reduce notification fatigue. Ensure critical alerts are routed to the on-call responder.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
