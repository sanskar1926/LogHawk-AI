import { Card, CardContent } from "../../../components/ui/Card";
import { Bell, ShieldAlert, CheckCircle, Mail } from "lucide-react";
import type { NotificationCenterData } from "../types";

export const NotificationMetrics = ({ summary }: { summary: NotificationCenterData['summary'] }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
      <Card className="bg-card hover:bg-card/80 transition-colors">
        <CardContent className="p-5">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-secondary-text">Total Notifications</span>
            <Bell className="h-4 w-4 text-primary" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text">{summary.total}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card hover:bg-card/80 transition-colors border-destructive/30">
        <CardContent className="p-5">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-secondary-text">Critical Alerts</span>
            <ShieldAlert className="h-4 w-4 text-destructive" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-destructive">{summary.critical}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card hover:bg-card/80 transition-colors">
        <CardContent className="p-5">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-secondary-text">Unread</span>
            <Mail className="h-4 w-4 text-warning" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-warning">{summary.unread}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card hover:bg-card/80 transition-colors">
        <CardContent className="p-5">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-secondary-text">Resolved</span>
            <CheckCircle className="h-4 w-4 text-success" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-success">{summary.resolved}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
