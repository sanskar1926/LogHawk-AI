import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Alert } from "../../../components/ui/feedback";
import { useDashboard } from "../../../hooks/query/useDashboard";
import { Bell, Calendar, ShieldAlert, Target, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const RightSidebar = () => {
  const { data, isLoading } = useDashboard();
  const navigate = useNavigate();
  if (isLoading || !data) return null;
  const mockRightSidebarWidgets = data.rightSidebarWidgets;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3 border-b border-border/50">
          <CardTitle className="text-sm">Today's Summary</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <p className="text-sm text-secondary-text leading-relaxed">
            {mockRightSidebarWidgets.todaySummary}
          </p>
        </CardContent>
      </Card>

      <Card 
        onClick={() => navigate("/threat-intel")}
        className="cursor-pointer hover:border-danger/50 hover:shadow-md transition-all group"
        title="View Threat Intelligence details"
      >
        <CardHeader className="pb-3 border-b border-border/50 flex flex-row items-center justify-between">
          <CardTitle className="text-sm group-hover:text-danger transition-colors">Top Threat</CardTitle>
          <ArrowUpRight className="h-3.5 w-3.5 text-secondary-text group-hover:text-danger group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex gap-3">
            <div className="mt-0.5">
              <Target className="h-5 w-5 text-danger" />
            </div>
            <p className="text-sm font-medium text-text">
              {mockRightSidebarWidgets.topThreat}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card 
        onClick={() => navigate("/incidents")}
        className="cursor-pointer hover:border-warning/50 hover:shadow-md transition-all group"
        title="View Detection in Incidents Explorer"
      >
        <CardHeader className="pb-3 border-b border-border/50 flex flex-row items-center justify-between">
          <CardTitle className="text-sm group-hover:text-warning transition-colors">Recent Detection</CardTitle>
          <ArrowUpRight className="h-3.5 w-3.5 text-secondary-text group-hover:text-warning group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex gap-3">
            <div className="mt-0.5">
              <ShieldAlert className="h-5 w-5 text-warning" />
            </div>
            <p className="text-sm font-medium text-text">
              {mockRightSidebarWidgets.recentDetection}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3 border-b border-border/50">
          <CardTitle className="text-sm">Upcoming Reports</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <ul className="space-y-3">
            {mockRightSidebarWidgets.upcomingReports.map((report, idx) => (
              <li key={idx} className="flex gap-3">
                <Calendar className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-sm text-secondary-text">{report}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div 
        onClick={() => navigate("/notifications")}
        className="cursor-pointer transition-transform hover:scale-[1.02]"
        title="View All Notifications"
      >
        <Alert variant="info" title="Notification Summary">
          <div className="flex gap-2 items-start mt-2">
            <Bell className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
            <span className="text-xs text-text">{mockRightSidebarWidgets.notificationSummary}</span>
          </div>
        </Alert>
      </div>
    </div>
  );
};

